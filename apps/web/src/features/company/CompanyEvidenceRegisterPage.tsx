import {useCallback,useEffect,useMemo,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,ArrowRight,CheckCircle2,FileCheck,Plus,RefreshCw,ShieldAlert,ShieldCheck} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";
type Workspace={id:string;name:string;role:string;member_count:number};
type Risk={id:string;title:string;};
type Evidence={id:string;workspace_id:string;risk_id:string|null;risk_title:string|null;title:string;evidence_type:string;evidence_reference:string;notes:string;status:"pending"|"reviewed"|"expired";review_due:string|null;owner_id:string|null;owner_name:string;collected_at:string;reviewed_at:string|null;created_at:string;updated_at:string;};
type Message={kind:"success"|"error";text:string};
const canWrite=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const canRead=(role:string)=>canWrite(role)||role==="auditor";
const statusLabel={pending:"PENDING",reviewed:"REVIEWED",expired:"EXPIRED"};
export default function CompanyEvidenceRegisterPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [evidence,setEvidence]=useState<Evidence[]>([]);
 const [risks,setRisks]=useState<Risk[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const [title,setTitle]=useState("");
 const [evidenceType,setEvidenceType]=useState("policy");
 const [reference,setReference]=useState("");
 const [notes,setNotes]=useState("");
 const [riskId,setRiskId]=useState("");
 const [reviewDue,setReviewDue]=useState("");
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(current=>rows.some(w=>w.id===current)?current:rows[0]?.id||"");},[user]);
 const loadEvidence=useCallback(async()=>{if(!supabase||!workspace)return;if(!canRead(workspace.role)){setEvidence([]);setMessage({kind:"error",text:"Your workspace role cannot view the evidence register."});return;}const {data,error}=await supabase.rpc("get_company_workspace_evidence",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setEvidence((data||[]) as Evidence[]);},[workspace]);
 const loadRisks=useCallback(async()=>{if(!supabase||!workspace||!canWrite(workspace.role))return;const {data,error}=await supabase.rpc("get_company_workspace_risks",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setRisks((data||[]) as Risk[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{setRiskId("");},[workspace?.id]);
 useEffect(()=>{void loadEvidence();void loadRisks();},[loadEvidence,loadRisks]);
 const summary=useMemo(()=>({total:evidence.length,pending:evidence.filter(e=>e.status==="pending").length,reviewed:evidence.filter(e=>e.status==="reviewed").length,expired:evidence.filter(e=>e.status==="expired").length}),[evidence]);
 async function createEvidence(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase||!workspace||!user)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("create_company_workspace_evidence",{p_workspace_id:workspace.id,p_title:title.trim(),p_evidence_type:evidenceType,p_evidence_reference:reference.trim(),p_notes:notes.trim(),p_review_due:reviewDue||null,p_risk_id:riskId||null,p_owner_id:user.id});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setTitle("");setReference("");setNotes("");setRiskId("");setReviewDue("");setMessage({kind:"success",text:"Evidence record created and written to the workspace audit log."});await loadEvidence();}
 async function updateEvidence(item:Evidence,status:Evidence["status"]){if(!supabase||!workspace)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("update_company_workspace_evidence",{p_workspace_id:workspace.id,p_evidence_id:item.id,p_status:status,p_notes:item.notes,p_review_due:item.review_due});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:"Evidence review status updated and audited."});await loadEvidence();}
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage evidence.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1><p>Configure Supabase to use the evidence register.</p></section>;
 return <section className="section-page company-evidence-page">
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / ENTERPRISE SOLUTIONS / PHASE 80</div>
 <h1>Control evidence register</h1><p className="section-description">Keep policies, procedures, configurations, logs and assessment references organised against workspace risks, owners and review dates.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-evidence-empty"><ShieldCheck size={22}/><h2>No company workspace yet</h2><p>Create a private company workspace or accept an invitation before recording evidence.</p><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:!canRead(workspace?.role||"")?<div className="company-evidence-empty"><ShieldAlert size={22}/><h2>Evidence access restricted</h2><p>Your workspace role cannot view the evidence register. Contact a workspace owner or security lead.</p></div>:<>
 <div className="company-evidence-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button type="button" className="secondary-button" onClick={()=>void loadEvidence()}><RefreshCw size={13}/> REFRESH</button></div>
 <div className="company-evidence-metrics"><div><FileCheck/><strong>{summary.total}</strong><small>EVIDENCE ITEMS</small></div><div><ShieldAlert/><strong>{summary.pending}</strong><small>PENDING REVIEW</small></div><div><CheckCircle2/><strong>{summary.reviewed}</strong><small>REVIEWED</small></div><div><ShieldAlert/><strong>{summary.expired}</strong><small>EXPIRED</small></div></div>
 <div className="company-evidence-layout">
 <section className="company-evidence-list"><header><div><span className="eyebrow">TENANT-SCOPED EVIDENCE</span><h2>Workspace evidence</h2></div><span>{summary.total} ITEMS</span></header>
 {evidence.length===0?<p className="company-evidence-empty-text">No evidence records have been added to this workspace yet.</p>:evidence.map(item=><article key={item.id}><header><span className={"company-evidence-status company-evidence-"+item.status}>{statusLabel[item.status]}</span><small>{item.evidence_type.toUpperCase().replace("-"," ")} · {item.owner_name}</small></header><h3>{item.title}</h3>{item.risk_title&&<p className="company-evidence-linked-risk">LINKED RISK: {item.risk_title}</p>}<p>{item.notes||"No review notes recorded."}</p>{item.evidence_reference&&<div className="company-evidence-reference"><small>REFERENCE</small><code>{item.evidence_reference}</code></div>}<div className="company-evidence-meta"><span>COLLECTED {new Date(item.collected_at).toLocaleDateString()}</span><span>{item.review_due?"REVIEW DUE "+item.review_due:"NO REVIEW DATE"}</span></div>{canWrite(workspace?.role||"")&&<div className="company-evidence-actions"><label>STATUS<select aria-label={"Evidence status for "+item.title} value={item.status} disabled={busy} onChange={e=>void updateEvidence(item,e.target.value as Evidence["status"])}><option value="pending">Pending</option><option value="reviewed">Reviewed</option><option value="expired">Expired</option></select></label>{item.reviewed_at&&<small>Last reviewed {new Date(item.reviewed_at).toLocaleString()}</small>}</div>}</article>)}
 </section>
 {canWrite(workspace?.role||"")?<section className="company-evidence-create"><span className="eyebrow">NEW EVIDENCE / GOVERNED ENTRY</span><h2>Record evidence</h2><form onSubmit={createEvidence}><label>Evidence title<input required minLength={3} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Quarterly privileged access review"/></label><label>Evidence type<select value={evidenceType} onChange={e=>setEvidenceType(e.target.value)}><option value="policy">Policy</option><option value="procedure">Procedure</option><option value="configuration">Configuration</option><option value="log">Log</option><option value="assessment">Assessment</option><option value="test-result">Test result</option><option value="other">Other</option></select></label><label>Link to risk (optional)<select value={riskId} onChange={e=>setRiskId(e.target.value)}><option value="">No linked risk</option>{risks.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label><label>Evidence reference<input maxLength={500} value={reference} onChange={e=>setReference(e.target.value)} placeholder="Document ID, ticket, URL or system reference"/></label><label>Review notes<textarea maxLength={2000} rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Describe what the evidence demonstrates and any limitations."/></label><label>Next review date<input type="date" value={reviewDue} onChange={e=>setReviewDue(e.target.value)}/></label><button className="primary-button" disabled={busy||title.trim().length<3}><Plus size={14}/> ADD EVIDENCE RECORD</button></form><div className="company-evidence-permissions"><ShieldCheck size={15}/><span>Write access: owner, admin, security lead and analyst. Auditors have read-only access. Evidence references are metadata only; files are not uploaded.</span></div></section>:<section className="company-evidence-create"><span className="eyebrow">READ-ONLY ACCESS</span><h2>Evidence review</h2><p>Your auditor role can inspect evidence records and review dates but cannot create or update records.</p></section>}
 </div></>}
 <div className="company-evidence-footer"><ShieldCheck size={15}/><span>Tenant-scoped RPC access · RLS · Same-workspace risk links · Audit history</span><div className="company-risk-footer-links"><Link to="/company/incidents">INCIDENT MANAGEMENT <ArrowRight size={13}/></Link><Link to="/company/risks">RISK REGISTER <ArrowRight size={13}/></Link></div></div>
 </section>;
}
