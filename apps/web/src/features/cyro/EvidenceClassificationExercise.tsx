import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { evaluateEvidenceClassification, type EvidenceClassification, type GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

const choices: { value: EvidenceClassification; label: string }[] = [
  { value: "observed", label: "Observed fact" },
  { value: "inference", label: "Inference" },
  { value: "not-established", label: "Not established" },
];

type Props = { scenario: GuardianPerspectiveScenario };

export default function EvidenceClassificationExercise({ scenario }: Props) {
  const [answers, setAnswers] = useState<Record<string, EvidenceClassification>>({});

  useEffect(() => {
    setAnswers({});
  }, [scenario.id]);

  return (
    <section className="evidence-classification-workshop" aria-labelledby="evidence-classification-title">
      <div className="evidence-classification-heading">
        <div><span className="eyebrow">06 / EVIDENCE BOUNDARY PRACTICE</span><h3 id="evidence-classification-title">Separate what happened from what you think happened.</h3></div>
        <button type="button" onClick={() => setAnswers({})}><RotateCcw size={12}/> RESET</button>
      </div>
      <p>For each statement, choose whether it is directly observed, an inference, or not established by the scenario. Feedback appears immediately. This is practice, not a scored test.</p>
      <div className="evidence-classification-items">
        {scenario.evidenceStatements.map((item, index) => {
          const selected = answers[item.id];
          const feedback = evaluateEvidenceClassification(item, selected ?? null);
          const hasAnswer = feedback !== null;
          const isCorrect = feedback?.isCorrect ?? false;
          return <article className="evidence-classification-item" key={item.id}>
            <span className="evidence-classification-number">STATEMENT 0{index + 1}</span>
            <strong>{item.statement}</strong>
            <div className="evidence-classification-choices" role="group" aria-label={"Classify statement: " + item.statement}>
              {choices.map((choice) => <button key={choice.value} type="button" aria-pressed={selected === choice.value} className={selected === choice.value ? "active" : ""} onClick={() => setAnswers((current) => ({ ...current, [item.id]: choice.value }))}>{choice.label}</button>)}
            </div>
            {hasAnswer && <div className={"evidence-classification-feedback " + (isCorrect ? "aligned" : "reconsider")} role="status">
              <strong>{isCorrect ? "Good distinction." : "Revisit the evidence boundary."}</strong>
              <span>Best classification: {choices.find((choice) => choice.value === feedback?.expected)?.label}.</span>
              <p>{feedback?.explanation}</p>
            </div>}
          </article>;
        })}
      </div>
      <small className="evidence-classification-privacy">Your selections stay in this page session. They are not sent to CYRO, saved to your profile or added to a score.</small>
    </section>
  );
}
