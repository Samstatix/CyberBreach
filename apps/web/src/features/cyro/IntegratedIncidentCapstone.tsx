import{useEffect,useMemo,useState}from"react";
import{Award,ClipboardCheck,Copy}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{buildCapstoneChecklistMarkdown,getCapstoneMilestones}from"./incidentCapstone";
import{buildAutomatedInvestigationReport}from"./automatedInvestigationReport";
type Props={scenario:GuardianPerspectiveScenario};
export default function IntegratedIncidentCapstone({scenario}:Props){
 const milestones=useMemo(()=>getCapstoneMilestones(scenario),[scenario]);
 const[completed,setCompleted]=useState<string[]>([]);
 const[status,setStatus]=useState("");
 useEffect(()=>{setCompleted([]);setStatus("");},[scenario.id]);
 const reviewed=milestones.filter(m=>completed.includes(m.id)).length;
 const checklist=useMemo(()=>buildCapstoneChecklistMarkdown(scenario,completed),[scenario,completed]);
 const report=useMemo(()=>buildAutomatedInvestigationReport(scenario,"technical"),[scenario]);
 async function copy(text:string,label:string){if(!navigator.clipboard?.writeText){setStatus("Clipboard unavailable. Open the report preview and copy manually.");return;}try{await navigator.clipboard.writeText(text);setStatus(label+" copied.");}catch{setStatus("Clipboard access failed. Copy from the preview instead.");}}
 return <section className="integrated-incident-capstone" aria-labelledby="incident-capstone-title">
 <div className="incident-capstone-heading"><div><span className="eyebrow"><Award size={13}/> 24 / INTEGRATED CYBER INCIDENT CAPSTONE</span><h3 id="incident-capstone-title">Bring the complete investigation together.</h3></div><span className="adaptive-account-state">{reviewed}/{milestones.length} MILESTONES</span></div>
 <p>Complete a structured end-to-end practice case using the investigation, forensics, control review, response, recovery and communication modules above. Mark a milestone only after reviewing its acceptance criteria.</p>
 <div className="incident-capstone-progress"><span style={{width:(reviewed/milestones.length*100)+"%"}}/></div>
 <div className="incident-capstone-milestones">{milestones.map(m=><article key={m.id}><label><input type="checkbox" checked={completed.includes(m.id)} onChange={()=>setCompleted(old=>old.includes(m.id)?old.filter(x=>x!==m.id):[...old,m.id])}/><strong>{m.title}</strong></label><p>{m.objective}</p><div><b>DELIVERABLE</b><p>{m.deliverable}</p></div><div><b>ACCEPTANCE CRITERIA</b><p>{m.acceptance}</p></div></article>)}</div>
 <div className="incident-capstone-exports"><button type="button" onClick={()=>void copy(checklist,"Capstone checklist")}><Copy size={12}/> COPY CHECKLIST</button><button type="button" onClick={()=>void copy(report,"Technical investigation report")}><ClipboardCheck size={12}/> COPY TECHNICAL REPORT</button></div>
 {status&&<p role="status" className="incident-capstone-status">{status}</p>}
 <details className="incident-capstone-preview"><summary>PREVIEW CAPSTONE CHECKLIST</summary><pre>{checklist}</pre></details>
 <details className="incident-capstone-preview"><summary>PREVIEW INTEGRATED TECHNICAL REPORT</summary><pre>{report}</pre></details>
 <small>Milestone markers are a private learning aid, not a grade, certification or real incident completion record. They reset when the scenario changes and are not persisted. The generated report contains authored fictional case content only; learner selections and notes are excluded.</small>
 </section>;
}
