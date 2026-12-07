import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, BrainCircuit, CheckCircle2, Clock3, FlaskConical, RotateCcw, ShieldCheck, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { diagnosticQuestions, scoreDiagnostic } from "./diagnosticAssessment";
import { buildRemediationSuggestions } from "./remediationPlanner";
import { buildAdaptiveStudyPlan, type CyroSkillCheckSignal } from "./adaptiveLearningEngine";
import {
  DEFAULT_CYRO_ADAPTIVE_PREFERENCES,
  loadCyroAdaptivePreferences,
  loadCyroSkillCheckHistory,
  normalizeCyroAdaptivePreferences,
  recordCyroSkillCheck,
  saveCyroAdaptivePreferences,
  type CyroAdaptivePreferences,
} from "./cyroLearningService";
import { learningGoals, type LearningExperience, type LearningGoal, type WeeklyTime } from "../academy/learningPaths";

const GUEST_PLAN_KEY = "cyberbreach.cyro-adaptive-plan.guest.v1";
const EXPERIENCE_OPTIONS: Array<{ id: LearningExperience; label: string }> = [
  { id: "new", label: "I'm completely new" },
  { id: "some", label: "I know a few basics" },
  { id: "experienced", label: "I already have experience" },
];
const WEEKLY_OPTIONS: Array<{ id: WeeklyTime; label: string }> = [
  { id: "2", label: "About 2 hours" },
  { id: "4", label: "About 4 hours" },
  { id: "7", label: "7+ hours" },
];

function localPlanKey(userId?: string) {
  return userId ? "cyberbreach.cyro-adaptive-plan.v1:" + userId : GUEST_PLAN_KEY;
}

function readLocalPlanPreferences(key: string): CyroAdaptivePreferences {
  try {
    const raw = JSON.parse(window.localStorage.getItem(key) ?? "null") as Record<string, unknown> | null;
    if (!raw) return DEFAULT_CYRO_ADAPTIVE_PREFERENCES;
    return normalizeCyroAdaptivePreferences({
      learning_goal: raw.learningGoal,
      experience_level: raw.experienceLevel,
      weekly_time_hours: raw.weeklyTime,
    });
  } catch {
    return DEFAULT_CYRO_ADAPTIVE_PREFERENCES;
  }
}

