import Campaign from "./Campaign";
import {useAuth} from "../auth/AuthProvider";
import ReviewDesk from "./ReviewDesk";
import {useState} from "react";
import {Link} from "react-router-dom";
import {makeCase,workTracks} from "./workCases";
function save(name:string,content:string){
 const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function Workbench(){
 const {user,loading}=useAuth();
 if(loading)return <p role="status">Opening practice workspace…</p>;
 return <PracticeWorkspace key={user?.id??"guest"} signedIn={!!user}/>;
}

// Keep all drafts, record selections and review responses inside one identity boundary.
function PracticeWorkspace({signedIn}:{signedIn:boolean}){
 const [track,setTrack]=useState(0),[level,setLevel]=useState(0),[variant,setVariant]=useState(0);
 const [ids,setIds]=useState<string[]>([]),[checked,check]=useState(false),[notes,write]=useState(["","",""]);
 const t=workTracks[track], task=makeCase(track,level,variant);
 const missed=task.expected.filter(id=>!ids.includes(id));
 const extra=ids.filter(id=>!task.expected.includes(id));
 const passed=checked&&!missed.length&&!extra.length;
 const questions=["What happened? Cite record IDs and explain your reasoning.","What remains uncertain? Give an alternative explanation.",t.review+" Include an owner, tradeoff and a repeatable retest."];
 const csv=["Record,"+t.fields.join(","),...task.rows.map(r=>[r.id,...r.v].join(","))].join("\n");
 const report=["CyberBreach | Unverified practice handover",t.name,task.title+" / Set "+(variant+1),task.prompt,csv,"Selected records "+ids.join(", "),...questions.map((q,i)=>q+"\n"+notes[i]),"Reviewer checklist — evidence accuracy, uncertainty, proportional action and a reproducible retest.",t.source].join("\n\n");
 function change(next:number,stage:number,set:number){
  if(notes.some(n=>n.trim())&&!window.confirm("Changing cases clears your notes. Continue?"))return;
  setTrack(next);setLevel(stage);setVariant(set);setIds([]);check(false);write(["","",""]);
 }
 return <><Campaign signedIn={signedIn} save={save}/><details className="category-learning-card">
 <summary style={{cursor:"pointer"}}><strong>Job practice · Evidence analysis and handover</strong></summary>
 <p>Analyze fictional records, then defend your decision in writing. Download your work before leaving. Changing accounts or signing out clears unsaved work. Practice earns no XP.</p>
 <label>Role <select style={{maxWidth:"100%"}} value={track} onChange={e=>change(Number(e.target.value),0,0)}>{workTracks.map((x,i)=><option key={x.name} value={i}>{x.name}</option>)}</select></label>
 <p><Link to={"/academy/courses/"+t.course}>Review prerequisites</Link> · <a href={t.source} target="_blank" rel="noopener noreferrer">Reference material</a></p>
 <h3>Stage {level+1} of 3 · {task.title} · Set {variant+1}</h3>
 <p>{task.prompt}</p><p>Check all matching rows. For yes/no fields, 1 means yes and 0 means no. Counts and seconds are numeric.</p>
 <div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left"}}><thead><tr><th>Record</th>{t.fields.map(f=><th key={f}>{f}</th>)}</tr></thead>
 <tbody>{task.rows.map(r=><tr key={r.id}><th scope="row"><label><input type="checkbox" checked={ids.includes(r.id)} onChange={e=>{setIds(e.target.checked?[...ids,r.id]:ids.filter(x=>x!==r.id));check(false)}}/> {r.id}</label></th>{r.v.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
 <button className="secondary-button" onClick={()=>save("evidence.csv",csv)}>Download CSV</button>
 <button className="primary-button" disabled={!ids.length} onClick={()=>check(true)}>Check selection</button>
 <p role="status">{checked&&((passed?"All records accounted for. ":missed.length+" missed, "+extra.length+" extra. ")+task.lesson)}</p>
 {level===2&&<fieldset><legend>Independent handover · human review required</legend>{questions.map((q,i)=><label style={{display:"block"}} key={q}>{q}<textarea rows={3} style={{width:"100%"}} maxLength={2000} value={notes[i]} onChange={e=>write(notes.map((n,j)=>i===j?e.target.value:n))}/></label>)}
 <button className="secondary-button" disabled={!passed||notes.some(n=>!n.trim())} onClick={()=>save("handover.txt",report)}>Export handover for review</button></fieldset>}
 {passed&&level<2&&<button className="primary-button" onClick={()=>change(track,level+1,variant)}>Next stage</button>}
 <button className="secondary-button" onClick={()=>change(track,level,(variant+1)%10)}>Try another set</button>
 {signedIn?<ReviewDesk track={track} report={level===2&&passed&&notes.every(n=>n.trim())?report:null}/>:<p>Sign in for instructor review.</p>}
 </details></>
}
