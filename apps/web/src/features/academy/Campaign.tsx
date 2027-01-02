import {useState} from "react";
import ReviewDesk from "./ReviewDesk";
import {correct,emptyDraft,handover,ready,restore,unlocked,weeks} from "./batchB7";

export default function Campaign({signedIn,save}:{signedIn:boolean;save:(name:string,content:string)=>void}){
 const [rows,setRows]=useState(emptyDraft);
 const [index,setIndex]=useState(0);
 const [checked,check]=useState(false);
 const [message,setMessage]=useState("");
 const week=weeks[index],row=rows[index],progress=unlocked(rows);
 const complete=progress===weeks.length;
 function visit(n:number){setIndex(n);check(false);setMessage("")}
 function edit(field:"answer"|"note",value:string){
  setRows(rows.map((r,i)=>i===index?{...r,[field]:value}:r));
  if(field==="answer")check(false);
  setMessage("");
 }
 async function resume(file:File){
  try{
   if(file.size>48000)throw Error();
   const draft=restore(await file.text());
   if(rows.some(r=>r.note||r.answer)&&!window.confirm("Replace your current investigation with this saved draft?"))return;
   setRows(draft);visit(Math.min(unlocked(draft),weeks.length-1));setMessage("Draft loaded. Verify your notes before submitting.");
  }catch{setMessage("Choose a valid Batch B7 draft under 48 KB.")}
 }
 return <details className="category-learning-card">
  <summary style={{cursor:"pointer"}}><strong>Four-week investigation · Batch B7</strong></summary>
  <p>You lead incident response for a fictional document assistant. Investigate a possible disclosure and decide when service can resume. Work at your own pace, one brief per week. Use fictional data only.</p>
  <p>Save your draft before leaving. The JSON file includes all notes and can be reopened on another device.</p>
  <button className="secondary-button" onClick={()=>save("batch-b7.json",JSON.stringify({version:"B7-1",rows}))}>Save draft</button>
  <label> Resume draft <input type="file" accept=".json" onChange={e=>{
   const file=e.target.files?.[0];e.target.value="";if(file)void resume(file);
  }}/></label>
  <p role="status">{message}</p>
  <p>{progress} of 4 checkpoints complete · Editing earlier work can lock later briefs. Your notes are retained.</p>
  {weeks.map((w,i)=><button key={w.title} className="secondary-button" aria-pressed={index===i} disabled={i>progress} onClick={()=>visit(i)}>Week {i+1}</button>)}
  <h3>Week {index+1} · {week.title}</h3>
  {weeks.slice(0,index).map((prior,i)=><details key={prior.title}><summary>Earlier brief · {prior.title}</summary>
   <ul>{prior.evidence.map(line=><li key={line}>{line}</li>)}</ul><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{rows[i].note}</p></details>)}
  <ul>{week.evidence.map(line=><li key={line}>{line}</li>)}</ul>
  <label>{week.question} <input inputMode="decimal" maxLength={12} value={row.answer} onChange={e=>edit("answer",e.target.value)}/></label>
  <button className="secondary-button" onClick={()=>check(true)}>Check calculation</button>
  <p role="status">{checked&&(correct(index,row)?"Correct. "+week.lesson:week.hint)}</p>
  <label>{week.task}<textarea style={{width:"100%"}} rows={6} maxLength={1800} value={row.note} onChange={e=>edit("note",e.target.value)}/></label>
  <p>Include a record ID from this week and at least 60 characters. The checkpoint checks the calculation and note format. An instructor evaluates your reasoning.</p>
  {index<weeks.length-1&&<button className="primary-button" disabled={!ready(index,row)} onClick={()=>visit(index+1)}>Open next brief</button>}
  {complete&&<button className="primary-button" onClick={()=>save("batch-b7.txt",handover(rows))}>Export full investigation</button>}
  {signedIn?<ReviewDesk track={8} report={complete?handover(rows):null}/>:<p>Sign in for instructor review. Save your draft first.</p>}
 </details>
}
