import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, BrainCircuit, CalendarClock, CheckCircle2, Clock3, FlaskConical, Pause, Play, Plus, RotateCcw, ShieldCheck, Target, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { academyCourses, findLesson } from "../academy/academyContent";
import { diagnosticQuestions, scoreDiagnostic } from "./diagnosticAssessment";
import { buildRemediationSuggestions } from "./remediationPlanner";
import { buildAdaptiveStudyPlan, type CyroSkillCheckSignal } from "./adaptiveLearningEngine";
import LearningCoverageSection from "./LearningCoverageSection";
import GuardianMentorSection from "./GuardianMentorSection";
import GuardianPerspectiveLab from "./GuardianPerspectiveLab";
import { loadMyGuardianLearningPath } from "./guardianPathService";
import type { CyberBreachFactionId } from "../story/cyberBreachLore";
import { buildRevisionSession, evaluateRevisionAnswer, type RevisionSessionItem, type RevisionAnswerResult } from "./revisionSessionEngine";
import {
  countReviewsToday,
  DEFAULT_REVISION_RHYTHM_PREFERENCES,
  getRemainingDailyReviews,
  getSelectedWeekdays,
  isScheduledReviewDay,
  normalizeRevisionRhythmPreferences,
  REVISION_WEEKDAYS,
  toggleReviewDay,
  type RevisionRhythmPreferences,
} from "./revisionRhythm";
import { loadCyroRevisionRhythmPreferences, saveCyroRevisionRhythmPreferences } from "./cyroRevisionRhythmService";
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
import {
  calculateNextRevision,
  createRevisionCard,
  normalizeRevisionCard,
  pauseRevisionCard,
  sortRevisionCards,
  type RevisionCard,
  type RevisionRating,
} from "./revisionScheduler";
import {
  addCyroRevisionCard,
  loadCyroRevisionCards,
  recordCyroRevisionReview,
  removeCyroRevisionCard,
  setCyroRevisionPaused,
} from "./cyroRevisionService";

const GUEST_PLAN_KEY = "cyberbreach.cyro-adaptive-plan.guest.v1";
const GUEST_REVISION_KEY = "cyberbreach.cyro-revision-cards.guest.v1";
const GUEST_RHYTHM_KEY = "cyberbreach.cyro-revision-rhythm.guest.v1";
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

function readGuestRevisionCards(): RevisionCard[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(GUEST_REVISION_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const card = item as Record<string, unknown>;
      const normalized = normalizeRevisionCard({
        lesson_id: card.lessonId,
        due_at: card.dueAt,
        interval_days: card.intervalDays,
        ease_factor: card.easeFactor,
        repetitions: card.repetitions,
        lapses: card.lapses,
        last_reviewed_at: card.lastReviewedAt,
        last_rating: card.lastRating,
        status: card.status,
        created_at: card.createdAt,
        updated_at: card.updatedAt,
      });
      return normalized ? [normalized] : [];
    });
  } catch {
    return [];
  }
}

function writeGuestRevisionCards(cards: RevisionCard[]): boolean {
  try {
    window.localStorage.setItem(GUEST_REVISION_KEY, JSON.stringify(cards));
    return true;
  } catch {
    return false;
  }
}
function readGuestRevisionRhythm(): RevisionRhythmPreferences {
  try {
    return normalizeRevisionRhythmPreferences(JSON.parse(window.localStorage.getItem(GUEST_RHYTHM_KEY) ?? "null"));
  } catch {
    return DEFAULT_REVISION_RHYTHM_PREFERENCES;
  }
}

