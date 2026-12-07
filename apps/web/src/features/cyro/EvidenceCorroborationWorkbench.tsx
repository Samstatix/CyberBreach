import { useEffect, useState } from "react";
import { BookOpenCheck, Circle, CheckCircle2 } from "lucide-react";
import type { EvidenceProvenance, GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

type Props = { scenario: GuardianPerspectiveScenario };

const provenanceLabels: Record<EvidenceProvenance, string> = {
  "system-record": "SYSTEM RECORD",
  "direct-observation": "DIRECT OBSERVATION",
  "reported-statement": "REPORTED STATEMENT",
  "analyst-inference": "ANALYST INFERENCE",
};

export default function EvidenceCorroborationWorkbench({ scenario }: Props) {
  const [readSourceIds, setReadSourceIds] = useState<string[]>([]);

  useEffect(() => {
    setReadSourceIds([]);
  }, [scenario.id]);

  function toggleRead(id: string) {
    setReadSourceIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  return (
    <section className="evidence-corroboration-workbench" aria-labelledby="evidence-corroboration-title">
      <div className="evidence-corroboration-heading">
        <div><span className="eyebrow"><BookOpenCheck size={13}/> 10 / SOURCE CORROBORATION WORKBENCH</span><h3 id="evidence-corroboration-title">What does each source actually prove?</h3></div>
        <span className="adaptive-account-state">{readSourceIds.length}/{scenario.evidenceSources.length} READ</span>
      </div>
      <p>Review what each source supports, what it cannot prove and what should corroborate it. Marking a source as read is only a local reading aid; it does not certify the source or the claim.</p>
      <div className="evidence-corroboration-sources">
        {scenario.evidenceSources.map((source) => {
          const isRead = readSourceIds.includes(source.id);
          return <article className={"evidence-corroboration-source" + (isRead ? " read" : "")} key={source.id}>
            <div className="evidence-corroboration-source-heading">
              <div><span>{provenanceLabels[source.provenance]}</span><strong>{source.sourceName}</strong></div>
              <button type="button" aria-pressed={isRead} onClick={() => toggleRead(source.id)}>
                {isRead ? <CheckCircle2 size={13}/> : <Circle size={13}/>}
                {isRead ? "READ" : "MARK READ"}
              </button>
            </div>
            <div><span>WHAT IT SUPPORTS</span><p>{source.whatItSupports}</p></div>
            <div><span>WHAT IT DOES NOT PROVE</span><p>{source.whatItDoesNotProve}</p></div>
            <div className="evidence-corroboration-next"><span>CORROBORATION CHECK</span><p>{source.corroborationCheck}</p></div>
          </article>;
        })}
      </div>
      <small>Reading status resets when you switch scenarios. Nothing is saved to your account or sent to CYRO.</small>
    </section>
  );
}
