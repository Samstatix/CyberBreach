import { useEffect, useState } from "react";
import { ClipboardCheck, ShieldCheck } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

type Props = { scenario: GuardianPerspectiveScenario };

export default function EvidencePreservationPlanner({ scenario }: Props) {
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);

  useEffect(() => {
    setReviewedIds([]);
  }, [scenario.id]);

  function toggleReviewed(id: string) {
    setReviewedIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  return (
    <section className="evidence-preservation-planner" aria-labelledby="evidence-preservation-title">
      <div className="evidence-preservation-heading">
        <div><span className="eyebrow"><ShieldCheck size={13}/> 11 / EVIDENCE PRESERVATION PLAN</span><h3 id="evidence-preservation-title">Plan how evidence should be protected.</h3></div>
        <span className="adaptive-account-state">{reviewedIds.length}/{scenario.preservationPlan.length} REVIEWED</span>
      </div>
      <p>Consider how an authorised team would preserve the relevant records before making changes. This is a planning checklist, not a record that any evidence has actually been collected.</p>
      <div className="evidence-preservation-steps">
        {scenario.preservationPlan.map((step, index) => {
          const reviewed = reviewedIds.includes(step.id);
          return <article className={"evidence-preservation-step" + (reviewed ? " reviewed" : "")} key={step.id}>
            <div className="evidence-preservation-step-top">
              <span>STEP 0{index + 1}</span>
              <label><input type="checkbox" checked={reviewed} onChange={() => toggleReviewed(step.id)}/><span>{reviewed ? "REVIEWED" : "MARK REVIEWED"}</span></label>
            </div>
            <strong>{step.label}</strong>
            <div><span>WHY IT MATTERS</span><p>{step.rationale}</p></div>
            <div className="evidence-preservation-caution"><span><ClipboardCheck size={11}/> CAUTION</span><p>{step.caution}</p></div>
          </article>;
        })}
      </div>
      <small>Review markers are temporary and reset when you switch scenarios. They do not confirm collection, preservation, integrity or chain of custody.</small>
    </section>
  );
}
