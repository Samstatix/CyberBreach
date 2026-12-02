import {useCallback,useEffect,useMemo,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,ArrowRight,CheckCircle2,Plus,RefreshCw,ShieldAlert,ShieldCheck,Target} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";
import {calculateRiskScore,classifyRisk} from "../labs/grcRiskLogic";
type Workspace={id:string;name:string;role:string;member_count:number};
type Risk={id:string;workspace_id:string;title:string;description:string;area:string;likelihood:number;impact:number;control_strength:number;treatment:string;status:"open"|"in-progress"|"treated";owner_id:string|null;owner_name:string;created_at:string;updated_at:string};
type Message={kind:"success"|"error";text:string};
const canWrite=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const canRead=(role:string)=>canWrite(role)||role==="auditor";
const levelName={critical:"CRITICAL",high:"HIGH",medium:"MEDIUM",low:"LOW"};
export default function CompanyRiskRegisterPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [risks,setRisks]=useState<Risk[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const [title,setTitle]=useState("");
 const [area,setArea]=useState("Identity");
 const [description,setDescription]=useState("");
 const [likelihood,setLikelihood]=useState(3);
 const [impact,setImpact]=useState(3);
 const [controlStrength,setControlStrength]=useState(1);
 const [treatment,setTreatment]=useState("");
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(current=>rows.some(w=>w.id===current)?current:rows[0]?.id||"");},[user]);
 const loadRisks=useCallback(async()=>{if(!supabase||!workspace)return;if(!canRead(workspace.role)){setRisks([]);setMessage({kind:"error",text:"Your workspace role does not have permission to view the risk register."});return;}const {data,error}=await supabase.rpc("get_company_workspace_risks",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setRisks((data||[]) as Risk[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{void loadRisks();},[loadRisks]);
 const summary=useMemo(()=>{const scored=risks.map(r=>({r,level:classifyRisk(calculateRiskScore(r.likelihood,r.impact,r.control_strength).residual)}));return {total:risks.length,critical:scored.filter(x=>x.level==="critical").length,high:scored.filter(x=>x.level==="high").length,open:risks.filter(r=>r.status==="open").length};},[risks]);
 async function createRisk(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase||!workspace||!user)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("create_company_workspace_risk",{p_workspace_id:workspace.id,p_title:title.trim(),p_description:description.trim(),p_area:area,p_likelihood:likelihood,p_impact:impact,p_control_strength:controlStrength,p_treatment:treatment.trim(),p_owner_id:user.id});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setTitle("");setDescription("");setTreatment("");setMessage({kind:"success",text:"Risk item created and recorded in the workspace audit log."});await loadRisks();}
 async function updateRisk(risk:Risk,status:Risk["status"]){if(!supabase||!workspace)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("update_company_workspace_risk",{p_workspace_id:workspace.id,p_risk_id:risk.id,p_status:status,p_treatment:risk.treatment});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:"Risk treatment status updated and audited."});await loadRisks();}
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage enterprise risks.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1><p>Configure Supabase to use the enterprise risk register.</p></section>;
 return <section className="section-page company-risk-page">
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / ENTERPRISE SOLUTIONS / PHASE 79</div>
 <h1>Company risk register</h1><p className="section-description">Record organisation-specific risks, assign ownership, track treatment and retain an auditable history inside your private workspace.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-risk-empty"><ShieldCheck size={22}/><h2>No company workspace yet</h2><p>Create a private company workspace or accept an invitation before managing risks.</p><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
 <div className="company-risk-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button type="button" className="secondary-button" onClick={()=>void loadRisks()}><RefreshCw size={13}/> REFRESH</button></div>
 <div className="company-risk-metrics"><div><ShieldAlert/><strong>{summary.critical}</strong><small>CRITICAL RESIDUAL</small></div><div><Target/><strong>{summary.high}</strong><small>HIGH RESIDUAL</small></div><div><CheckCircle2/><strong>{summary.total}</strong><small>REGISTERED RISKS</small></div><div><Plus/><strong>{summary.open}</strong><small>OPEN TREATMENTS</small></div></div>
 <div className="company-risk-layout">
 <section className="company-risk-list"><header><div><span className="eyebrow">TENANT-SCOPED REGISTER</span><h2>Workspace risks</h2></div><span>{summary.total} ITEMS</span></header>
 {risks.length===0?<p className="company-risk-empty-text">No risks have been recorded for this workspace yet.</p>:risks.map(r=>{const s=calculateRiskScore(r.likelihood,r.impact,r.control_strength);const level=classifyRisk(s.residual);return <article key={r.id}><header><span className={"company-risk-level company-risk-"+level}>{levelName[level]}</span><small>{r.area} · Owner: {r.owner_name}</small></header><h3>{r.title}</h3><p>{r.description}</p><div className="company-risk-score-row"><span>INHERENT <strong>{s.inherent}/25</strong></span><span>RESIDUAL <strong>{s.residual}/25</strong></span><span>CONTROL <strong>{r.control_strength}/5</strong></span></div><p><strong>Treatment:</strong> {r.treatment||"No treatment plan recorded."}</p><div className="company-risk-status-row"><small>STATUS: {r.status.toUpperCase()}</small>{canWrite(workspace?.role||"")&&<select aria-label={"Treatment status for "+r.title} value={r.status} disabled={busy} onChange={e=>void updateRisk(r,e.target.value as Risk["status"])}><option value="open">Open</option><option value="in-progress">In progress</option><option value="treated">Treated</option></select>}</div></article>;})}
 </section>
 {canWrite(workspace?.role||"")?<section className="company-risk-create"><span className="eyebrow">NEW RISK / GOVERNED ENTRY</span><h2>Record a risk</h2><form onSubmit={createRisk}><label>Risk title<input required minLength={3} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Privileged MFA coverage gap"/></label><label>Risk area<select value={area} onChange={e=>setArea(e.target.value)}>{["Identity","Data protection","Infrastructure","Endpoint security","Detection","Resilience","Supplier security","Vulnerability management","Incident readiness","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Description<textarea maxLength={1200} rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the risk and business impact."/></label><div className="company-risk-number-fields"><label>Likelihood (1–5)<select value={likelihood} onChange={e=>setLikelihood(Number(e.target.value))}>{[1,2,3,4,5].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label>Impact (1–5)<select value={impact} onChange={e=>setImpact(Number(e.target.value))}>{[1,2,3,4,5].map(x=><option key={x} value={x}>{x}</option>)}</select></label><label>Control strength (0–5)<select value={controlStrength} onChange={e=>setControlStrength(Number(e.target.value))}>{[0,1,2,3,4,5].map(x=><option key={x} value={x}>{x}</option>)}</select></label></div><label>Treatment plan<textarea maxLength={2000} rows={4} value={treatment} onChange={e=>setTreatment(e.target.value)} placeholder="Describe planned controls, owner actions and verification."/></label><button className="primary-button" disabled={busy||title.trim().length<3}><Plus size={14}/> CREATE RISK ITEM</button></form><div className="company-risk-permissions"><ShieldCheck size={15}/><span>Write access: owner, admin, security lead and analyst. Auditors have read-only access.</span></div></section>:<section className="company-risk-create"><span className="eyebrow">READ-ONLY ACCESS</span><h2>Risk review</h2><p>Your workspace role can review the risk register but cannot create or update risk items.</p></section>}
 </div></>}
 <div className="company-risk-footer"><ShieldCheck size={15}/><span>Tenant-scoped RPC access · Row-level security · Role checks · Administrative audit events</span><div className="company-risk-footer-links"><Link to="/company/evidence">EVIDENCE REGISTER <ArrowRight size={13}/></Link><Link to="/company/incidents">INCIDENT MANAGEMENT <ArrowRight size={13}/></Link><Link to="/company">COMPANY CONTROL PLANE <ArrowRight size={13}/></Link></div></div>
 </section>;
}
