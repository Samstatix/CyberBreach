import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, FileSearch, GitBranch, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import {
  getHypothesisEvidence,
  getInvestigationReviewStorageKey,
  investigationEvidence,
  investigationHypotheses,
  validateReviewedEvidence,
} from "./investigationEvidence";

function readReviewed(storageKey: string): string[] {
  try {
    return typeof window === "undefined"
      ? []
      : validateReviewedEvidence(JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"));
  } catch {
    return [];
  }
}

export default function InvestigationBoardPage() {
  const { user } = useAuth();
  const reviewStorageKey = getInvestigationReviewStorageKey(user?.id);
  const [reviewJournal, setReviewJournal] = useState(() => ({
    storageKey: reviewStorageKey,
    records: readReviewed(reviewStorageKey),
  }));
  const reviewed = reviewJournal.storageKey === reviewStorageKey ? reviewJournal.records : [];
  const [activeHypothesis, setActiveHypothesis] = useState(investigationHypotheses[0].id);
  const selectedLinks = useMemo(() => getHypothesisEvidence(activeHypothesis), [activeHypothesis]);

  useEffect(() => {
    setReviewJournal({
      storageKey: reviewStorageKey,
      records: readReviewed(reviewStorageKey),
    });
  }, [reviewStorageKey]);

  useEffect(() => {
    if (reviewJournal.storageKey !== reviewStorageKey) return;
    try {
      window.localStorage.setItem(reviewStorageKey, JSON.stringify(reviewJournal.records));
    } catch {
      // The evidence board remains usable if browser storage is unavailable.
    }
  }, [reviewJournal, reviewStorageKey]);

  useEffect(() => {
    function restoreReviewMarks(event: StorageEvent) {
      if (event.key !== reviewStorageKey) return;
      setReviewJournal({
        storageKey: reviewStorageKey,
        records: readReviewed(reviewStorageKey),
      });
    }
    window.addEventListener("storage", restoreReviewMarks);
    return () => window.removeEventListener("storage", restoreReviewMarks);
  }, [reviewStorageKey]);

  function toggleReviewed(id: string) {
    setReviewJournal((current) => ({
      storageKey: reviewStorageKey,
      records: validateReviewedEvidence(
        current.storageKey === reviewStorageKey
          ? current.records.includes(id)
            ? current.records.filter((item) => item !== id)
            : [...current.records, id]
          : [id],
      ),
    }));
  }

  return (
    <section className="section-page investigation-page">
      <div className="eyebrow"><FileSearch size={13}/> FIELD INVESTIGATION / EVIDENCE REGISTER</div>
      <h1>Build a case from what the evidence actually says.</h1>
      <p className="section-description">Review a synthetic incident record, compare competing explanations and keep observations separate from conclusions. The board deliberately includes uncertainty and evidence limitations.</p>
      <div className="investigation-safety"><ShieldCheck size={16}/> Fictional training data only. No real user, account, network or organisation is represented.</div>
      <div className="investigation-summary"><div><span>RECORDS REVIEWED</span><strong>{reviewed.length}/{investigationEvidence.length}</strong></div><div><span>WORKING HYPOTHESES</span><strong>{investigationHypotheses.length}</strong></div><div><span>CASE STATUS</span><strong>UNRESOLVED</strong></div></div>
      <div className="investigation-layout">
        <section className="investigation-evidence-list">
          <div className="investigation-section-head"><div><span className="eyebrow">SOURCE MATERIAL</span><h2>Evidence register</h2></div><ClipboardList size={18}/></div>
          {investigationEvidence.map((item) => {
            const isReviewed = reviewed.includes(item.id);
            return <article className={"investigation-evidence-card" + (isReviewed ? " is-reviewed" : "")} key={item.id}>
              <div className="investigation-evidence-meta"><span>{item.type}</span><span>{item.observedAt}</span></div>
              <h3>{item.title}</h3><small>{item.source}</small><p>{item.observation}</p>
              <div className="investigation-limitation"><b>LIMITATION</b> {item.limitation}</div>
              <button type="button" aria-pressed={isReviewed} onClick={() => toggleReviewed(item.id)}>{isReviewed ? <CheckCircle2 size={13}/> : <ClipboardList size={13}/>} {isReviewed ? "MARKED REVIEWED" : "MARK AS REVIEWED"}</button>
            </article>;
          })}
        </section>
        <section className="investigation-hypothesis-panel">
          <div className="investigation-section-head"><div><span className="eyebrow">ANALYTICAL WORKSPACE</span><h2>Competing hypotheses</h2></div><GitBranch size={18}/></div>
          <p>Choose a hypothesis to inspect its supporting, challenging and contextual evidence. Relationships are prompts for analysis—not automated verdicts.</p>
          <div className="investigation-hypothesis-tabs">{investigationHypotheses.map((item) => <button type="button" className={activeHypothesis === item.id ? "active" : ""} key={item.id} onClick={() => setActiveHypothesis(item.id)}>{item.title}</button>)}</div>
          {investigationHypotheses.filter((item) => item.id === activeHypothesis).map((item) => <div className="investigation-hypothesis" key={item.id}>
            <h3>{item.title}</h3><p>{item.statement}</p><div className="investigation-confidence"><b>CONFIDENCE NOTE</b><span>{item.confidenceNote}</span></div>
          </div>)}
          <div className="investigation-links">{selectedLinks.map((link) => <article key={link.evidenceId}><span className={"investigation-relation relation-" + link.relation}>{link.relation.toUpperCase()}</span><strong>{link.evidence.title}</strong><p>{link.explanation}</p><small>{reviewed.includes(link.evidenceId) ? "REVIEWED IN THIS BROWSER" : "NOT YET MARKED REVIEWED"}</small></article>)}</div>
          <div className="investigation-caution"><ShieldCheck size={16}/><span>No hypothesis is declared correct. A sound conclusion needs corroboration, provenance, context and a record of what remains unknown.</span></div>
        </section>
      </div>
      <p className="investigation-local-note">REVIEW MARKS ARE STORED LOCALLY PER ACCOUNT IN THIS BROWSER. THEY DO NOT SYNC ACROSS DEVICES, CHANGE CASE EVIDENCE OR CREATE A SERVER-SIDE INVESTIGATION RECORD.</p>
    </section>
  );
}