function writeGuestRevisionRhythm(preferences: RevisionRhythmPreferences): boolean {
  try {
    window.localStorage.setItem(GUEST_RHYTHM_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

function formatRevisionDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function revisionLessonTitle(lessonId: string): { title: string; course: string } {
  const found = findLesson(lessonId);
  return found
    ? { title: found.lesson.title, course: found.course.title }
    : { title: lessonId, course: "Cyber Academy" };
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
  const [revisionCards, setRevisionCards] = useState<RevisionCard[]>([]);
  const [revisionLoading, setRevisionLoading] = useState(true);
  const [revisionBusy, setRevisionBusy] = useState("");
  const [revisionMessage, setRevisionMessage] = useState("");
  const [revisionMessageIsError, setRevisionMessageIsError] = useState(false);
  const [selectedRevisionLessonId, setSelectedRevisionLessonId] = useState("");
  const [revisionClock, setRevisionClock] = useState(() => Date.now());
  const [revisionSessionItems, setRevisionSessionItems] = useState<RevisionSessionItem[]>([]);
  const [revisionSessionIndex, setRevisionSessionIndex] = useState(0);
  const [revisionSessionAnswer, setRevisionSessionAnswer] = useState("");
  const [revisionSessionResult, setRevisionSessionResult] = useState<RevisionAnswerResult | null>(null);
  const [rhythmPreferences, setRhythmPreferences] = useState<RevisionRhythmPreferences>(DEFAULT_REVISION_RHYTHM_PREFERENCES);
  const [rhythmLoading, setRhythmLoading] = useState(true);
  const [savingRhythm, setSavingRhythm] = useState(false);
  const [rhythmMessage, setRhythmMessage] = useState("");
  const [rhythmMessageIsError, setRhythmMessageIsError] = useState(false);
  const [preferredGuardianPath, setPreferredGuardianPath] = useState<CyberBreachFactionId | null>(null);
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
  const completedLessonOptions = useMemo(() => academyCourses.flatMap((course) =>
    course.lessons
      .filter((lesson) => progress.completedLessonIds.includes(lesson.id))
      .map((lesson) => ({ lessonId: lesson.id, title: lesson.title, courseTitle: course.title }))
  ), [progress.completedLessonIds]);
  const queuedRevisionIds = useMemo(() => new Set(revisionCards.map((card) => card.lessonId)), [revisionCards]);
  const availableRevisionLessons = useMemo(
    () => completedLessonOptions.filter((lesson) => !queuedRevisionIds.has(lesson.lessonId)),
    [completedLessonOptions, queuedRevisionIds],
  );
  const sortedRevisionCards = useMemo(() => sortRevisionCards(revisionCards), [revisionCards]);
  const dueRevisionCards = sortedRevisionCards.filter((card) => card.status === "active" && Date.parse(card.dueAt) <= revisionClock);
  const upcomingRevisionCards = sortedRevisionCards.filter((card) => card.status === "active" && Date.parse(card.dueAt) > revisionClock);
  const pausedRevisionCards = sortedRevisionCards.filter((card) => card.status === "paused");
  const activeRevisionSessionItem = revisionSessionItems[revisionSessionIndex] ?? null;
  const activeRevisionSessionCard = activeRevisionSessionItem
    ? revisionCards.find((card) => card.lessonId === activeRevisionSessionItem.lessonId) ?? null
    : null;
  const revisionSessionComplete = revisionSessionItems.length > 0 && revisionSessionIndex >= revisionSessionItems.length;
  const reviewedToday = countReviewsToday(revisionCards, new Date(revisionClock));
  const remainingDailyReviews = getRemainingDailyReviews(rhythmPreferences, revisionCards, new Date(revisionClock));
  const todayIsScheduled = isScheduledReviewDay(rhythmPreferences.activeDaysMask, new Date(revisionClock));
  const selectedReviewDays = getSelectedWeekdays(rhythmPreferences.activeDaysMask);

  useEffect(() => {
    const timer = window.setInterval(() => setRevisionClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!availableRevisionLessons.some((lesson) => lesson.lessonId === selectedRevisionLessonId)) {
      setSelectedRevisionLessonId(availableRevisionLessons[0]?.lessonId ?? "");
    }
  }, [availableRevisionLessons, selectedRevisionLessonId]);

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

  useEffect(() => {
    let active = true;
    if (authLoading) return;
    setRevisionLoading(true);
    setRevisionCards([]);
    setRevisionMessage("");
    setRevisionMessageIsError(false);

    if (!user) {
      setRevisionCards(readGuestRevisionCards());
      setRevisionLoading(false);
      return () => { active = false; };
    }

    void loadCyroRevisionCards(user.id)
      .then((cards) => {
        if (active) setRevisionCards(cards);
      })
      .catch(() => {
        if (active) {
          setRevisionMessage("Your account revision queue could not be loaded. Check that the Phase 124 database migration has been applied.");
          setRevisionMessageIsError(true);
        }
      })
      .finally(() => {
        if (active) setRevisionLoading(false);
      });

    return () => { active = false; };
  }, [authLoading, user?.id]);

  useEffect(() => {
    let active = true;
    if (authLoading) return;
    setPreferredGuardianPath(null);
    if (!user) {
      return () => { active = false; };
    }
    void loadMyGuardianLearningPath()
      .then((path) => { if (active) setPreferredGuardianPath(path); })
      .catch(() => { if (active) setPreferredGuardianPath(null); });
    return () => { active = false; };
  }, [authLoading, user?.id]);

  useEffect(() => {
    let active = true;
    if (authLoading) return;
    setRhythmLoading(true);
    setRhythmMessage("");
    setRhythmMessageIsError(false);

    if (!user) {
      setRhythmPreferences(readGuestRevisionRhythm());
      setRhythmLoading(false);
      return () => { active = false; };
    }

    void loadCyroRevisionRhythmPreferences(user.id)
      .then((preferences) => {
        if (active) setRhythmPreferences(preferences);
      })
      .catch(() => {
        if (active) {
          setRhythmPreferences(DEFAULT_REVISION_RHYTHM_PREFERENCES);
          setRhythmMessage("Your account rhythm settings could not be loaded. Check that the Phase 126 migration has been applied.");
          setRhythmMessageIsError(true);
        }
      })
      .finally(() => {
        if (active) setRhythmLoading(false);
      });

    return () => { active = false; };
  }, [authLoading, user?.id]);

  async function saveRevisionRhythm() {
    if (rhythmLoading || savingRhythm) return;
    setSavingRhythm(true);
    setRhythmMessage("");
    setRhythmMessageIsError(false);
    try {
      if (user) {
        await saveCyroRevisionRhythmPreferences(rhythmPreferences);
        setRhythmMessage("Your daily target and preferred review days are saved to your account.");
      } else if (writeGuestRevisionRhythm(rhythmPreferences)) {
        setRhythmMessage("Your review rhythm is saved in this browser.");
      } else {
        throw new Error("Browser storage is unavailable.");
      }
    } catch (error) {
      setRhythmMessage(error instanceof Error ? error.message : "Your review rhythm could not be saved.");
      setRhythmMessageIsError(true);
    } finally {
      setSavingRhythm(false);
    }
  }

  function toggleScheduledReviewDay(bit: number) {
    setRhythmPreferences((current) => ({
      ...current,
      activeDaysMask: toggleReviewDay(current.activeDaysMask, bit),
    }));
    setRhythmMessage("");
  }

  async function addRevisionLesson() {
    const lessonId = selectedRevisionLessonId;
    if (!lessonId || revisionBusy || revisionLoading || progressLoading) return;
    if (!progress.completedLessonIds.includes(lessonId)) {
      setRevisionMessage("Only completed Academy lessons can be added to the revision queue.");
      setRevisionMessageIsError(true);
      return;
    }
    setRevisionBusy("add:" + lessonId);
    setRevisionMessage("");
    setRevisionMessageIsError(false);
    try {
      if (user) {
        await addCyroRevisionCard(lessonId);
        setRevisionCards(await loadCyroRevisionCards(user.id));
      } else {
        const next = [...revisionCards, createRevisionCard(lessonId)];
        if (!writeGuestRevisionCards(next)) throw new Error("Browser storage is unavailable.");
        setRevisionCards(next);
      }
      setRevisionMessage("Added to your revision queue. Your first review is due tomorrow.");
    } catch (error) {
      setRevisionMessage(error instanceof Error ? error.message : "The revision card could not be added.");
      setRevisionMessageIsError(true);
    } finally {
      setRevisionBusy("");
    }
  }

  async function rateRevisionLesson(card: RevisionCard, rating: RevisionRating): Promise<boolean> {
    if (revisionBusy || card.status !== "active" || Date.parse(card.dueAt) > Date.now()) return false;
    setRevisionBusy(card.lessonId);
    setRevisionMessage("");
    setRevisionMessageIsError(false);
    try {
      const nextInterval = calculateNextRevision(card, rating).intervalDays;
      if (user) {
        await recordCyroRevisionReview(card.lessonId, rating);
        try {
          setRevisionCards(await loadCyroRevisionCards(user.id));
          setRevisionMessage("Review saved. Your next interval is " + nextInterval + " day" + (nextInterval === 1 ? "" : "s") + ".");
        } catch {
          const optimistic = revisionCards.map((item) =>
            item.lessonId === card.lessonId ? calculateNextRevision(item, rating) : item
          );
          setRevisionCards(optimistic);
          setRevisionMessage("Review saved to your account. Showing a temporary local schedule until the account queue refreshes.");
          setRevisionMessageIsError(true);
        }
      } else {
        const next = revisionCards.map((item) =>
          item.lessonId === card.lessonId ? calculateNextRevision(item, rating) : item
        );
        if (!writeGuestRevisionCards(next)) throw new Error("Browser storage is unavailable.");
        setRevisionCards(next);
        setRevisionMessage("Review saved. Your next interval is " + nextInterval + " day" + (nextInterval === 1 ? "" : "s") + ".");
      }
      return true;
    } catch (error) {
      setRevisionMessage(error instanceof Error ? error.message : "The review could not be saved.");
      setRevisionMessageIsError(true);
      return false;
    } finally {
      setRevisionBusy("");
    }
  }

  function startRevisionSession(ignoreRhythm = false) {
    if (rhythmLoading) return;
    if (!ignoreRhythm && !todayIsScheduled) {
      setRevisionMessage("Today is a planned rest day. You can still choose to review due cards now.");
      setRevisionMessageIsError(false);
      return;
    }
    if (!ignoreRhythm && remainingDailyReviews <= 0) {
      setRevisionMessage("You have reached today's planned review target. You can still choose to continue.");
      setRevisionMessageIsError(false);
      return;
    }
    const limit = ignoreRhythm ? 10 : Math.min(10, remainingDailyReviews);
    const items = buildRevisionSession(revisionCards, revisionClock, limit);
    if (items.length === 0) {
      setRevisionMessage("There are no due lessons with an available Academy review question.");
      setRevisionMessageIsError(false);
      return;
    }
    setRevisionSessionItems(items);
    setRevisionSessionIndex(0);
    setRevisionSessionAnswer("");
    setRevisionSessionResult(null);
    setRevisionMessage("");
    setRevisionMessageIsError(false);
  }

  function endRevisionSession() {
    setRevisionSessionItems([]);
    setRevisionSessionIndex(0);
    setRevisionSessionAnswer("");
    setRevisionSessionResult(null);
  }

  function submitRevisionSessionAnswer() {
    if (!activeRevisionSessionItem || !revisionSessionAnswer || revisionSessionResult) return;
    const result = evaluateRevisionAnswer(activeRevisionSessionItem.lessonId, revisionSessionAnswer);
    if (!result) {
      setRevisionMessage("That answer could not be checked. Reopen the Academy lesson and try again.");
      setRevisionMessageIsError(true);
      return;
    }
    setRevisionSessionResult(result);
  }

  async function rateCurrentRevisionSession(rating: RevisionRating) {
    if (!activeRevisionSessionCard || !revisionSessionResult || revisionBusy) return;
    const saved = await rateRevisionLesson(activeRevisionSessionCard, rating);
    if (saved) {
      setRevisionSessionIndex((current) => current + 1);
      setRevisionSessionAnswer("");
      setRevisionSessionResult(null);
    }
  }

  async function toggleRevisionPause(card: RevisionCard) {
    if (revisionBusy) return;
    setRevisionBusy(card.lessonId);
    setRevisionMessage("");
    setRevisionMessageIsError(false);
    try {
      if (user) {
        await setCyroRevisionPaused(card.lessonId, card.status !== "paused");
        setRevisionCards(await loadCyroRevisionCards(user.id));
      } else {
        const next = revisionCards.map((item) =>
          item.lessonId === card.lessonId ? pauseRevisionCard(item, item.status !== "paused") : item
        );
        if (!writeGuestRevisionCards(next)) throw new Error("Browser storage is unavailable.");
        setRevisionCards(next);
      }
      setRevisionMessage(card.status === "paused" ? "Revision resumed." : "Revision paused. You can resume it at any time.");
    } catch (error) {
      setRevisionMessage(error instanceof Error ? error.message : "The revision status could not be changed.");
      setRevisionMessageIsError(true);
    } finally {
      setRevisionBusy("");
    }
  }

  async function removeRevisionLesson(card: RevisionCard) {
    if (revisionBusy) return;
    setRevisionBusy(card.lessonId);
    setRevisionMessage("");
    setRevisionMessageIsError(false);
    try {
      if (user) {
        await removeCyroRevisionCard(card.lessonId);
        setRevisionCards(await loadCyroRevisionCards(user.id));
      } else {
        const next = revisionCards.filter((item) => item.lessonId !== card.lessonId);
        if (!writeGuestRevisionCards(next)) throw new Error("Browser storage is unavailable.");
        setRevisionCards(next);
      }
      setRevisionMessage("Removed from your revision queue.");
    } catch (error) {
      setRevisionMessage(error instanceof Error ? error.message : "The revision card could not be removed.");
      setRevisionMessageIsError(true);
    } finally {
      setRevisionBusy("");
    }
  }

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

      <LearningCoverageSection completedLessonIds={progress.completedLessonIds}/>
      <GuardianMentorSection preferredPath={preferredGuardianPath}/>
      <GuardianPerspectiveLab/>

      <section className="revision-scheduler-panel" id="revision-scheduler" aria-labelledby="revision-scheduler-title">
        <div className="adaptive-panel-heading">
          <div><span className="eyebrow">03 / SPACED-REPETITION REVISION</span><h2 id="revision-scheduler-title">Keep the important ideas fresh.</h2></div>
          <span className="adaptive-account-state">{user ? "ACCOUNT QUEUE" : "THIS BROWSER"}</span>
        </div>
        <p className="adaptive-plan-summary">Add completed Academy lessons you want to revisit. After each review, choose how recall felt and CYRO schedules the next session. These ratings describe one review, not your ability or mastery.</p>
        <div className="revision-queue-stats">
          <div><strong>{revisionLoading ? "…" : dueRevisionCards.length}</strong><span>DUE NOW</span></div>
          <div><strong>{revisionLoading ? "…" : upcomingRevisionCards.length}</strong><span>UPCOMING</span></div>
          <div><strong>{revisionLoading ? "…" : pausedRevisionCards.length}</strong><span>PAUSED</span></div>
        </div>
        <section className="revision-rhythm-settings" aria-labelledby="revision-rhythm-title">
          <div className="revision-rhythm-heading"><div><span className="eyebrow">YOUR STUDY RHYTHM</span><h3 id="revision-rhythm-title">Choose a comfortable weekly pace.</h3></div><span className="adaptive-account-state">{user ? "ACCOUNT SETTINGS" : "BROWSER SETTINGS"}</span></div>
          <div className="revision-rhythm-target">
            <label htmlFor="revision-daily-target">Daily review target
              <select id="revision-daily-target" value={rhythmPreferences.dailyTarget} disabled={rhythmLoading || savingRhythm} onChange={(event) => setRhythmPreferences((current) => ({ ...current, dailyTarget: Number(event.target.value) as 5 | 10 | 15 }))}>
                <option value={5}>5 reviews a day</option>
                <option value={10}>10 reviews a day</option>
                <option value={15}>15 reviews a day</option>
              </select>
            </label>
            <div className="revision-rhythm-today"><strong>{rhythmLoading ? "…" : reviewedToday + " / " + rhythmPreferences.dailyTarget}</strong><small>REVIEWS COMPLETED TODAY</small></div>
          </div>
          <div className="revision-weekday-picker">
            <span>Preferred review days</span>
            <div>{REVISION_WEEKDAYS.map((day) => <button key={day.bit} type="button" aria-pressed={(rhythmPreferences.activeDaysMask & day.bit) !== 0} className={(rhythmPreferences.activeDaysMask & day.bit) !== 0 ? "active" : ""} disabled={rhythmLoading || savingRhythm} onClick={() => toggleScheduledReviewDay(day.bit)}>{day.label}</button>)}</div>
            <small>{selectedReviewDays.join(" · ")} · You can still review on rest days whenever you choose.</small>
          </div>
          <div className="revision-rhythm-save">
            <button className="adaptive-submit" type="button" disabled={rhythmLoading || savingRhythm} onClick={() => void saveRevisionRhythm()}>{savingRhythm ? "SAVING…" : "SAVE MY REVIEW RHYTHM"} <CheckCircle2 size={13}/></button>
            {rhythmMessage && <p className={rhythmMessageIsError ? "adaptive-inline-message error" : "adaptive-inline-message"} role="status">{rhythmMessage}</p>}
          </div>
        </section>
        <div className="revision-add-row">
          <label htmlFor="revision-lesson-select">Add a completed lesson
            <select id="revision-lesson-select" value={selectedRevisionLessonId} disabled={revisionLoading || progressLoading || availableRevisionLessons.length === 0 || Boolean(revisionBusy)} onChange={(event) => setSelectedRevisionLessonId(event.target.value)}>
              {availableRevisionLessons.length === 0
                ? <option value="">No completed lessons available</option>
                : availableRevisionLessons.map((lesson) => <option key={lesson.lessonId} value={lesson.lessonId}>{lesson.title} · {lesson.courseTitle}</option>)}
            </select>
          </label>
          <button className="adaptive-submit" type="button" disabled={!selectedRevisionLessonId || revisionLoading || progressLoading || Boolean(revisionBusy)} onClick={() => void addRevisionLesson()}>
            <Plus size={14}/> {revisionBusy.startsWith("add:") ? "ADDING…" : "ADD TO REVISION"}
          </button>
        </div>
        {revisionLoading && <p className="adaptive-submit-note">Loading your revision queue…</p>}
        {progressLoading && <p className="adaptive-submit-note">Checking completed Academy lessons…</p>}
        {!revisionLoading && !progressLoading && completedLessonOptions.length === 0 && <p className="revision-empty-state">Complete an Academy lesson first. You can then add it here for a future review.</p>}
        {!revisionLoading && dueRevisionCards.length === 0 && <p className="revision-empty-state">Nothing is due right now. Your upcoming reviews will appear here when their scheduled date arrives.</p>}
        {dueRevisionCards.length > 0 && revisionSessionItems.length === 0 && <div className="revision-session-launch">
          <div><strong>{dueRevisionCards.length} lesson{dueRevisionCards.length === 1 ? "" : "s"} ready for active recall</strong><small>{todayIsScheduled && remainingDailyReviews > 0 ? "Today's plan: up to " + Math.min(10, remainingDailyReviews) + " reviews. " : "Today is " + (todayIsScheduled ? "at your daily target." : "a planned rest day.") + " "}{rhythmLoading ? "Loading your study rhythm…" : "Reviewed " + reviewedToday + " of " + rhythmPreferences.dailyTarget + " planned today. Each session contains up to 10 lessons."}</small></div>
          {todayIsScheduled && remainingDailyReviews > 0
            ? <button className="adaptive-submit" type="button" disabled={Boolean(revisionBusy) || rhythmLoading} onClick={() => startRevisionSession(false)}><BookOpen size={14}/> START TODAY'S SESSION</button>
            : <button className="adaptive-submit" type="button" disabled={Boolean(revisionBusy) || rhythmLoading} onClick={() => startRevisionSession(true)}><BookOpen size={14}/> REVIEW DUE ITEMS ANYWAY</button>}
        </div>}
        {revisionSessionItems.length > 0 && !revisionSessionComplete && activeRevisionSessionItem && <section className="revision-session-panel" aria-labelledby="revision-session-title">
          <div className="revision-session-topline"><span>ACTIVE RECALL SESSION</span><button type="button" disabled={Boolean(revisionBusy)} onClick={endRevisionSession}>END SESSION</button></div>
          <div className="revision-session-progress"><span>QUESTION {revisionSessionIndex + 1} OF {revisionSessionItems.length}</span><div><span style={{ width: ((revisionSessionIndex + 1) / revisionSessionItems.length * 100) + "%" }}/></div></div>
          <span className="eyebrow">{activeRevisionSessionItem.courseTitle}</span>
          <h3 id="revision-session-title">{activeRevisionSessionItem.lessonTitle}</h3>
          <p className="revision-session-question">{activeRevisionSessionItem.question}</p>
          <div className="revision-session-options">
            {activeRevisionSessionItem.options.map((option) => <label className={revisionSessionAnswer === option.id ? "selected" : ""} key={option.id}>
              <input type="radio" name="cyro-revision-session-answer" value={option.id} checked={revisionSessionAnswer === option.id} disabled={Boolean(revisionSessionResult) || Boolean(revisionBusy)} onChange={() => setRevisionSessionAnswer(option.id)}/>
              <span>{option.label}</span>
            </label>)}
          </div>
          {!revisionSessionResult && <button className="adaptive-submit" type="button" disabled={!revisionSessionAnswer || Boolean(revisionBusy)} onClick={submitRevisionSessionAnswer}>CHECK MY ANSWER <ArrowUpRight size={13}/></button>}
          {revisionSessionResult && <div className={revisionSessionResult.correct ? "revision-answer-result correct" : "revision-answer-result incorrect"}>
            <strong>{revisionSessionResult.correct ? "CORRECT — NICE RECALL" : "NOT QUITE — REVIEW THE EXPLANATION"}</strong>
            <p>{revisionSessionResult.explanation}</p>
            <small>{revisionSessionResult.correct ? "Now choose how easily you recalled the idea." : "If you could not recall the idea, Again is a useful choice. You remain in control of the rating."}</small>
          </div>}
          {revisionSessionResult && <div className="revision-rating-row session-rating-row">
            <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void rateCurrentRevisionSession("again")}>AGAIN <small>Forgot</small></button>
            <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void rateCurrentRevisionSession("hard")}>HARD <small>Struggled</small></button>
            <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void rateCurrentRevisionSession("good")}>GOOD <small>Recalled</small></button>
            <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void rateCurrentRevisionSession("easy")}>EASY <small>Very easy</small></button>
          </div>}
        </section>}
        {revisionSessionItems.length > 0 && !revisionSessionComplete && !activeRevisionSessionItem && <section className="revision-session-complete">
          <div><strong>This review item is no longer available.</strong><p>Your schedule is unchanged. Close this session and refresh the revision queue.</p></div>
          <div className="revision-session-complete-actions"><button type="button" onClick={endRevisionSession}>CLOSE SESSION</button></div>
        </section>}
        {revisionSessionItems.length > 0 && revisionSessionComplete && <section className="revision-session-complete">
          <CheckCircle2 size={22}/><div><strong>Review session complete.</strong><p>You finished {revisionSessionItems.length} active-recall review{revisionSessionItems.length === 1 ? "" : "s"}. Your next dates have been updated.</p></div>
          <div className="revision-session-complete-actions"><button type="button" onClick={endRevisionSession}>CLOSE SESSION</button>{dueRevisionCards.length > 0 && (todayIsScheduled && remainingDailyReviews > 0
            ? <button type="button" onClick={() => startRevisionSession(false)}>START NEXT SESSION ({dueRevisionCards.length} DUE)</button>
            : <button type="button" onClick={() => startRevisionSession(true)}>REVIEW REMAINING DUE ITEMS ANYWAY ({dueRevisionCards.length})</button>)}</div>
        </section>}
        {dueRevisionCards.length > 0 && <div className="revision-card-list">
          {dueRevisionCards.map((card) => {
            const lesson = revisionLessonTitle(card.lessonId);
            return <article className="revision-card due" key={card.lessonId}>
              <div className="revision-card-copy"><span>DUE NOW · {lesson.course}</span><strong>{lesson.title}</strong><small>{card.intervalDays}-day interval · {card.repetitions} successful review{card.repetitions === 1 ? "" : "s"} · {card.lapses} lapse{card.lapses === 1 ? "" : "s"}</small></div>
              <Link to={"/academy/lessons/" + card.lessonId}>OPEN LESSON <ArrowUpRight size={12}/></Link>
            </article>;
          })}
        </div>}
        {upcomingRevisionCards.length > 0 && <div className="revision-secondary-list">
          <h3><CalendarClock size={14}/> UPCOMING REVIEWS</h3>
          {upcomingRevisionCards.slice(0, 6).map((card) => {
            const lesson = revisionLessonTitle(card.lessonId);
            return <article key={card.lessonId}>
              <div><strong>{lesson.title}</strong><small>{lesson.course} · Due {formatRevisionDate(card.dueAt)} · {card.intervalDays} days</small></div>
              <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void toggleRevisionPause(card)}><Pause size={12}/> PAUSE</button>
              <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void removeRevisionLesson(card)}><Trash2 size={12}/> REMOVE</button>
            </article>;
          })}
          {upcomingRevisionCards.length > 6 && <p className="revision-empty-state">And {upcomingRevisionCards.length - 6} more upcoming reviews.</p>}
        </div>}
        {pausedRevisionCards.length > 0 && <div className="revision-secondary-list">
          <h3><Pause size={14}/> PAUSED REVIEWS</h3>
          {pausedRevisionCards.map((card) => {
            const lesson = revisionLessonTitle(card.lessonId);
            return <article key={card.lessonId}>
              <div><strong>{lesson.title}</strong><small>{lesson.course} · Paused · {card.intervalDays}-day interval</small></div>
              <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void toggleRevisionPause(card)}><Play size={12}/> RESUME</button>
              <button type="button" disabled={Boolean(revisionBusy)} onClick={() => void removeRevisionLesson(card)}><Trash2 size={12}/> REMOVE</button>
            </article>;
          })}
        </div>}
        {revisionMessage && <p className={revisionMessageIsError ? "adaptive-inline-message error" : "adaptive-inline-message"} role="status">{revisionMessage}</p>}
        <p className="adaptive-plan-footnote">The schedule is an optional SM-2-inspired reminder. It does not award XP, change Guardian standing, certify knowledge or restrict access. Guest schedules stay in this browser; signed-in schedules sync to your account.</p>
      </section>

      <section className="adaptive-check-panel" aria-labelledby="adaptive-check-title">
        <div className="adaptive-panel-heading">
          <div><span className="eyebrow">04 / LOW-STAKES KNOWLEDGE CHECK</span><h2 id="adaptive-check-title">Check six cybersecurity foundations.</h2></div>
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
