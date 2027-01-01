import {useState} from "react";
import {supabase} from "../../lib/supabase";
import {workTracks} from "./workCases";

type Entry={id:string;track:number;submitted:string;report:string;mine:boolean;scores:number[]|null;feedback:string|null};
type Queue={assigned:boolean;items:Entry[]};
const criteria=[
 "Evidence — link each claim to a record and account for exceptions",
 "Uncertainty — explain a competing interpretation and how to distinguish it",
 "Action — name the owner, scope and operational tradeoff",
 "Retest — specify inputs, expected result and a failure condition"
];

export default function ReviewDesk({track,report}:{track:number;report:string|null}){
 const [queue,setQueue]=useState<Queue>();
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 async function run(operation:string,args:Record<string,unknown>={}){
  if(!supabase||busy)return;
  setBusy(true);
  try{
   const {data,error}=await supabase.rpc("practice_review",{operation,...args});
   if(error)throw error;
   setQueue(data as Queue);
   setStatus(operation==="submit"?"Submitted for review.":operation==="grade"?"Feedback delivered.":"Queue refreshed.");
  }catch{
   setStatus("Could not complete this request. Refresh the queue or use the offline export.");
  }finally{setBusy(false)}
 }
 if(!supabase)return null;
 return <section>
  <h3>Instructor review</h3>
  <p>Each criterion needs 2 or higher. Use fictional data only. Submitting stores the full report for your assigned instructor. Grades are final for each attempt.</p>
  <ul>{criteria.map(c=><li key={c}>{c}</li>)}</ul>
  <p>0 missing or incorrect · 1 incomplete · 2 supported and actionable · 3 also addresses edge cases</p>
  <button className="secondary-button" disabled={busy} onClick={()=>run("list")}>{queue?"Refresh":"Load"} review queue</button>
  <p role="status">{status}</p>
  {queue&&!queue.assigned&&<p>No instructor assigned to you. You can still export your work.</p>}
  {queue?.assigned&&<button className="primary-button" disabled={busy||!report||queue.items.some(e=>e.mine&&e.track===track&&!e.scores)}
   onClick={()=>report&&run("submit",{topic:track,body:report})}>Submit {track===8?"investigation":"completed stage 3"} · one pending per track</button>}
  {queue&&<p>{queue.items.length} shown · oldest pending first, then recent results (up to 50)</p>}
  {queue?.items.map(e=><details key={e.id}>
   <summary>{e.track===8?"Batch B7 · Investigation":workTracks[e.track].name} · {new Date(e.submitted).toLocaleString()} · {!e.mine?"Grade report":!e.scores?"Pending":e.scores.every(s=>s>=2)?"Practice standard met":"Revise and resubmit"}</summary>
   <pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{e.report}</pre>
   {e.scores&&<><ul>{e.scores.map((s,i)=><li key={i}>{s}/3 · {criteria[i]}</li>)}</ul><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{e.feedback}</p></>}
   {!e.mine&&<form onSubmit={event=>{
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const body=String(form.get("feedback")).trim();
    if(body.length<20){setStatus("Give at least 20 characters of feedback.");return}
    void run("grade",{item:e.id,marks:criteria.map(c=>Number(form.get(c))),body});
   }}>
    {criteria.map(c=><label key={c} style={{display:"block"}}>{c} <select required name={c} defaultValue=""><option value="">Score</option>{[0,1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>)}
    <label>Identify one strength and a specific next step<textarea name="feedback" required minLength={20} maxLength={2000}/></label>
    <button disabled={busy} className="primary-button">Finalize review</button>
   </form>}
  </details>)}
 </section>
}
