import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, ClipboardList, Copy, Plus, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";
type Workspace={id:string;name:string;slug:string;industry:string;role:string;member_count:number;created_at:string;};
type WorkspaceMember={user_id:string;username:string;display_name:string;role:string;joined_at:string;};
type AuditEntry={id:number;actor:string;action:string;target_type:string;target_id:string|null;metadata:Record<string,string>;created_at:string;};
type Message={kind:"success"|"error"|"info";text:string;};
export default function CompanyWorkspacePage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [selected,setSelected]=useState("");
 const [audit,setAudit]=useState<AuditEntry[]>([]);
 const [members,setMembers]=useState<WorkspaceMember[]>([]);
 const [newOwnerId,setNewOwnerId]=useState("");
 const [name,setName]=useState("");
 const [industry,setIndustry]=useState("Technology");
 const [inviteEmail,setInviteEmail]=useState("");
 const [inviteRole,setInviteRole]=useState("member");
 const [inviteCode,setInviteCode]=useState("");
 const [acceptCode,setAcceptCode]=useState("");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const [tab,setTab]=useState<"overview"|"members"|"audit">("overview");
 const workspace=workspaces.find(w=>w.id===selected)||workspaces[0];
 const notify=(kind:Message["kind"],text:string)=>setMessage({kind,text});
 const load=useCallback(async()=>{
  if(!supabase||!user)return;
  const {data,error}=await supabase.rpc("get_my_company_workspaces");
  if(error){notify("error",error.message);return;}
  const rows=(data||[]) as Workspace[];
  setWorkspaces(rows);
  setSelected(current=>rows.some(x=>x.id===current)?current:rows[0]?.id||"");
 },[user]);
 const loadAudit=useCallback(async()=>{
  if(!supabase||!workspace)return;
  if(!["owner","admin","security_lead","auditor"].includes(workspace.role)){setAudit([]);return;}
  const {data,error}=await supabase.rpc("get_company_workspace_audit",{p_workspace_id:workspace.id,p_limit:50});
  if(error){notify("error",error.message);return;}
  setAudit((data||[]) as AuditEntry[]);
 },[workspace]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{void loadAudit();},[loadAudit]);
 const loadMembers=useCallback(async()=>{
  if(!supabase||!workspace)return;
  if(!["owner","admin","security_lead","auditor"].includes(workspace.role)){setMembers([]);return;}
  const {data,error}=await supabase.rpc("get_company_workspace_members",{p_workspace_id:workspace.id});
  if(error){notify("error",error.message);return;}
  const rows=(data||[]) as WorkspaceMember[];setMembers(rows);
  setNewOwnerId(current=>rows.some(x=>x.user_id===current&&x.role!=="owner")?current:rows.find(x=>x.role!=="owner")?.user_id||"");
 },[workspace]);
 useEffect(()=>{void loadMembers();},[loadMembers]);
 async function transferOwnership(){
  if(!supabase||!workspace||!newOwnerId)return;
  const chosen=members.find(m=>m.user_id===newOwnerId);
  if(!chosen||!window.confirm("Transfer workspace ownership to "+chosen.display_name+"? You will become an administrator."))return;
  setBusy(true);const {error}=await supabase.rpc("transfer_company_workspace_ownership",{p_workspace_id:workspace.id,p_new_owner_id:newOwnerId});setBusy(false);
  if(error){notify("error",error.message);return;}
  notify("success","Workspace ownership transferred. Your role is now administrator.");await load();await loadMembers();await loadAudit();
 }
 async function createWorkspace(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!supabase)return;
  setBusy(true);setMessage(null);
  const slug=name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);
  const {data,error}=await supabase.rpc("create_company_workspace",{p_name:name.trim(),p_slug:slug,p_industry:industry});
  setBusy(false);
  if(error){notify("error",error.message);return;}
  notify("success","Company workspace created. You are its owner.");
  setName("");await load();if(data?.id)setSelected(data.id);
 }
 async function createInvite(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!supabase||!workspace)return;
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.rpc("create_company_invitation",{p_workspace_id:workspace.id,p_email:inviteEmail.trim(),p_role:inviteRole});
  setBusy(false);
  if(error){notify("error",error.message);return;}
  setInviteCode(data.invite_code);setInviteEmail("");
  notify("success","Invitation created. Share the one-time code securely with the intended recipient.");
  await loadAudit();
 }
 async function acceptInvite(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!supabase)return;
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.rpc("accept_company_invitation",{p_invite_code:acceptCode.trim()});
  setBusy(false);
  if(error){notify("error",error.message);return;}
  setAcceptCode("");notify("success","You joined "+data.workspace_name+".");await load();
 }
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page company-page"><Link className="back-link" to="/"><ArrowLeft size={14}/> BACK TO OVERVIEW</Link><div className="eyebrow">CYBERBREACH / COMPANY CONTROL PLANE</div><h1>Build your security organization.</h1><p className="section-description">Sign in to create a company workspace, invite your team and manage access.</p><Link className="primary-button" to="/account">SIGN IN OR CREATE AN ACCOUNT</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1><p>Configure Supabase to use organization workspaces.</p></section>;
 return <section className="section-page company-page">
  <Link className="back-link" to="/"><ArrowLeft size={14}/> BACK TO OVERVIEW</Link>
  <div className="eyebrow">CYBERBREACH / COMPANY CONTROL PLANE / PHASE 60</div>
  <h1>Run your security organization.</h1>
  <p className="section-description">Create a private workspace for a company, build your team, assign security roles and review an auditable record of administrative activity.</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Organization data is private. Membership, invitations and audit history are accessed through authenticated database functions; browser clients have no direct table access.</span></div>
  <div className="company-risk-entry"><div><span className="eyebrow">ENTERPRISE RISK GOVERNANCE</span><strong>Manage your organization’s risk register</strong><small>Record risks, assign treatment and keep workspace audit history.</small></div><div className="company-risk-entry-actions"><Link className="primary-button" to="/company/risks">OPEN RISK REGISTER <ArrowRight size={14}/></Link><Link className="secondary-button" to="/company/evidence">EVIDENCE REGISTER <ArrowRight size={14}/></Link><Link className="secondary-button" to="/company/incidents">INCIDENT MANAGEMENT <ArrowRight size={14}/></Link></div></div>
  {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
  <div className="company-stats"><div><strong>{workspaces.length}</strong><span>YOUR WORKSPACES</span></div><div><strong>{workspace?.member_count||0}</strong><span>WORKSPACE MEMBERS</span></div><div><strong>{workspace?.role?.toUpperCase()||"—"}</strong><span>YOUR ROLE</span></div></div>
  <div className="company-tabs"><button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}>OVERVIEW</button><button className={tab==="members"?"active":""} onClick={()=>setTab("members")}>TEAM & ACCESS</button><button className={tab==="audit"?"active":""} disabled={!["owner","admin","security_lead","auditor"].includes(workspace?.role||"")} onClick={()=>setTab("audit")}>AUDIT LOG</button></div>
  {tab==="overview"&&<div className="company-grid">
   <article className="company-panel"><span className="eyebrow">01 / ORGANIZATION</span><h2>Your workspaces</h2>{workspaces.length>0?<><select aria-label="Select workspace" value={workspace?.id||""} onChange={e=>setSelected(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select>{workspace&&<div className="company-workspace-card"><Building2 size={22}/><div><strong>{workspace.name}</strong><span>{workspace.slug}.cyberbreach · {workspace.industry}</span><small>Created {new Date(workspace.created_at).toLocaleDateString()}</small></div></div>}</>:<p className="company-empty">You haven't joined a company workspace yet. Create one or accept an invitation.</p>}
   <form onSubmit={createWorkspace} className="company-form"><h3><Plus size={15}/> Create a workspace</h3><label>Organization name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Northstar Security"/></label><label>Industry<select value={industry} onChange={e=>setIndustry(e.target.value)}><option>Technology</option><option>Financial Services</option><option>Healthcare</option><option>Education</option><option>Government</option><option>Professional Services</option><option>Other</option></select></label><button className="primary-button" disabled={busy||!name.trim()}>CREATE COMPANY WORKSPACE</button></form></article>
   <article className="company-panel"><span className="eyebrow">02 / INVITATION</span><h2>Join an organization</h2><p>Use a one-time invitation code from your workspace administrator. The account email must match the invitation.</p><form onSubmit={acceptInvite} className="company-form"><label>Invitation code<input required value={acceptCode} onChange={e=>setAcceptCode(e.target.value)} placeholder="Paste your 48-character code"/></label><button className="primary-button" disabled={busy||acceptCode.trim().length!==48}>ACCEPT INVITATION</button></form></article>
  </div>}
  {tab==="members"&&<div className="company-panel"><span className="eyebrow">03 / TEAM & ACCESS</span><h2>Invite a colleague</h2><p>Owners and administrators can issue email-bound, single-use invitation codes. The platform stores only a SHA-256 digest of each code.</p>{workspace&&<form onSubmit={createInvite} className="company-form"><label>Work email<input type="email" required maxLength={320} value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="colleague@company.com"/></label><label>Workspace role<select value={inviteRole} onChange={e=>setInviteRole(e.target.value)}><option value="member">Member</option><option value="analyst">Security analyst</option><option value="auditor">Auditor</option><option value="security_lead">Security lead</option>{workspace.role==="owner"&&<option value="admin">Administrator</option>}</select></label><button className="primary-button" disabled={busy||!["owner","admin"].includes(workspace.role)}>GENERATE INVITATION</button></form>}{inviteCode&&<div className="company-invite-code"><strong>One-time invitation code</strong><code>{inviteCode}</code><button type="button" onClick={()=>void navigator.clipboard?.writeText(inviteCode)}><Copy size={14}/> COPY CODE</button><small>Share privately. It expires in seven days and can be used once by the invited email address.</small></div>}<div className="company-member-list"><h3><Users size={15}/> Workspace members</h3>{!["owner","admin","security_lead","auditor"].includes(workspace?.role||"")?<p className="company-empty">Member directory is restricted to workspace governance roles.</p>:members.map(m=><div key={m.user_id}><strong>{m.display_name}</strong><span>@{m.username}</span><span className="company-role-tag">{m.role.replace("_"," ").toUpperCase()}</span></div>)}</div>{workspace?.role==="owner"&&members.filter(m=>m.role!=="owner").length>0&&<div className="company-transfer"><label>Transfer ownership to<select value={newOwnerId} onChange={e=>setNewOwnerId(e.target.value)}>{members.filter(m=>m.role!=="owner").map(m=><option key={m.user_id} value={m.user_id}>{m.display_name} · {m.role}</option>)}</select></label><button type="button" className="secondary-button" disabled={busy||!newOwnerId} onClick={()=>void transferOwnership()}>TRANSFER OWNERSHIP</button></div>}<div className="company-role-list"><h3><Users size={15}/> Permission model</h3>{[["Owner","Full workspace control and admin delegation."],["Admin","Manage members and invitations; no owner transfer."],["Security lead","Review audit history and coordinate security operations."],["Analyst","Operate approved security workflows."],["Auditor","Read workspace audit history."],["Member","Standard workspace participation."]].map(([r,d])=><div key={r}><strong>{r}</strong><span>{d}</span></div>)}</div></div>}
  {tab==="audit"&&<div className="company-panel"><span className="eyebrow">04 / GOVERNANCE</span><h2>Administrative audit trail</h2><p>Append-only workspace events, visible to owners, admins, security leads and auditors.</p>{!["owner","admin","security_lead","auditor"].includes(workspace?.role||"")?<p className="company-empty">Audit history is restricted to workspace governance roles.</p>:audit.length===0?<p className="company-empty">No audit entries available for this workspace.</p>:<div className="company-audit-list">{audit.map(a=><article key={a.id}><div><strong>{a.action}</strong><time>{new Date(a.created_at).toLocaleString()}</time></div><span>{a.actor} · {a.target_type} {a.target_id||""}</span><small>{JSON.stringify(a.metadata)}</small></article>)}</div>}</div>}
  <div className="company-footer"><ClipboardList size={15}/><span>Enterprise foundation · Private multi-tenant workspaces · Role-based access · Auditable administration</span><div className="company-risk-footer-links"><Link to="/company/assets">ASSET INVENTORY <ArrowRight size={13}/></Link><Link to="/company/vulnerability-intelligence">VULNERABILITY INTELLIGENCE <ArrowRight size={13}/></Link><Link to="/company/attack-surface">ATTACK SURFACE <ArrowRight size={13}/></Link><Link to="/company/soc-analytics">SOC ANALYTICS <ArrowRight size={13}/></Link><Link to="/company/threat-hunting">THREAT HUNTING <ArrowRight size={13}/></Link><Link to="/company/compliance">COMPLIANCE CONTROLS <ArrowRight size={13}/></Link><Link to="/company/security-exceptions">SECURITY EXCEPTIONS <ArrowRight size={13}/></Link><Link to="/company/security-posture">SECURITY POSTURE <ArrowRight size={13}/></Link><Link to="/company/operations-center">UNIFIED OPERATIONS CENTER <ArrowRight size={13}/></Link><Link to="/company/risks">RISK REGISTER <ArrowRight size={13}/></Link><Link to="/company/evidence">EVIDENCE <ArrowRight size={13}/></Link><Link to="/company/incidents">INCIDENTS <ArrowRight size={13}/></Link><Link to="/company/alerts">SOC ALERT QUEUE <ArrowRight size={13}/></Link><Link to="/company/event-sources">EVENT SOURCES <ArrowRight size={13}/></Link><Link to="/company/siem-integrations">SIEM INTEGRATIONS <ArrowRight size={13}/></Link><Link to="/company/edr-integrations">EDR INTEGRATIONS <ArrowRight size={13}/></Link><Link to="/company/detection-rules">DETECTION RULES <ArrowRight size={13}/></Link><Link to="/company/correlation-rules">CORRELATION RULES <ArrowRight size={13}/></Link><Link to="/company/threat-intelligence">THREAT INTELLIGENCE <ArrowRight size={13}/></Link><Link to="/company/response-playbooks">RESPONSE PLAYBOOKS <ArrowRight size={13}/></Link></div><button type="button" onClick={()=>{void load();void loadMembers();void loadAudit();}}><RefreshCw size={13}/> REFRESH</button></div>
 </section>;
}
