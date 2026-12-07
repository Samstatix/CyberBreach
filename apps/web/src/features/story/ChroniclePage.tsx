import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, CheckCircle2, Compass, Flag, FlaskConical, LockKeyhole, Radio, ShieldCheck, TerminalSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { supabase } from "../../lib/supabase";
import type { CyberBreachFactionId } from "./cyberBreachLore";
import { getLivingStory } from "./livingStory";
import { getStoryDecisionSummary, getStoryDecisionStorageKey, parseStoryDecisionRecords, saveStoryDecision, storyDecisionCatalog, type StoryDecisionId, type StoryDecisionRecord } from "./storyDecisions";

function isFactionPath(value: unknown): value is CyberBreachFactionId {
  return value === "sentinel" || value === "phantom" || value === "rogue";
}

function readStoryDecisionRecords(storageKey: string): StoryDecisionRecord[] {
  try {
    return typeof window === "undefined"
      ? []
      : parseStoryDecisionRecords(JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"));
  } catch {
    return [];
  }
}

export default function ChroniclePage() {
  const { user, loading: authLoading } = useAuth();
  const { progress, loading: progressLoading } = usePlayerProgress(user?.id);
  const [preferredPath, setPreferredPath] = useState<CyberBreachFactionId | null>(null);
  const [pathLoading, setPathLoading] = useState(true);
  const decisionStorageKey = getStoryDecisionStorageKey(user?.id);
  const [decisionJournal, setDecisionJournal] = useState(() => ({
    storageKey: decisionStorageKey,
    records: readStoryDecisionRecords(decisionStorageKey),
  }));
  const decisionRecords = decisionJournal.storageKey === decisionStorageKey
    ? decisionJournal.records
    : [];

  useEffect(() => {
    let active = true;

    async function loadPersonalPath() {
      if (authLoading) {
        setPathLoading(true);
        return;
      }
      if (!user || !supabase) {
        setPreferredPath(null);
        setPathLoading(false);
        return;
      }

      setPathLoading(true);
      try {
        const { data, error } = await supabase.rpc("get_my_onboarding_state");
        if (error) throw error;
        const path = (data as { preferred_path?: unknown } | null)?.preferred_path;
        if (active) setPreferredPath(isFactionPath(path) ? path : null);
      } catch {
        if (active) setPreferredPath(null);
      } finally {
        if (active) setPathLoading(false);
      }
    }

    void loadPersonalPath();
    return () => { active = false; };
  }, [authLoading, user?.id]);

  useEffect(() => {
    setDecisionJournal({
      storageKey: decisionStorageKey,
      records: readStoryDecisionRecords(decisionStorageKey),
    });
  }, [decisionStorageKey]);

  useEffect(() => {
    if (decisionJournal.storageKey !== decisionStorageKey) return;
    try {
      window.localStorage.setItem(decisionStorageKey, JSON.stringify(decisionJournal.records));
    } catch {
      // The Chronicle remains usable if browser storage is unavailable.
    }
  }, [decisionJournal, decisionStorageKey]);

  useEffect(() => {
    function restoreDecisions(event: StorageEvent) {
      if (event.key !== decisionStorageKey) return;
      setDecisionJournal({
        storageKey: decisionStorageKey,
        records: readStoryDecisionRecords(decisionStorageKey),
      });
    }
    window.addEventListener("storage", restoreDecisions);
    return () => window.removeEventListener("storage", restoreDecisions);
  }, [decisionStorageKey]);

  const chooseStoryDecision = (decisionId: StoryDecisionId, choiceId: StoryDecisionRecord["choiceId"]) => {
    setDecisionJournal((current) => ({
      storageKey: decisionStorageKey,
      records: saveStoryDecision(
        current.storageKey === decisionStorageKey ? current.records : [],
        decisionId,
        choiceId,
      ),
    }));
  };
  const decisionSummary = useMemo(() => getStoryDecisionSummary(decisionRecords), [decisionRecords]);
  const story = useMemo(() => getLivingStory(progress, preferredPath), [progress, preferredPath]);
  const recordStatus = progressLoading
    ? "SYNCING YOUR FIELD RECORD"
    : progress.synced
      ? "ACCOUNT ACTIVITY SYNCED · PRACTICE ROOMS LOCAL"
      : "LOCAL / PARTIAL RECORD";

  return (
    <section className="section-page chronicle-page" data-faction={preferredPath ?? "neutral"}>
      <div className="eyebrow chronicle-eyebrow"><Radio size={13}/> THE BREACH ARCHIVE / LIVING STORY</div>
      <h1>The story moves when you do.</h1>
      <p className="section-description">CyberBreach has a shared history, but your route through it is your own. Story fragments open as your recorded learning, challenges and practical work grow. The archive never invents an achievement or decides which faction is right.</p>

      <section className="chronicle-hero" aria-label="Your story progress">
        <div className="chronicle-hero-copy">
          <span className="chronicle-overline">PERSONAL FIELD RECORD</span>
          <h2>{story.storyFragmentsUnlocked === 0 ? "The archive is waiting for its first trace." : story.nextChapter ? "Your investigation is taking shape." : "The coordinates are in your hands."}</h2>
          <p>{story.nextChapter
            ? "Keep learning across the platform. Each fragment opens when its activity requirements are met."
            : "You have reached the current end of the living archive. More of the story can be added without changing the evidence you have already earned."}</p>
          <div className="chronicle-hero-actions">
            <Link to="/academy">CONTINUE LEARNING <ArrowUpRight size={14}/></Link>
            <Link to="/progression">VIEW PROGRESSION <ArrowUpRight size={14}/></Link>
          </div>
        </div>
        <div className="chronicle-archive-meter">
          <div className="chronicle-meter-top"><span>ARCHIVE FRAGMENTS</span><strong>{story.storyFragmentsUnlocked}/{story.storyFragmentsTotal}</strong></div>
          <div className="chronicle-meter-track" role="progressbar" aria-label="Story fragments unlocked" aria-valuenow={story.completionPercent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: story.completionPercent + "%" }}/>
          </div>
          <strong className="chronicle-meter-percent">{story.completionPercent}%</strong>
          <small>{recordStatus}</small>
        </div>
      </section>

      <section className="chronicle-path-panel" data-faction={preferredPath ?? "neutral"} aria-label="Your personal story perspective">
        <div className="chronicle-path-symbol">{story.guardian ? <ShieldCheck size={21}/> : <Compass size={21}/>}</div>
        <div className="chronicle-path-copy">
          <span>{pathLoading ? "LOADING PERSONAL PATH" : story.guardian ? "YOUR PERSONAL PATH / " + story.guardian.faction : "SHARED STORY / NEUTRAL VIEW"}</span>
          <strong>{pathLoading ? "Checking your path…" : story.guardian ? story.guardian.name + " · " + story.guardian.title : "The archive is open to every learner."}</strong>
          <p>{story.guardian
            ? story.guardian.motto + " The shared record stays the same; this Guardian lens changes only the interpretation."
            : "Choose a personal path to see its Guardian's perspective. You can still read every chapter and use every learning area without selecting one."}</p>
        </div>
        {!pathLoading && !story.guardian && <Link to="/factions">EXPLORE PATHS <ArrowUpRight size={13}/></Link>}
      </section>

      <section className="chronicle-evidence" aria-label="Recorded learning activity">
        <div className="chronicle-section-heading">
          <div><span className="eyebrow">YOUR RECORDED ACTIVITY</span><h2>The evidence you have gathered</h2></div>
          <span className="chronicle-section-note">STORY UNLOCKS USE EXISTING PROGRESS</span>
        </div>
        <div className="chronicle-evidence-grid">
          <article><BookOpen size={17}/><strong>{story.metrics.lessonsCompleted}</strong><span>ACADEMY LESSONS</span></article>
          <article><Flag size={17}/><strong>{story.metrics.challengesSolved}</strong><span>CTF CHALLENGES</span></article>
          <article><Activity size={17}/><strong>{story.metrics.operationsCompleted}</strong><span>OPERATIONS MISSIONS</span></article>
          <article><FlaskConical size={17}/><strong>{story.metrics.practiceRoomsCompleted}</strong><span>PRACTICE ROOMS</span></article>
          <article><TerminalSquare size={17}/><strong>{story.metrics.labTasksCompleted}</strong><span>BROWSER LAB TASKS</span></article>
        </div>
        {progress.syncWarning && <p className="chronicle-sync-warning" role="status">{progress.syncWarning}</p>}
      </section>

      <section className="chronicle-timeline" aria-label="Story archive chapters">
        <div className="chronicle-section-heading">
          <div><span className="eyebrow">THE SHARED HISTORY</span><h2>Fragments of the Breach</h2></div>
          <span className="chronicle-section-note">{story.unlockedCount}/{story.totalChapters} RECORDS AVAILABLE</span>
        </div>
        <div className="chronicle-chapter-grid">
          {story.chapters.map((chapter) => (
            <article className={"chronicle-chapter" + (chapter.unlocked ? " is-unlocked" : " is-locked")} key={chapter.id}>
              <div className="chronicle-chapter-top">
                <span>ARCHIVE FRAGMENT / {chapter.number}</span>
                <span className="chronicle-chapter-status">{chapter.unlocked ? <><CheckCircle2 size={12}/> OPEN</> : <><LockKeyhole size={12}/> SEALED</>}</span>
              </div>
              <h3>{chapter.title}</h3>
              <span className="chronicle-chapter-subtitle">{chapter.subtitle}</span>
              <p className="chronicle-chapter-teaser">{chapter.teaser}</p>

              {chapter.unlocked ? (
                <>
                  <div className="chronicle-shared-record">
                    <span>SHARED RECORD / ESTABLISHED CONTEXT</span>
                    <p>{chapter.sharedRecord}</p>
                  </div>
                  <div className="chronicle-guardian-reading">
                    <span>{story.guardian ? story.guardian.name + "'S PERSPECTIVE" : "NEUTRAL READING"}</span>
                    <p>{story.guardian ? chapter.guardianReadings[story.guardian.id] : chapter.neutralReading}</p>
                  </div>
                </>
              ) : (
                <div className="chronicle-unlock-conditions">
                  <span>TO OPEN THIS FRAGMENT</span>
                  {chapter.requirements.map((requirement) => (
                    <div className="chronicle-requirement" key={requirement.key}>
                      <div><span>{requirement.label}</span><strong>{Math.min(requirement.current, requirement.required)}/{requirement.required}</strong></div>
                      <div className="chronicle-requirement-track"><span style={{ width: Math.min(100, (requirement.current / requirement.required) * 100) + "%" }}/></div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="chronicle-decisions" aria-label="Interactive personal story decisions">
        <div className="chronicle-section-heading">
          <div><span className="eyebrow">YOUR INVESTIGATION / PERSONAL ROUTE</span><h2>Decisions that shape your story</h2></div>
          <span className="chronicle-section-note">{decisionSummary.completed}/{decisionSummary.total} DECISIONS RECORDED</span>
        </div>
        <p className="chronicle-decision-intro">These choices shape your personal investigation notes and the perspective of your route. They do not rewrite shared history, change your learning access or award XP. You can reconsider a choice at any time.</p>
        <div className="chronicle-decision-grid">
          {storyDecisionCatalog.map((decision) => {
            const chapter = story.chapters.find((item) => item.id === decision.chapterId);
            const saved = decisionRecords.find((item) => item.decisionId === decision.id);
            const selectedChoice = decision.choices.find((item) => item.id === saved?.choiceId);
            return (
              <article className={"chronicle-decision-card" + (chapter?.unlocked ? " is-available" : " is-sealed")} key={decision.id}>
                <div className="chronicle-chapter-top"><span>PERSONAL DECISION / {decision.id.toUpperCase()}</span><span className="chronicle-chapter-status">{chapter?.unlocked ? selectedChoice ? "RECORDED" : "AVAILABLE" : "SEALED"}</span></div>
                <h3>{decision.title}</h3>
                <strong className="chronicle-decision-prompt">{decision.prompt}</strong>
                <p>{decision.context}</p>
                {chapter?.unlocked ? (
                  <>
                    <div className="chronicle-choice-list">
                      {decision.choices.map((choice) => {
                        const selected = selectedChoice?.id === choice.id;
                        return (
                          <button className={"chronicle-choice" + (selected ? " is-selected" : "")} type="button" key={choice.id} aria-pressed={selected} onClick={() => chooseStoryDecision(decision.id, choice.id)}>
                            <span className="chronicle-choice-radio" aria-hidden="true">{selected ? "✓" : ""}</span>
                            <span><strong>{choice.label}</strong><small>{choice.description}</small></span>
                          </button>
                        );
                      })}
                    </div>
                    {selectedChoice && <div className="chronicle-choice-consequence"><span>YOUR CURRENT ROUTE</span><p>{selectedChoice.consequence}</p><small>{selectedChoice.perspective}</small></div>}
                  </>
                ) : (
                  <div className="chronicle-decision-locked"><LockKeyhole size={14}/> Unlock “{chapter?.title ?? "the related chapter"}” to make this decision.</div>
                )}
              </article>
            );
          })}
        </div>
        <p className="chronicle-decision-storage">DECISION HISTORY IS SAVED LOCALLY IN THIS BROWSER, SEPARATELY FOR EACH ACCOUNT. IT DOES NOT SYNC ACROSS DEVICES.</p>
      </section>

      <section className="chronicle-principle">
        <ShieldCheck size={19}/>
        <div><strong>Evidence changes the archive. It does not rewrite the facts.</strong><p>Chapter unlocks are derived from your existing progress snapshot. Academy XP, CTF scores, seasonal faction contribution and competition results are not changed by reading the story. Sentinel, Phantom and Rogue perspectives are interpretations—not proof of who caused The Breach. Every learning path remains open.</p></div>
      </section>
    </section>
  );
}
