import {useState} from "react";
import {matchesEvidence,tracks} from "./fieldCases";

export default function FieldLab(){
 const [track,setTrack]=useState(0);
 const [step,setStep]=useState(0);
 const [chosen,choose]=useState<number[]>([]);
 const [checked,check]=useState(false);
 const current=tracks[track];
 const [title,brief,options,key,feedback]=current.cases[step];
 const passed=checked&&matchesEvidence(chosen,key);
 function reset(n:number){setStep(n);choose([]);check(false)}
 return <details className="category-learning-card" id="field-lab">
 <summary style={{cursor:"pointer"}}><strong>Field lab · Red Team, Linux, open-source policy, cloud and AI</strong></summary>
 <p>Practice with fictional records. Work from the evidence and choose two supported answers. Progress lasts while this page is open. No XP or war points.</p>
 <label>Study track <select value={track} onChange={e=>{setTrack(Number(e.target.value));reset(0)}}>
 {tracks.map((t,i)=><option key={t.name} value={i}>{t.name}</option>)}</select></label>
 <p>Case {step+1} of {current.cases.length} · <a href={current.url} target="_blank" rel="noopener noreferrer">{current.source}</a></p>
 <h3>{title}</h3><p>{brief}</p>
 <fieldset style={{border:0,padding:0}}><legend>Choose two findings</legend>
 {options.map((option,i)=><label key={option} style={{display:"block",padding:"8px 0"}}><input type="checkbox" checked={chosen.includes(i)} onChange={e=>{choose(e.target.checked?[...chosen,i]:chosen.filter(j=>j!==i));check(false)}}/> {option}</label>)}</fieldset>
 <button className="primary-button" disabled={chosen.length!==2} onClick={()=>check(true)}>Review findings</button>
 <p role="status">{checked&&((passed?"Correct. ":"Review your choices. ")+feedback)}</p>
 {passed&&<button className="secondary-button" onClick={()=>reset((step+1)%current.cases.length)}>{step+1===current.cases.length?"Track complete · repeat":"Next case"}</button>}
 </details>
}