function writeLocalPlanPreferences(key: string, preferences: CyroAdaptivePreferences) {
  try {
    window.localStorage.setItem(key, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

export default function AdaptiveLearningPage() {
  const { user, loading: authLoading } = useAuth();
  const { progress, loading: progressLoading } = usePlayerProgress(user?.id);
  const [preferences, setPreferences] = useState<CyroAdaptivePreferences>(DEFAULT_CYRO_ADAPTIVE_PREFERENCES);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [planMessage, setPlanMessage] = useState("");
  const [planMessageIsError, setPlanMessageIsError] = useState(false);
  const [recentSkillChecks, setRecentSkillChecks] = useState<CyroSkillCheckSignal[]>([]);
  const [historyMessage, setHistoryMessage] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [savingCheck, setSavingCheck] = useState(false);
  const [checkMessage, setCheckMessage] = useState("");
  const result = useMemo(() => submitted ? scoreDiagnostic(answers) : null, [answers, submitted]);
  const suggestions = useMemo(() => result ? buildRemediationSuggestions(result.byCategory) : [], [result]);
  const answeredCount = Object.keys(answers).filter((id) => diagnosticQuestions.some((question) => question.id === id)).length;
  const plan = useMemo(() => buildAdaptiveStudyPlan(
    preferences.learningGoal,
    preferences.experienceLevel,
    preferences.weeklyTime,
    progress,
    recentSkillChecks,
  ), [preferences, progress, recentSkillChecks]);

  useEffect(() => {
    let active = true;
    async function loadLearnerContext() {
      if (authLoading) return;
      setPreferencesLoading(true);
      setPlanMessage("");
      setHistoryMessage("");
      const key = localPlanKey(user?.id);
      if (!user) {
        const local = readLocalPlanPreferences(key);
        if (active) {
          setPreferences(local);
          setRecentSkillChecks([]);
          setPreferencesLoading(false);
        }
        return;
      }

      const localFallback = readLocalPlanPreferences(key);
      const [preferenceResult, historyResult] = await Promise.allSettled([
        loadCyroAdaptivePreferences(user.id),
        loadCyroSkillCheckHistory(user.id),
      ]);
      if (!active) return;

      if (preferenceResult.status === "fulfilled") {
        setPreferences(preferenceResult.value);
        writeLocalPlanPreferences(key, preferenceResult.value);
      } else {
        setPreferences(localFallback);
        setPlanMessage("Account plan settings could not be loaded. Using this browser's saved copy.");
        setPlanMessageIsError(true);
      }

      if (historyResult.status === "fulfilled") {
        setRecentSkillChecks(historyResult.value);
      } else {
        setRecentSkillChecks([]);
        setHistoryMessage("Recent self-check history is temporarily unavailable. Your study plan still uses verified lesson progress.");
      }
      setPreferencesLoading(false);
    }
    void loadLearnerContext();
    return () => { active = false; };
  }, [authLoading, user?.id]);

  async function savePlan() {
    if (preferencesLoading || savingPreferences) return;
    setSavingPreferences(true);
    setPlanMessage("");
    setPlanMessageIsError(false);
    const key = localPlanKey(user?.id);
    const locallySaved = writeLocalPlanPreferences(key, preferences);

    if (!user) {
      setPlanMessage(locallySaved
        ? "Your study preferences are saved in this browser."
        : "Browser storage is unavailable. Your plan remains available until you leave this page.");
      setPlanMessageIsError(!locallySaved);
      setSavingPreferences(false);
      return;
    }

    try {
      await saveCyroAdaptivePreferences(user.id, preferences);
      setPlanMessage("Your learning goal, starting point and weekly pace are saved to your account.");
    } catch {
      setPlanMessage(locallySaved
        ? "Account sync is unavailable. Your preferences are saved only in this browser for now."
        : "Your preferences could not be saved. Please try again.");
      setPlanMessageIsError(true);
    } finally {
      setSavingPreferences(false);
    }
  }

  async function submitCheck() {
    if (answeredCount !== diagnosticQuestions.length || savingCheck) return;
    setSubmitted(true);
    setCheckMessage("");
    if (!user) {
      setCheckMessage("This guest self-check is shown on this page only. Sign in to save category-level history to your account.");
      return;
    }

    setSavingCheck(true);
    try {
      await recordCyroSkillCheck(answers);
      const history = await loadCyroSkillCheckHistory(user.id);
      setRecentSkillChecks(history);
      setCheckMessage("Six category outcomes were saved to your account. Your selected answers were not stored.");
    } catch {
      setCheckMessage("Your result is shown, but account history could not be saved. Check the database migration and try again.");
    } finally {
      setSavingCheck(false);
    }
  }

  function resetCheck() {
    setAnswers({});
    setSubmitted(false);
    setCheckMessage("");
  }

  return (
    <section className="section-page adaptive-page">
      <div className="eyebrow"><BrainCircuit size={13}/> CYRO / ADAPTIVE LEARNING ENGINE</div>
      <h1>A learning plan that moves with you.</h1>
      <p className="section-description">CYRO combines your chosen learning goal, weekly time, completed Academy lessons and recent low-stakes self-checks to suggest a manageable next step. You stay in control of the direction and pace.</p>
      <div className="adaptive-safety"><ShieldCheck size={16}/> This is a learning companion, not a certification or mastery score. Completion and short self-checks are useful signals, not proof of professional competence. Your Guardian path never limits what you can study.</div>

      <section className="adaptive-plan-builder" aria-labelledby="adaptive-plan-title">
        <div className="adaptive-panel-heading">
          <div><span className="eyebrow">01 / YOUR LEARNING SETTINGS</span><h2 id="adaptive-plan-title">What are you working towards?</h2></div>
          <span className="adaptive-account-state">{user ? "ACCOUNT PLAN" : "GUEST PLAN"}</span>
        </div>
        <div className="adaptive-plan-controls">
          <label>Learning goal
            <select value={preferences.learningGoal} disabled={preferencesLoading || savingPreferences} onChange={(event) => setPreferences((current) => ({ ...current, learningGoal: event.target.value as LearningGoal }))}>
              {learningGoals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
            </select>
            <small>{learningGoals.find((goal) => goal.id === preferences.learningGoal)?.description}</small>
          </label>
          <label>Starting experience
            <select value={preferences.experienceLevel} disabled={preferencesLoading || savingPreferences} onChange={(event) => setPreferences((current) => ({ ...current, experienceLevel: event.target.value as LearningExperience }))}>
              {EXPERIENCE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
            <small>This selects a comfortable starting point. It is not a skill rating.</small>
          </label>
          <label>Time available each week
            <select value={preferences.weeklyTime} disabled={preferencesLoading || savingPreferences} onChange={(event) => setPreferences((current) => ({ ...current, weeklyTime: event.target.value as WeeklyTime }))}>
              {WEEKLY_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
            <small>Change this whenever your schedule changes.</small>
          </label>
        </div>
        <div className="adaptive-plan-save-row">
          <button className="adaptive-submit" type="button" disabled={preferencesLoading || savingPreferences} onClick={() => void savePlan()}>{savingPreferences ? "SAVING…" : "SAVE MY LEARNING SETTINGS"} <CheckCircle2 size={14}/></button>
          {planMessage && <span className={planMessageIsError ? "adaptive-inline-message error" : "adaptive-inline-message"} role="status">{planMessage}</span>}
        </div>
      </section>

      <section className="adaptive-plan-overview" aria-labelledby="adaptive-next-title">
        <div className="adaptive-panel-heading">
          <div><span className="eyebrow">02 / YOUR CURRENT ROUTE</span><h2 id="adaptive-next-title">{plan.title}</h2></div>
          <span className="adaptive-account-state">{preferences.weeklyTime} HRS / WEEK</span>
        </div>
        <p className="adaptive-plan-summary">{plan.summary}</p>
        <div className="adaptive-plan-stats">
          <div><BookOpen size={15}/><strong>{progressLoading ? "…" : plan.completedLessons + "/" + plan.totalLessons}</strong><span>LESSONS COMPLETED</span></div>
          <div><Clock3 size={15}/><strong>{plan.remainingMinutes} min</strong><span>ESTIMATED STUDY TIME LEFT</span></div>
          <div><Target size={15}/><strong>{plan.estimatedWeeks ? plan.estimatedWeeks + " weeks" : "Next stage"}</strong><span>AT YOUR SELECTED PACE</span></div>
        </div>
        {progress.syncWarning && <p className="adaptive-inline-message error">{progress.syncWarning}</p>}
        {progressLoading && <p className="adaptive-submit-note">Loading your latest progress snapshot…</p>}
        <div className="adaptive-step-list">
          {plan.nextSteps.map((step, index) => <article className="adaptive-step" key={step.id}>
            <div className="adaptive-step-index">{String(index + 1).padStart(2, "0")}</div>
            <div className="adaptive-step-copy"><span>{step.kind.toUpperCase()} · {step.subtitle}</span><strong>{step.title}</strong><p>{step.reason}</p>{step.estimatedMinutes && <small>ABOUT {step.estimatedMinutes} MINUTES</small>}</div>
            <Link to={step.href}>{step.kind === "lesson" ? "OPEN LESSON" : step.kind === "practice" ? "START PRACTICE" : "EXPLORE CTF"} <ArrowUpRight size={13}/></Link>
          </article>)}
        </div>
        {plan.optionalReviews.length > 0 && <section className="adaptive-review-signals">
          <div><span className="eyebrow">OPTIONAL REFRESHER SIGNALS</span><h3>Topics you may want to revisit</h3></div>
          {plan.optionalReviews.map((item) => <article key={item.category}><div><strong>{item.courseTitle} · {item.lessonTitle}</strong><p>{item.reason}</p></div><Link to={"/academy/lessons/" + item.lessonId}>REVISIT <ArrowUpRight size={12}/></Link></article>)}
        </section>}
        <p className="adaptive-plan-footnote">The plan uses verified Academy lesson completions and solved CTF challenges. Your recommended CTF categories show {plan.solvedChallengesInRecommendedCategories} of {plan.availableChallengesInRecommendedCategories} published challenges solved. Guided practice-room completion is browser-local. CTF access is never restricted by this recommendation.</p>
        {recentSkillChecks.length > 0 && <p className="adaptive-history-note">CYRO has up to {recentSkillChecks.length} recent category-level self-check outcomes available. Only outcomes and timestamps are stored; raw answers and chat transcripts are not.</p>}
        {historyMessage && <p className="adaptive-inline-message error" role="status">{historyMessage}</p>}
      </section>

      <section className="adaptive-check-panel" aria-labelledby="adaptive-check-title">
        <div className="adaptive-panel-heading">
          <div><span className="eyebrow">03 / LOW-STAKES KNOWLEDGE CHECK</span><h2 id="adaptive-check-title">Check six cybersecurity foundations.</h2></div>
          <span className="adaptive-account-state">OPTIONAL</span>
        </div>
        <p className="adaptive-plan-summary">Your answers can help choose a revision topic. A single missed sample never changes your chosen goal or labels a topic as a weakness.</p>
        {!result ? <>
          <div className="adaptive-progress"><span>{answeredCount}/{diagnosticQuestions.length} ANSWERED</span><div><span style={{ width: (answeredCount / diagnosticQuestions.length * 100) + "%" }}/></div></div>
          <div className="adaptive-question-list">
            {diagnosticQuestions.map((question, index) => <article className="adaptive-question" key={question.id}>
              <div><span>QUESTION {String(index + 1).padStart(2, "0")}</span><b>{question.label.toUpperCase()}</b></div>
              <h3>{question.prompt}</h3>
              <div className="adaptive-options">{question.options.map((option) => <label className={answers[question.id] === option.id ? "selected" : ""} key={option.id}><input type="radio" name={question.id} value={option.id} checked={answers[question.id] === option.id} onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}/><span>{option.label}</span></label>)}</div>
            </article>)}
          </div>
          <button className="adaptive-submit" type="button" disabled={answeredCount !== diagnosticQuestions.length || savingCheck} onClick={() => void submitCheck()}>{savingCheck ? "SAVING CHECK…" : "CHECK MY ANSWERS"} <ArrowUpRight size={14}/></button>
          {answeredCount !== diagnosticQuestions.length && <small className="adaptive-submit-note">Answer all six questions to see your revision suggestions.</small>}
        </> : <>
          <section className="adaptive-result">
            <span>YOUR PRACTICE SNAPSHOT</span><strong>{result.correct}/{result.total}</strong><b>{result.percentage}% correct</b>
            <p>This is a result from six sample questions only. It is a starting point for choosing what to review, not proof of mastery or a complete picture of your knowledge.</p>
          </section>
          <div className="adaptive-review-list">{diagnosticQuestions.map((question) => {
            const correct = answers[question.id] === question.correctOption;
            return <article key={question.id}><span className={correct ? "correct" : "review"}>{correct ? <CheckCircle2 size={14}/> : <BrainCircuit size={14}/>} {correct ? "CORRECT" : "REVISIT"}</span><strong>{question.label}</strong><p>{question.explanation}</p></article>;
          })}</div>
          <section className="adaptive-recommendations"><div><span className="eyebrow">CYRO'S NEXT STEPS</span><h2>Suggested revision</h2></div>
            {suggestions.length ? suggestions.map((item) => <article key={item.category}><div><strong>{item.courseTitle}</strong><p>{item.reason}</p></div><Link to={"/academy/lessons/" + item.lessonId}>OPEN {item.lessonTitle} <ArrowUpRight size={12}/></Link></article>) : <p>No revision suggestions from this sample. Continue your chosen learning path or explore a more advanced topic when you are ready.</p>}
          </section>
          {checkMessage && <p className="adaptive-inline-message" role="status">{checkMessage}</p>}
          <button className="adaptive-submit" type="button" onClick={resetCheck}><RotateCcw size={14}/> TRY AGAIN</button>
        </>}
      </section>
      <p className="adaptive-plan-footnote"><FlaskConical size={13}/> CYRO uses your explicit settings and available progress records. It does not monitor your device, infer personal traits, store chat transcripts or award XP for a self-check.</p>
    </section>
  );
}
