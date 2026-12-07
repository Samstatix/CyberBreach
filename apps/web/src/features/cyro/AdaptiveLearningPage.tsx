import { useMemo, useState } from "react";
import { ArrowUpRight, BrainCircuit, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { diagnosticQuestions, scoreDiagnostic } from "./diagnosticAssessment";
import { buildRemediationSuggestions } from "./remediationPlanner";

export default function AdaptiveLearningPage() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const result = useMemo(() => submitted ? scoreDiagnostic(answers) : null, [answers, submitted]);
  const suggestions = useMemo(() => result ? buildRemediationSuggestions(result.byCategory) : [], [result]);
  const answeredCount = Object.keys(answers).filter((id) => diagnosticQuestions.some((question) => question.id === id)).length;

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <section className="section-page adaptive-page">
      <div className="eyebrow"><BrainCircuit size={13}/> CYRO / ADAPTIVE LEARNING CHECK</div>
      <h1>Find your next useful learning step.</h1>
      <p className="section-description">A short, low-stakes knowledge check across six foundations. CYRO uses your answers to suggest a place to revise—not to label your ability, rank you or decide what you are allowed to learn.</p>
      <div className="adaptive-safety"><ShieldCheck size={16}/> Practice check only. This is not a certification, formal assessment or measure of professional competence. Your answers are processed in this page and are not sent to the server.</div>
      {!result ? <>
        <div className="adaptive-progress"><span>{answeredCount}/{diagnosticQuestions.length} ANSWERED</span><div><span style={{width:(answeredCount/diagnosticQuestions.length*100)+"%"}}/></div></div>
        <div className="adaptive-question-list">
          {diagnosticQuestions.map((question,index) => <article className="adaptive-question" key={question.id}>
            <div><span>QUESTION {String(index+1).padStart(2,"0")}</span><b>{question.label.toUpperCase()}</b></div>
            <h3>{question.prompt}</h3>
            <div className="adaptive-options">{question.options.map((option) => <label className={answers[question.id] === option.id ? "selected" : ""} key={option.id}><input type="radio" name={question.id} value={option.id} checked={answers[question.id] === option.id} onChange={() => setAnswers((current) => ({...current,[question.id]:option.id}))}/><span>{option.label}</span></label>)}</div>
          </article>)}
        </div>
        <button className="adaptive-submit" type="button" disabled={answeredCount !== diagnosticQuestions.length} onClick={() => setSubmitted(true)}>CHECK MY ANSWERS <ArrowUpRight size={14}/></button>
        {answeredCount !== diagnosticQuestions.length && <small className="adaptive-submit-note">Answer all six questions to see your revision suggestions.</small>}
      </> : <>
        <section className="adaptive-result">
          <span>YOUR PRACTICE SNAPSHOT</span><strong>{result.correct}/{result.total}</strong><b>{result.percentage}% correct</b>
          <p>This is a result from six sample questions only. It is a starting point for choosing what to review, not proof of mastery or a complete picture of your knowledge.</p>
        </section>
        <div className="adaptive-review-list">{diagnosticQuestions.map((question) => {
          const correct = answers[question.id] === question.correctOption;
          return <article key={question.id}><span className={correct ? "correct" : "review"}>{correct ? <CheckCircle2 size={14}/> : <BrainCircuit size={14}/>} {correct ? "CORRECT" : "REVISIT"}</span><strong>{question.label}</strong><p>{question.explanation}</p></article>;
        })}</div>
        <section className="adaptive-recommendations"><div><span className="eyebrow">CYRO'S NEXT STEPS</span><h2>Suggested revision</h2></div>
          {suggestions.length ? suggestions.map((item) => <article key={item.category}><div><strong>{item.courseTitle}</strong><p>{item.reason}</p></div><Link to={"/academy/lessons/"+item.lessonId}>OPEN {item.lessonTitle} <ArrowUpRight size={12}/></Link></article>) : <p>No revision suggestions from this sample. Choose any learning path or explore a more advanced topic when you are ready.</p>}
        </section>
        <button className="adaptive-submit" type="button" onClick={reset}><RotateCcw size={14}/> TRY AGAIN</button>
      </>}
    </section>
  );
}
