import {useCallback,useEffect,useMemo,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,ArrowRight,CheckCircle2,ClipboardList,Plus,RefreshCw,ShieldAlert,ShieldCheck,Timer} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";
type Workspace={id:string;name:string;role:string;member_count:number};
type IncidentEvent={id:number;event_type:string;note:string;actor:string;created_at:string;metadata:Record<string,unknown>};
type IncidentEvidence={id:string;title:string;evidence_type:string;status:string};
type Incident={id:string;workspace_id:string;case_key:string;title:string;category:string;severity:"p1"|"p2"|"p3"|"p4";status:"new"|"triage"|"contained"|"eradication"|"recovery"|"closed";summary:string;impact:string;owner_id:string|null;owner_name:string;created_at:string;updated_at:string;closed_at:string|null;events:IncidentEvent[];evidence:IncidentEvidence[]};
type EvidenceOption={id:string;title:string;evidence_type:string;status:string};
type Message={kind:"success"|"error";text:string};
const canWrite=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const canRead=(role:string)=>canWrite(role)||role==="auditor";
const severityLabel={p1:"P1 / CRITICAL",p2:"P2 / HIGH",p3:"P3 / MEDIUM",p4:"P4 / LOW"};
const statusLabel={new:"NEW",triage:"TRIAGE",contained:"CONTAINED",eradication:"ERADICATION",recovery:"RECOVERY",closed:"CLOSED"};
export default function CompanyIncidentManagementPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [incidents,setIncidents]=useState<Incident[]>([]);
 const [evidenceOptions,setEvidenceOptions]=useState<EvidenceOption[]>([]);
 const [selectedId,setSelectedId]=useState("");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const [title,setTitle]=useState("");
 const [category,setCategory]=useState("unauthorised-access");
 const [severity,setSeverity]=useState<Incident["severity"]>("p3");
 const [summaryText,setSummaryText]=useState("");
 const [impactText,setImpactText]=useState("");
 const [nextStatus,setNextStatus]=useState<Incident["status"]>("triage");
 const [nextSeverity,setNextSeverity]=useState<Incident["severity"]>("p3");
 const [nextImpact,setNextImpact]=useState("");
 const [updateNote,setUpdateNote]=useState("");
 const [evidenceId,setEvidenceId]=useState("");
 const [evidenceNote,setEvidenceNote]=useState("");
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const selected=incidents.find(i=>i.id===selectedId)||incidents[0];
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(current=>rows.some(w=>w.id===current)?current:rows[0]?.id||"");},[user]);
 const loadIncidents=useCallback(async()=>{if(!supabase||!workspace)return;if(!canRead(workspace.role)){setIncidents([]);setMessage({kind:"error",text:"Your workspace role cannot view incident cases."});return;}const {data,error}=await supabase.rpc("get_company_workspace_incidents",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Incident[];setIncidents(rows);setSelectedId(current=>rows.some(i=>i.id===current)?current:rows[0]?.id||"");},[workspace]);
 const loadEvidence=useCallback(async()=>{if(!supabase||!workspace||!canWrite(workspace.role))return;const {data,error}=await supabase.rpc("get_company_workspace_evidence",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setEvidenceOptions((data||[]) as EvidenceOption[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{setEvidenceId("");void loadIncidents();void loadEvidence();},[loadIncidents,loadEvidence]);
 useEffect(()=>{if(selected){setNextStatus(selected.status);setNextSeverity(selected.severity);setNextImpact(selected.impact);}},[selected?.id]);
 const summary=useMemo(()=>({total:incidents.length,p1:incidents.filter(i=>i.severity==="p1"&&i.status!=="closed").length,open:incidents.filter(i=>i.status!=="closed").length,closed:incidents.filter(i=>i.status==="closed").length}),[incidents]);
 async function createIncident(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase||!workspace||!user)return;setBusy(true);setMessage(null);const {data,error}=await supabase.rpc("create_company_workspace_incident",{p_workspace_id:workspace.id,p_title:title.trim(),p_category:category,p_severity:severity,p_summary:summaryText.trim(),p_impact:impactText.trim(),p_owner_id:user.id});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setTitle("");setSummaryText("");setImpactText("");setMessage({kind:"success",text:"Incident case created. The opening event was added to the case timeline."});await loadIncidents();if(data?.id)setSelectedId(data.id);}
 async function updateIncident(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase||!workspace||!selected||!user)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("update_company_workspace_incident",{p_workspace_id:workspace.id,p_incident_id:selected.id,p_status:nextStatus,p_severity:nextSeverity,p_impact:nextImpact.trim(),p_owner_id:null,p_note:updateNote.trim()});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setUpdateNote("");setMessage({kind:"success",text:"Incident update recorded in the case timeline and workspace audit log."});await loadIncidents();}
 async function linkEvidence(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase||!workspace||!selected||!evidenceId)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("link_company_workspace_incident_evidence",{p_workspace_id:workspace.id,p_incident_id:selected.id,p_evidence_id:evidenceId,p_note:evidenceNote.trim()});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setEvidenceId("");setEvidenceNote("");setMessage({kind:"success",text:"Evidence linked to the incident and recorded in its timeline."});await loadIncidents();}
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage incidents.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1><p>Configure Supabase to use incident management.</p></section>;
 return <section className="section-page company-incident-page">
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / ENTERPRISE SOLUTIONS / PHASE 81</div>
 <h1>Incident management</h1><p className="section-description">Create security cases, track severity and response stages, document analyst updates and link workspace evidence.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-incident-empty"><ShieldCheck size={22}/><h2>No company workspace yet</h2><p>Create a private workspace or accept an invitation before managing incidents.</p><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:!canRead(workspace?.role||"")?<div className="company-incident-empty"><ShieldAlert size={22}/><h2>Incident access restricted</h2><p>Your workspace role cannot view incident cases. Contact a workspace owner or security lead.</p></div>:<>
 <div className="company-incident-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button type="button" className="secondary-button" onClick={()=>{void loadIncidents();void loadEvidence();}}><RefreshCw size={13}/> REFRESH</button></div>
 <div className="company-incident-metrics"><div><ShieldAlert/><strong>{summary.p1}</strong><small>OPEN P1 CASES</small></div><div><Timer/><strong>{summary.open}</strong><small>ACTIVE CASES</small></div><div><ClipboardList/><strong>{summary.total}</strong><small>TOTAL CASES</small></div><div><CheckCircle2/><strong>{summary.closed}</strong><small>CLOSED CASES</small></div></div>
 <div className="company-incident-layout">
 <section className="company-incident-list"><header><div><span className="eyebrow">TENANT-SCOPED CASE REGISTER</span><h2>Workspace incidents</h2></div><span>{summary.total} CASES</span></header>
 {incidents.length===0?<p className="company-incident-empty-text">No incidents have been recorded for this workspace.</p>:incidents.map(i=><button type="button" key={i.id} className={selected?.id===i.id?"active":""} onClick={()=>setSelectedId(i.id)}><div><strong>{i.case_key}</strong><small>{i.created_at.slice(0,10)} · {i.category.replace("-"," ")}</small></div><span><b>{i.title}</b><small>{i.owner_name} · {i.status.toUpperCase()}</small></span><i className={"company-incident-severity company-incident-"+i.severity}>{i.severity.toUpperCase()}</i></button>)}
 {canWrite(workspace?.role||"")&&<section className="company-incident-create"><span className="eyebrow">NEW CASE / INCIDENT INTAKE</span><h2>Open an incident</h2><form onSubmit={createIncident}><label>Incident title<input required minLength={3} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Suspicious privileged account activity"/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="phishing">Phishing</option><option value="malware">Malware</option><option value="data-exposure">Data exposure</option><option value="unauthorised-access">Unauthorised access</option><option value="availability">Availability</option><option value="third-party">Third party</option><option value="policy-violation">Policy violation</option><option value="other">Other</option></select></label><label>Severity<select value={severity} onChange={e=>setSeverity(e.target.value as Incident["severity"])}><option value="p1">P1 · Critical</option><option value="p2">P2 · High</option><option value="p3">P3 · Medium</option><option value="p4">P4 · Low</option></select></label><label>Summary<textarea maxLength={2000} rows={3} value={summaryText} onChange={e=>setSummaryText(e.target.value)} placeholder="What happened? Include known facts and uncertainty."/></label><label>Business impact<textarea maxLength={2000} rows={3} value={impactText} onChange={e=>setImpactText(e.target.value)} placeholder="Describe affected systems, services or people."/></label><button className="primary-button" disabled={busy||title.trim().length<3}><Plus size={14}/> OPEN INCIDENT CASE</button></form></section>}
 </section>
 <section className="company-incident-detail">{!selected?<div className="company-incident-empty"><ClipboardList size={22}/><h2>Select an incident</h2><p>Choose a case from the register or open a new incident.</p></div>:<>
 <header><div><span className="eyebrow">{selected.case_key} / INCIDENT DETAIL</span><h2>{selected.title}</h2></div><span className={"company-incident-severity company-incident-"+selected.severity}>{selected.severity.toUpperCase()}</span></header>
 <div className="company-incident-detail-meta"><span>{selected.category.replace("-"," ").toUpperCase()}</span><span>OWNER: {selected.owner_name}</span><span>STATUS: {selected.status.toUpperCase()}</span></div>
 <p>{selected.summary||"No incident summary recorded."}</p><div className="company-incident-impact"><small>BUSINESS IMPACT</small><p>{selected.impact||"No business impact recorded."}</p></div>
 <div className="company-incident-subhead"><h3>Response timeline</h3><span>{selected.events.length} EVENTS</span></div>
 <div className="company-incident-timeline">{selected.events.map(e=><article key={e.id}><span className="company-incident-dot"/><div><header><strong>{e.event_type.replaceAll("."," ").replaceAll("_"," ").toUpperCase()}</strong><small>{new Date(e.created_at).toLocaleString()}</small></header><p>{e.note}</p><small>{e.actor}</small></div></article>)}</div>
 <div className="company-incident-subhead"><h3>Linked evidence</h3><span>{selected.evidence.length} ITEMS</span></div>
 {selected.evidence.length===0?<p className="company-incident-empty-text">No evidence linked yet.</p>:<div className="company-incident-evidence">{selected.evidence.map(e=><article key={e.id}><strong>{e.title}</strong><small>{e.evidence_type.toUpperCase()} · {e.status.toUpperCase()}</small></article>)}</div>}
 {canWrite(workspace?.role||"")&&<><form className="company-incident-update" onSubmit={updateIncident}><span className="eyebrow">CASE UPDATE / RESPONSE PROGRESSION</span><label>Status<select value={nextStatus} onChange={e=>setNextStatus(e.target.value as Incident["status"])}>{Object.entries(statusLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Severity<select value={nextSeverity} onChange={e=>setNextSeverity(e.target.value as Incident["severity"])}>{Object.entries(severityLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Business impact<textarea rows={2} maxLength={2000} value={nextImpact} onChange={e=>setNextImpact(e.target.value)}/></label><label>Analyst update (required)<textarea rows={3} minLength={3} maxLength={2000} required value={updateNote} onChange={e=>setUpdateNote(e.target.value)} placeholder="Record the action taken, evidence reviewed or decision made."/></label><button className="primary-button" disabled={busy||updateNote.trim().length<3}>SAVE CASE UPDATE <ArrowRight size={14}/></button></form>
 <form className="company-incident-link-evidence" onSubmit={linkEvidence}><span className="eyebrow">EVIDENCE LINK / WORKSPACE REGISTER</span><label>Evidence item<select required value={evidenceId} onChange={e=>setEvidenceId(e.target.value)}><option value="">Choose evidence</option>{evidenceOptions.map(e=><option key={e.id} value={e.id}>{e.title} · {e.status}</option>)}</select></label><label>Link note<input maxLength={1000} value={evidenceNote} onChange={e=>setEvidenceNote(e.target.value)} placeholder="Why is this evidence relevant?"/></label><button className="secondary-button" disabled={busy||!evidenceId}><Plus size={13}/> LINK EVIDENCE</button></form></>}
 </>}</section>
 </div></>}
 <div className="company-incident-footer"><ShieldCheck size={15}/><span>Tenant-scoped incident cases · Append-only timeline · Same-workspace evidence links · Role-checked RPCs</span><div><Link to="/company/evidence">EVIDENCE REGISTER <ArrowRight size={13}/></Link><Link to="/company/alerts">SOC ALERT QUEUE <ArrowRight size={13}/></Link><Link to="/company">COMPANY CONTROL PLANE <ArrowRight size={13}/></Link></div></div>
 </section>;
}
