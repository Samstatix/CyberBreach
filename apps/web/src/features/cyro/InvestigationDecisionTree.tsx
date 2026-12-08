import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, GitBranch, RotateCcw } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { getInvestigationDecisionTree } from "./investigationDecisionTree";

type Props = { scenario: GuardianPerspectiveScenario };

export default function InvestigationDecisionTree({ scenario }: Props) {
  const steps = getInvestigationDecisionTree(scenario.id);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setStepIndex(0);
    setAnswers({});
  }, [scenario.id]);

  const step = steps[stepIndex];
  const selectedId = step ? answers[step.id] : undefined;
  const selected = step?.options.find((option) => option.id === selectedId);

  function reset() {
    setStepIndex(0);
    setAnswers({});
  }

  function choose(optionId: string) {
    if (!step) return;
    setAnswers((current) => ({ ...current, [step.id]: optionId }));
  }

  function back() {
    setStepIndex((current) => Math.max(0, current - 1));
  }

  function next() {
    if (selected && stepIndex < steps.length - 1) setStepIndex((current) => current + 1);
  }

  if (!step) return null;

  const complete = stepIndex === steps.length - 1 && Boolean(selected);
  const answeredCount = steps.filter((item) => Boolean(answers[item.id])).length;

  return (
    <section className="investigation-decision-tree" aria-labelledby="investigation-decision-title">
      <div className="investigation-decision-heading">
        <div><span className="eyebrow"><GitBranch size={13}/> 13 / INVESTIGATION DECISION TREE</span><h3 id="investigation-decision-title">Follow the evidence. Choose the next check.</h3></div>
        <button type="button" onClick={reset}><RotateCcw size={11}/> RESET</button>
      </div>
      <p className="investigation-decision-intro">Work through three investigation decisions for this fictional scenario. Each choice reveals its reasoning and trade-offs; there is no score and no single answer that applies to every real incident.</p>
      <div className="investigation-decision-progress" aria-label={`Step ${stepIndex + 1} of ${steps.length}; ${answeredCount} answered`}>
        {steps.map((item, index) => <span key={item.id} className={index < stepIndex ? "complete" : index === stepIndex ? "current" : ""}>{index + 1}</span>)}
        <small>{answeredCount}/{steps.length} DECISIONS REVIEWED</small>
      </div>
      <article className="investigation-decision-step" aria-live="polite">
        <span>DECISION 0{stepIndex + 1} / 0{steps.length}</span>
        <h4>{step.title}</h4>
        <p>{step.context}</p>
        <strong>{step.prompt}</strong>
        <div className="investigation-decision-options" role="group" aria-label={step.prompt}>
          {step.options.map((option) => <button key={option.id} type="button" aria-pressed={selectedId === option.id} className={selectedId === option.id ? "active" : ""} onClick={() => choose(option.id)}>{option.label}</button>)}
        </div>
        {selected && <div className="investigation-decision-feedback" role="status" aria-live="polite">
          <div><span>WHY THIS CHOICE MATTERS</span><p>{selected.reasoning}</p></div>
          <div><span>TRADE-OFF TO CONSIDER</span><p>{selected.tradeOff}</p></div>
          <div><span>NEXT EVIDENCE TO SEEK</span><p>{selected.nextEvidence}</p></div>
          <div className="investigation-decision-followup"><span>QUESTION TO CARRY FORWARD</span><p>{selected.nextQuestion}</p></div>
        </div>}
      </article>
      <div className="investigation-decision-controls">
        <button type="button" onClick={back} disabled={stepIndex === 0}><ArrowLeft size={12}/> BACK</button>
        {complete
          ? <span className="investigation-decision-finished">PATH REVIEWED · NOT SCORED</span>
          : <button type="button" onClick={next} disabled={!selected || stepIndex === steps.length - 1}>CONTINUE <ArrowRight size={12}/></button>}
      </div>
      <small>Choices remain in this page session and reset when you change scenarios or select Reset. They are not saved, sent to CYRO or used to change XP, Guardian identity or leaderboard position. Fictional training content only.</small>
    </section>
  );
}
