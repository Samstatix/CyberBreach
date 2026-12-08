import{useEffect,useMemo,useState}from"react";
import{ClipboardList,ShieldCheck}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{getIncidentResponsePlaybook}from"./incidentResponsePlaybook";
type Props={scenario:GuardianPerspectiveScenario};
export default function IncidentResponsePlaybookBuilder({scenario}:Props){
 const stages=useMemo(()=>getIncidentResponsePlaybook(scenario.id),[scenario.id]);
 const[activeStage,setActiveStage]=useState(0);
 const[reviewed,setReviewed]=useState<string[]>([]);
 useEffect(()=>{setActiveStage(0);setReviewed([]);},[scenario.id]);
 const allTasks=stages.flatMap(s=>s.tasks),done=allTasks.filter(t=>reviewed.includes(t.id)).length;
 const stage=stages[activeStage];
 function toggle(id:string){setReviewed(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 if(!stage)return null;
 return <section className="incident-response-playbook" aria-labelledby="response-playbook-title">
 <div className="response-playbook-heading"><div><span className="eyebrow"><ClipboardList size={13}/> 19 / INCIDENT RESPONSE PLAYBOOK</span><h3 id="response-playbook-title">Build a controlled response from preparation to lessons.</h3></div><span className="adaptive-account-state">{done}/{allTasks.length} REVIEWED</span></div>
 <p>Work through a fictional defensive playbook. Mark a task reviewed only after considering its owner, approval, evidence and caution. These markers do not mean a real-world action was performed.</p>
 <div className="response-playbook-progress" aria-label={`Stage ${activeStage+1} of ${stages.length}`}>{stages.map((s,i)=><button key={s.id} type="button" aria-current={i===activeStage?"step":undefined} className={i===activeStage?"active":""} onClick={()=>setActiveStage(i)}><span>0{i+1}</span><strong>{s.name}</strong></button>)}</div>
 <article className="response-playbook-stage" aria-live="polite"><span>STAGE 0{activeStage+1} / 0{stages.length}</span><h4>{stage.name}</h4><p>{stage.purpose}</p>
 {stage.tasks.map(task=><div className="response-playbook-task" key={task.id}><label><input type="checkbox" checked={reviewed.includes(task.id)} onChange={()=>toggle(task.id)}/><strong>{task.title}</strong></label><div><span>OWNER</span><p>{task.owner}</p></div><div><span>PLANNED ACTION</span><p>{task.action}</p></div><div><span>REQUIRED APPROVAL</span><p>{task.approval}</p></div><div><span>EVIDENCE OF COMPLETION</span><p>{task.evidenceOfCompletion}</p></div><div className="response-playbook-caution"><span>CAUTION</span><p>{task.caution}</p></div></div>)}
 <div className="response-playbook-exit"><ShieldCheck size={13}/><div><span>STAGE EXIT GATE</span><p>{stage.exitGate}</p></div></div>
 </article>
 <div className="response-playbook-controls"><button type="button" disabled={activeStage===0} onClick={()=>setActiveStage(i=>Math.max(0,i-1))}>PREVIOUS STAGE</button><span>{activeStage+1} OF {stages.length}</span><button type="button" disabled={activeStage===stages.length-1} onClick={()=>setActiveStage(i=>Math.min(stages.length-1,i+1))}>NEXT STAGE</button></div>
 <small>All content is a planning exercise, not an execution console. No account, endpoint, dataset or production system is changed. Review markers are local and reset on scenario change; no learner progress, XP or Guardian identity is updated.</small>
 </section>;
}
