import { useEffect, useState } from "react";
import { ClipboardList, Scale } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { getScenarioHypotheses } from "./investigationHypotheses";

type Props = { scenario: GuardianPerspectiveScenario };

export default function InvestigationHypothesisRegister({ scenario }: Props) {
  const hypotheses = getScenarioHypotheses(scenario.id);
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
    <section className="investigation-hypothesis-register" aria-labelledby="investigation-hypothesis-title">
      <div className="investigation-hypothesis-heading">
        <div><span className="eyebrow"><Scale size={13}/> 12 / INVESTIGATION HYPOTHESES</span><h3 id="investigation-hypothesis-title">Test explanations against the evidence.</h3></div>
        <span className="adaptive-account-state">{reviewedIds.length}/{hypotheses.length} REVIEWED</span>
      </div>
      <p>Compare plausible explanations without treating any hypothesis as a finding. Review supporting and disconfirming evidence, then identify the next authorised check.</p>
      <div className="investigation-hypothesis-list">
        {hypotheses.map((item, index) => {
          const reviewed = reviewedIds.includes(item.id);
          return (
            <article className={"investigation-hypothesis-card" + (reviewed ? " reviewed" : "")} key={item.id}>
              <div className="investigation-hypothesis-card-top">
                <span>HYPOTHESIS 0{index + 1}</span>
                <button type="button" aria-pressed={reviewed} onClick={() => toggleReviewed(item.id)}>
                  <ClipboardList size={11}/>{reviewed ? "REVIEWED" : "MARK REVIEWED"}
                </button>
              </div>
              <h4>{item.title}</h4>
              <div><span>SUPPORTING CONTEXT</span><p>{item.supportingEvidence}</p></div>
              <div><span>ALTERNATIVE EXPLANATION</span><p>{item.alternativeExplanation}</p></div>
              <div><span>WHAT COULD CHALLENGE IT</span><p>{item.disconfirmingEvidence}</p></div>
              <div className="investigation-hypothesis-next"><span>NEXT AUTHORISED VALIDATION</span><p>{item.nextValidation}</p></div>
            </article>
          );
        })}
      </div>
      <small>Review markers are temporary and reset when you change scenarios. They do not establish that a hypothesis is true, false or verified. All examples are fictional training content.</small>
    </section>
  );
}
