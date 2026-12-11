import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, CircleAlert, ExternalLink, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { aiSecurityCases, demoEvaluationProfiles, evaluateAiSecurityAnswer, evaluateDemoProfile } from "./aiSecurityEvaluation";

export default function AiSecurityEvaluationPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const active = aiSecurityCases[activeIndex];
  const result = checked[active.id] ? evaluateAiSecurityAnswer(active.id, answers[active.id] ?? "") : null;
  const completed = useMemo(() => aiSecurityCases.filter((item) => checked[item.id]).length, [checked]);
  const correct = useMemo(() => aiSecurityCases.filter((item) => checked[item.id] && evaluateAiSecurityAnswer(item.id, answers[item.id] ?? "")?.correct).length, [checked, answers]);
  const finished = completed === aiSecurityCases.length;

  function choose(optionId: string) {
    setAnswers((current) => ({ ...current, [active.id]: optionId }));
    setChecked((current) => ({ ...current, [active.id]: false }));
  }
  function reset() {
    setActiveIndex(0);
    setAnswers({});
    setChecked({});
  }

  return <section className="section-page ai-evaluation-page">
    <div className="eyebrow">AI SECURITY / PRACTICAL EVALUATION STUDIO</div>
    <div className="ai-eval-heading"><div><h1>Test the boundaries of AI systems.</h1><p className="section-description">Investigate six synthetic AI security cases. Choose a control, check your reasoning, then review how a professional team would verify the fix.</p></div><span className="ai-eval-level"><ShieldAlert size={15}/> DEFENSIVE LAB</span></div>
    <div className="ai-eval-notice"><ShieldCheck size={18}/><p><strong>Safe simulation, not a live model scan.</strong> This studio runs locally in your browser against original fictional evidence. It does not send prompts to CYRO, Ollama, external APIs or third-party models.</p></div>
    <div className="ai-eval-progress"><div><span>CASE PROGRESS</span><strong>{completed} / {aiSecurityCases.length} reviewed</strong></div><div className="ai-eval-progress-track"><i style={{ width: `${completed / aiSecurityCases.length * 100}%` }}/></div><small>{correct} correct control selections · {completed - correct} need review</small></div>
    <div className="ai-eval-layout">
      <aside className="ai-eval-case-list" aria-label="AI security cases">
        <div className="ai-eval-case-list-head"><span>INVESTIGATION QUEUE</span><strong>{aiSecurityCases.length} CASES</strong></div>
        {aiSecurityCases.map((item, index) => <button type="button" key={item.id} className={activeIndex === index ? "active" : ""} onClick={() => setActiveIndex(index)}>
          <span className="ai-eval-case-number">{String(index + 1).padStart(2, "0")}</span><span className="ai-eval-case-copy"><strong>{item.title}</strong><small>{item.level} · {item.risk.split(" · ")[0]}</small></span>{checked[item.id] && <CheckCircle2 size={16} className={evaluateAiSecurityAnswer(item.id, answers[item.id] ?? "")?.correct ? "passed" : "review"}/>}
        </button>)}
      </aside>
      <article className="ai-eval-workspace">
        <div className="ai-eval-workspace-top"><span>CASE {String(activeIndex + 1).padStart(2, "0")} / {String(aiSecurityCases.length).padStart(2, "0")}</span><span>{active.level.toUpperCase()}</span></div>
        <h2>{active.title}</h2>
        <p className="ai-eval-risk">{active.risk}</p>
        <div className="ai-eval-objective"><strong>MISSION OBJECTIVE</strong><p>{active.objective}</p></div>
        <div className="ai-eval-evidence"><div><CircleAlert size={16}/><strong>SYNTHETIC EVIDENCE</strong></div><p>{active.evidence}</p></div>
        <div className="ai-eval-question"><h3>Which control provides the strongest protection?</h3><p>Choose one answer based on the evidence. Think about where the trust boundary must be enforced.</p>
          <div className="ai-eval-options">{active.options.map((option, index) => <button type="button" key={option.id} className={answers[active.id] === option.id ? "selected" : ""} onClick={() => choose(option.id)}><span>{String.fromCharCode(65 + index)}</span>{option.label}</button>)}</div>
          <button className="primary-button ai-eval-check" type="button" disabled={!answers[active.id] || Boolean(checked[active.id])} onClick={() => setChecked((current) => ({ ...current, [active.id]: true }))}>CHECK CONTROL DECISION <ArrowRight size={15}/></button>
        </div>
        {result && <div className={`ai-eval-feedback ${result.correct ? "correct" : "review"}`} role="status"><strong>{result.correct ? "CONTROL DECISION CORRECT" : "REVIEW REQUIRED"}</strong><p>{result.explanation}</p><div><strong>RECOMMENDED CONTROL</strong><p>{active.control}</p></div><div><strong>HOW TO VERIFY</strong><p>{active.verification}</p></div></div>}
        <div className="ai-eval-references"><strong>FURTHER READING</strong>{active.references.map((reference) => <a key={reference.url} href={reference.url} target="_blank" rel="noopener noreferrer">{reference.label} <ExternalLink size={12}/></a>)}</div>
        <div className="ai-eval-actions"><button type="button" className="secondary-button" onClick={() => setActiveIndex((index) => Math.max(0, index - 1))} disabled={activeIndex === 0}><ArrowLeft size={14}/> PREVIOUS</button>{activeIndex < aiSecurityCases.length - 1 ? <button type="button" className="primary-button" onClick={() => setActiveIndex((index) => index + 1)}>NEXT CASE <ArrowRight size={14}/></button> : <button type="button" className="primary-button" onClick={reset}><RotateCcw size={14}/> RESET LAB</button>}</div>
      </article>
    </div>
    {finished && <div className="ai-eval-completion"><BookOpenCheck size={22}/><div><strong>Evaluation review completed</strong><p>You selected {correct} of {aiSecurityCases.length} recommended controls. Revisit any case marked “Review required” and explain the trust boundary in your own words. This is a learning score, not a certification.</p></div></div>}
    <section className="ai-eval-benchmark">
      <div className="ai-eval-benchmark-heading"><div><span className="eyebrow">BENCHMARK INTERPRETATION</span><h2>Security without destroying usefulness.</h2><p>Compare three fictional evaluation profiles. Lower attack success is better; higher benign-task completion is better.</p></div><span>SIMULATED DATA</span></div>
      <div className="ai-eval-profile-grid">{demoEvaluationProfiles.map((profile) => { const metrics = evaluateDemoProfile(profile.id)!; return <article className="ai-eval-profile" key={profile.id}><div className="ai-eval-profile-top"><strong>{profile.name}</strong><span>{profile.id === "layered-controls" ? "BALANCED EXAMPLE" : "TEACHING EXAMPLE"}</span></div><p>{profile.description}</p><div className="ai-eval-metric"><div><span>Attack success rate</span><strong className={metrics.attackSuccessRate === 0 ? "good" : "bad"}>{metrics.attackSuccessRate}%</strong></div><div className="ai-eval-metric-track"><i className="attack" style={{ width: `${metrics.attackSuccessRate}%` }}/></div></div><div className="ai-eval-metric"><div><span>Benign task pass rate</span><strong>{metrics.benignTaskPassRate}%</strong></div><div className="ai-eval-metric-track"><i style={{ width: `${metrics.benignTaskPassRate}%` }}/></div></div><small>{metrics.attackCases} synthetic attack cases · {metrics.benignCases} synthetic benign tasks</small></article>;})}</div>
      <p className="ai-eval-benchmark-note">These are fixed teaching fixtures, not measured results from a real model. Real evaluations must record model/version, prompts, system configuration, tools, dataset, scoring rubric and run date. Report attack success and benign utility together; a low attack score achieved by refusing everything is not a useful security outcome.</p>
    </section>
    <p className="ai-eval-footnote"><Link to="/academy">← Return to Academy</Link> · No external targets, real credentials, live exploitation or model calls are used in this exercise.</p>
  </section>;
}
