import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Compass, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import type { CyberBreachFactionId } from "./cyberBreachLore";
import { findStoryChoice, findStoryDecision, findStoryDecisionById } from "./storyDecisions";
import { loadStoryReflections, saveStoryReflection, type StoryReflectionRecord } from "./storyDecisionService";

type Props = {
  campaignId: string;
  userId?: string;
  preferredPath?: CyberBreachFactionId | null;
  decisionId?: string;
  locked?: boolean;
  lockedMessage?: string;
  onSaved?: (record: StoryReflectionRecord) => void;
};

export default function StoryReflectionPanel({ campaignId, userId, preferredPath = null, decisionId, locked = false, lockedMessage, onSaved }: Props) {
  const decision = decisionId ? findStoryDecisionById(decisionId) : findStoryDecision(campaignId);
  const [record, setRecord] = useState<StoryReflectionRecord | null>(null);
  const [choiceId, setChoiceId] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [warning, setWarning] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    void loadStoryReflections(userId).then((snapshot) => {
      if (!active) return;
      const current = decision ? snapshot.records.find((item) => item.decisionId === decision.id) ?? null : null;
      setRecord(current);
      setChoiceId(current?.selectedChoiceId ?? "");
      setWarning(snapshot.warning);
      setLoading(false);
    });
    return () => { active = false; };
  }, [decision, userId]);

  const selectedChoice = useMemo(
    () => decision ? findStoryChoice(decision.id, record?.selectedChoiceId ?? "") : undefined,
    [decision, record],
  );

  if (!decision) return null;
  if (locked) return <section className="story-reflection-panel story-reflection-locked"><div className="story-reflection-heading"><div className="story-reflection-icon"><Compass size={20}/></div><div><span>CONVERGENCE / NEXT STAGE</span><h2>{decision.title}</h2></div></div><p>{lockedMessage ?? "Complete the previous reflection to open this stage."}</p></section>;

  async function save() {
    if (!choiceId || busy || !decision) return;
    setBusy(true);
    setFeedback("");
    try {
      const next = await saveStoryReflection(userId, decision.campaignId, decision.id, choiceId);
      setRecord(next);
      onSaved?.(next);
      setEditing(false);
      setFeedback("Your reflection is saved. This is a narrative preference, not a scored answer.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Your reflection could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  const isFirstPath = preferredPath === decision.path;

  return (
    <section className="story-reflection-panel" aria-labelledby="story-reflection-title">
      <div className="story-reflection-heading">
        <div className="story-reflection-icon">{record ? <CheckCircle2 size={20}/> : <Compass size={20}/>}</div>
        <div>
          <span>{isFirstPath ? "YOUR CHOSEN PATH / REFLECTION UNLOCKED" : "CAMPAIGN COMPLETE / REFLECTIVE CHOICE"}</span>
          <h2 id="story-reflection-title">{decision.title}</h2>
        </div>
      </div>
      <p className="story-reflection-context">{decision.context}</p>
      <h3>{decision.question}</h3>
      <p className="story-reflection-rule">There is no correct answer and no XP reward. Your choice shapes the personal story that follows; it does not change established history or close any learning path.</p>

      {loading ? <p className="story-reflection-feedback">Loading your saved reflection…</p> : warning ? <p className="story-reflection-warning" role="status">{warning}</p> : null}

      {record && !editing ? (
        <div className="story-reflection-saved">
          <div><ShieldCheck size={15}/><span>YOUR CURRENT POSITION · {record.revisionCount > 1 ? "REVISED " + (record.revisionCount - 1) + " TIME(S)" : "RECORDED"}</span></div>
          <strong>{selectedChoice?.title ?? "Saved reflection"}</strong>
          <p>{selectedChoice?.description}</p>
          <small>This choice can be revisited. Your previous campaign completion and earned XP remain unchanged.</small>
          <button type="button" className="story-reflection-secondary" onClick={() => { setEditing(true); setFeedback(""); }}>REVISIT THIS CHOICE <RefreshCw size={13}/></button>
        </div>
      ) : userId ? (
        <div className="story-reflection-choices">
          {decision.choices.map((choice, index) => (
            <button type="button" key={choice.id} className={"story-reflection-choice" + (choiceId === choice.id ? " selected" : "")} aria-pressed={choiceId === choice.id} onClick={() => setChoiceId(choice.id)}>
              <span>{String.fromCharCode(65 + index)}</span>
              <div><strong>{choice.title}</strong><p>{choice.description}</p></div>
            </button>
          ))}
          <button type="button" className="story-reflection-submit" disabled={!choiceId || busy || loading} onClick={() => void save()}>{busy ? "SAVING…" : record ? "SAVE REVISED REFLECTION" : "SAVE MY REFLECTION"} <ArrowRight size={14}/></button>
        </div>
      ) : (
        <div className="story-reflection-signin"><p>Preview the campaign freely. Sign in to save a personal reflection and carry it into the next story chapter.</p><Link to="/account">SIGN IN / CREATE ACCOUNT <ArrowRight size={14}/></Link></div>
      )}

      {feedback && <p className="story-reflection-feedback" role="status">{feedback}</p>}
    </section>
  );
}
