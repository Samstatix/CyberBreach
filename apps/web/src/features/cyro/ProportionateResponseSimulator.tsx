import { useEffect, useState } from "react";
import { RotateCcw, Scale } from "lucide-react";
import type { GuardianPerspectiveScenario, ResponseOption, ResponsePosture } from "./guardianPerspectiveLab";

type Props = { scenario: GuardianPerspectiveScenario };

const postureLabels: Record<ResponsePosture, string> = {
  proportionate: "Proportionate with current evidence",
  premature: "Potentially premature or too broad",
  insufficient: "Insufficiently protective",
};

export default function ProportionateResponseSimulator({ scenario }: Props) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOptionId(null);
  }, [scenario.id]);

  const selectedOption: ResponseOption | undefined = scenario.responseOptions.find(
    (option) => option.id === selectedOptionId,
  );

  return (
    <section className="proportionate-response-simulator" aria-labelledby="response-simulator-title">
      <div className="response-simulator-heading">
        <div><span className="eyebrow"><Scale size={13}/> 07 / RESPONSE TRADE-OFF SIMULATOR</span><h3 id="response-simulator-title">What would you do next?</h3></div>
        <button type="button" onClick={() => setSelectedOptionId(null)}><RotateCcw size={12}/> RESET</button>
      </div>
      <p>Choose a response to examine its trade-offs against the current evidence. The follow-up is a fictional learning branch, not a prediction or a universal rule; new evidence can change what is proportionate.</p>
      <div className="response-simulator-options" role="group" aria-label="Choose a possible response">
        {scenario.responseOptions.map((option) => <button key={option.id} type="button" aria-pressed={selectedOptionId === option.id} className={selectedOptionId === option.id ? "active" : ""} onClick={() => setSelectedOptionId(option.id)}>
          <strong>{option.label}</strong><span>{option.action}</span>
        </button>)}
      </div>
      {selectedOption && <div className={"response-simulator-feedback " + selectedOption.posture} role="status" aria-live="polite">
        <span>CURRENT EVIDENCE ASSESSMENT</span>
        <strong>{postureLabels[selectedOption.posture]}</strong>
        <p>{selectedOption.rationale}</p>
        <div><span>WHAT COULD CHANGE THIS ASSESSMENT?</span><p>{selectedOption.reassessWhen}</p></div>
        <div className="response-simulator-branch">
          <span>SIMULATED NEXT BEAT · FICTIONAL BRANCH</span>
          <p>{selectedOption.simulatedOutcome}</p>
          <div><span>NEW EVIDENCE IN THIS BRANCH</span><p>{selectedOption.newEvidence}</p></div>
          <div><span>NEXT QUESTION</span><p>{selectedOption.nextQuestion}</p></div>
        </div>
      </div>}
      <small className="response-simulator-boundary">Practice only: no real account, endpoint, data export or system is changed. The exercise does not record a decision or update your Guardian identity.</small>
    </section>
  );
}
