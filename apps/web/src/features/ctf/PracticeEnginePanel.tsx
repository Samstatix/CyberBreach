import { useState } from "react";
import { checkPractice, makePractice, practiceFamilies, variantsPerFamily } from "./practiceEngine";
import type { Family } from "./practiceEngine";

export default function PracticeEnginePanel(){
  const [family,setFamily]=useState<Family>("timeline");
  const [variant,setVariant]=useState(1);
  const [answer,setAnswer]=useState("");
  const [attempts,setAttempts]=useState(0);
  const [status,setStatus]=useState<"correct"|"incorrect"|null>(null);
  const [hints,setHints]=useState(0);
  const exercise=makePractice(family,variant);
  function clear(){ setAnswer("");setStatus(null);setAttempts(0);setHints(0); }
  return <section className="workbench-control-card" aria-label="Generated practice">
    <div className="eyebrow">OFFLINE PRACTICE / NO COMPETITIVE POINTS</div>
    <h2>Repeatable skill drills</h2>
    <p>Explore 10 skill templates with 1,000 generated instances each. These are self-check practice variants, not 10,000 independently reviewed CTFs. No account, real target or live network is required.</p>
    <div className="workbench-grid">
      <div className="workbench-control-card">
        <label>Skill<select value={family} onChange={event=>{setFamily(event.target.value as Family);setVariant(1);clear();}}>{practiceFamilies.map(f=><option key={f.id} value={f.id}>{f.title}</option>)}</select></label>
        <label>Instance<select value={variant} onChange={event=>{setVariant(Number(event.target.value));clear();}}>{Array.from({length:variantsPerFamily},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
        <button type="button" className="secondary-button" onClick={()=>{setVariant(variant%variantsPerFamily+1);clear();}}>NEXT INSTANCE</button>
        <button type="button" className="secondary-button" onClick={clear}>RESET</button>
        <p className="workbench-hint">Instance {exercise.id} · Attempts: {attempts}</p>
      </div>
      <div className="workbench-result-card">
        <h3>{exercise.title}</h3><p>{exercise.prompt}</p>
        <pre className="web-security-code">{exercise.evidence}</pre>
        <form onSubmit={event=>{event.preventDefault();if(!answer.trim())return;setAttempts(n=>n+1);setStatus(checkPractice(exercise,answer)?"correct":"incorrect");}}>
          <label>Answer ({exercise.format})<input value={answer} onChange={event=>{setAnswer(event.target.value);setStatus(null);}} required maxLength={200}/></label>
          <button className="secondary-button" type="submit">CHECK ANSWER</button>
        </form>
        {status&&<p role="status">{status==="correct"?"Correct. "+exercise.explanation:"Not quite. Recheck the evidence or reveal a hint."}</p>}
        <button type="button" className="secondary-button" disabled={hints===2} onClick={()=>setHints(n=>Math.min(n+1,2))}>REVEAL HINT ({hints}/2)</button>
        {exercise.hints.slice(0,hints).map(hint=><p className="workbench-hint" key={hint}>{hint}</p>)}
      </div>
    </div>
  </section>;
}
