import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, FileSearch, GitBranch, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useLearnerWorkspace } from "../../lib/learnerWorkspace";
import { LearnerWorkspaceStatus } from "./LearnerWorkspaceStatus";
import {
  getHypothesisEvidence,
  getInvestigationReviewStorageKey,
  investigationEvidence,
  investigationHypotheses,
  validateReviewedEvidence,
} from "./investigationEvidence";

const EMPTY_REVIEW_RECORDS: ReturnType<typeof validateReviewedEvidence> = [];

export default function InvestigationBoardPage() {
  const { user } = useAuth();
  const reviewStorageKey = getInvestigationReviewStorageKey(user?.id);
  const {
    records: reviewRecords,
    updateRecords: updateReviewRecords,
    syncState: reviewSyncState,
    syncError: reviewSyncError,
    retrySync: retryReviewSync,
    isCloudEnabled: reviewCloudEnabled,
  } = useLearnerWorkspace({
    userId: user?.id,
    workspaceKey: "investigation_reviews",
    storageKey: reviewStorageKey,
    initialValue: EMPTY_REVIEW_RECORDS,
    validate: validateReviewedEvidence,
  });
  const reviewed = reviewRecords.filter((record) => record.reviewed).map((record) => record.evidenceId);
  const [activeHypothesis, setActiveHypothesis] = useState(investigationHypotheses[0].id);
  const selectedLinks = useMemo(() => getHypothesisEvidence(activeHypothesis), [activeHypothesis]);

  function toggleReviewed(id: string) {
    updateReviewRecords((current) => {
      const existing = current.find((record) => record.evidenceId === id);
      return validateReviewedEvidence([
        ...current.filter((record) => record.evidenceId !== id),
        { evidenceId: id, reviewed: !existing?.reviewed, updatedAt: new Date().toISOString() },
      ]);
    });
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
      <LearnerWorkspaceStatus state={reviewSyncState} cloudEnabled={reviewCloudEnabled} error={reviewSyncError} onRetry={retryReviewSync} />
    </section>
  );
}
