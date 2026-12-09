import{useMemo,useState}from"react";
import{RadioTower,ClipboardCopy}from"lucide-react";
import{buildShiftHandover,socCases,socPriorities,socStatuses,type SocCaseStatus,type SocPriority}from"./socOperations";
export default function AdvancedSocOperationsSimulation(){
 const[statuses,setStatuses]=useState<Record<string,SocCaseStatus>>({});
 const[priorities,setPriorities]=useState<Record<string,SocPriority>>({});
 const[owners,setOwners]=useState<Record<string,string>>({});
 const[notes,setNotes]=useState("");
 const[filter,setFilter]=useState<"all"|"open"|"closed">("all");
 const[message,setMessage]=useState("");
 const visible=socCases.filter(c=>filter==="all"||(filter==="open"?(statuses[c.id]??"new")!=="closed":statuses[c.id]==="closed"));
 const openCount=socCases.filter(c=>(statuses[c.id]??"new")!=="closed").length;
 const handover=useMemo(()=>buildShiftHandover(statuses,priorities,owners),[statuses,priorities,owners]);
 async function copy(){if(!navigator.clipboard?.writeText){setMessage("Clipboard unavailable. Use the handover preview below.");return;}try{await navigator.clipboard.writeText(handover);setMessage("Synthetic shift handover copied.");}catch{setMessage("Clipboard access failed. Use the preview below.");}}
 return <section className="advanced-soc-operations" aria-labelledby="advanced-soc-title">
 <div className="advanced-soc-heading"><div><span className="eyebrow"><RadioTower size={13}/> 29 / ADVANCED SOC OPERATIONS SIMULATION</span><h3 id="advanced-soc-title">Run a shift. Prioritise, coordinate and hand over.</h3></div><span className="adaptive-account-state">{openCount} OPEN CASES</span></div>
 <p>Manage a fictional SOC queue across triage, investigation, escalation and monitoring. Update local case state and prepare a handover; no ticketing system or production workflow is connected.</p>
 <div className="advanced-soc-summary"><div><strong>{socCases.length}</strong><span>TOTAL CASES</span></div><div><strong>{openCount}</strong><span>OPEN</span></div><div><strong>{socCases.length-openCount}</strong><span>CLOSED IN SIMULATION</span></div></div>
 <div className="advanced-soc-toolbar"><label>QUEUE VIEW<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">All cases</option><option value="open">Open only</option><option value="closed">Closed only</option></select></label></div>
 <div className="advanced-soc-queue">{visible.map(c=><article key={c.id}><div className="advanced-soc-case-title"><span>{c.id} · {c.source}</span><strong>{c.title}</strong><p>{c.summary}</p></div><div className="advanced-soc-fields"><label>PRIORITY<select value={priorities[c.id]??c.initialPriority} onChange={e=>setPriorities(old=>({...old,[c.id]:e.target.value as SocPriority}))}>{socPriorities.map(p=><option key={p} value={p}>{p}</option>)}</select></label><label>STATUS<select value={statuses[c.id]??"new"} onChange={e=>setStatuses(old=>({...old,[c.id]:e.target.value as SocCaseStatus}))}>{socStatuses.map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label><label>OWNER<select value={owners[c.id]??c.owner} onChange={e=>setOwners(old=>({...old,[c.id]:e.target.value}))}>{["Identity Operations","Cloud Security","Data Security","Application Security","SOC Shift Lead"].map(o=><option key={o} value={o}>{o}</option>)}</select></label></div><div className="advanced-soc-next"><b>CONFIDENCE: {c.confidence.toUpperCase()}</b><p>NEXT STEP: {c.nextStep}</p></div></article>)}</div>
 <label className="advanced-soc-note">SHIFT NOTE · OPTIONAL<textarea rows={2} maxLength={240} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add a non-sensitive reminder for the next analyst."/></label>
 <div className="advanced-soc-handover"><div><strong>SHIFT HANDOVER</strong><span>Generated from the synthetic queue. Your optional note is not included.</span></div><button type="button" onClick={()=>void copy()}><ClipboardCopy size={12}/> COPY HANDOVER</button></div>
 {message&&<p className="advanced-soc-message" role="status">{message}</p>}
 <details className="advanced-soc-preview"><summary>PREVIEW HANDOVER</summary><pre>{handover}</pre></details>
 <small>All cases are fabricated. Queue changes and notes remain in this page session and are not saved, transmitted or connected to real incident records. A simulated closed status is not a real-world incident closure.</small>
 </section>;
}
