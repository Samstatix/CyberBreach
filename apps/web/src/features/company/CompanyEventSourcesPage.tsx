import {useCallback,useEffect,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,Copy,KeyRound,Plus,RefreshCw,ShieldCheck,Trash2} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";
type Workspace={id:string;name:string;role:string};
type EventSource={id:string;name:string;source_type:string;key_prefix:string;enabled:boolean;last_received_at:string|null;created_at:string;revoked_at:string|null};
type Message={kind:"success"|"error";text:string};
const canManage=(role:string)=>["owner","admin","security_lead"].includes(role);
const label=(value:string)=>value.replaceAll("-"," ").toUpperCase();
export default function CompanyEventSourcesPage(){
 const {user,loading}=useAuth();const [workspaces,setWorkspaces]=useState<Workspace[]>([]);const [workspaceId,setWorkspaceId]=useState("");
 const [sources,setSources]=useState<EventSource[]>([]);const [name,setName]=useState("");const [sourceType,setSourceType]=useState("siem");
 const [issuedKey,setIssuedKey]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState<Message|null>(null);
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const endpoint=(import.meta.env.VITE_SUPABASE_URL||"").replace(/\/$/,"")+"/functions/v1/secure-event-ingest";
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(cur=>rows.some(w=>w.id===cur)?cur:rows[0]?.id||"");},[user]);
 const loadSources=useCallback(async()=>{if(!supabase||!workspace)return;const {data,error}=await supabase.rpc("get_company_workspace_event_sources",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setSources((data||[]) as EventSource[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);useEffect(()=>{void loadSources();},[loadSources]);
 async function createSource(e:FormEvent){e.preventDefault();if(!supabase||!workspace)return;setBusy(true);setMessage(null);setIssuedKey("");const {data,error}=await supabase.rpc("create_company_workspace_event_source",{p_workspace_id:workspace.id,p_name:name.trim(),p_source_type:sourceType});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setName("");setIssuedKey(data?.api_key||"");setMessage({kind:"success",text:"Event source created. Copy its API key now; it cannot be displayed again."});await loadSources();}
 async function revokeSource(id:string){if(!supabase||!workspace)return;setBusy(true);const {error}=await supabase.rpc("revoke_company_workspace_event_source",{p_workspace_id:workspace.id,p_source_id:id});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:"Event source revoked."});await loadSources();}
 async function copy(value:string){try{await navigator.clipboard.writeText(value);setMessage({kind:"success",text:"Copied to clipboard."});}catch{setMessage({kind:"error",text:"Clipboard access unavailable. Select and copy the value manually."});}}
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage event sources.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;
 return <section className="section-page company-event-sources">
 <style>{`.company-event-sources .source-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:17px;margin:14px 0}.company-event-sources .source-form{display:grid;grid-template-columns:1.3fr 1fr auto;gap:10px;align-items:end}.company-event-sources label{display:grid;gap:6px;font-size:11px;color:var(--text-2)}.company-event-sources input,.company-event-sources select{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-event-sources .source-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--border)}.company-event-sources .source-row small{display:block;color:var(--text-2);margin-top:4px}.company-event-sources .source-key{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.company-event-sources code{overflow-wrap:anywhere}.company-event-sources pre{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--surface-2);padding:12px;border-radius:8px;font-size:11px}.company-event-sources .source-help{color:var(--text-2);font-size:12px;line-height:1.6}@media(max-width:700px){.company-event-sources .source-form{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link><div className="eyebrow">CYBERBREACH / ENTERPRISE SOLUTIONS / PHASE 85</div><h1>Secure event sources</h1><p className="section-description">Create and revoke credentials for trusted SIEM, EDR and cloud event senders. Each secret is displayed only once.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-incident-empty"><h2>No company workspace yet</h2><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
 <div className="company-incident-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button className="secondary-button" type="button" onClick={()=>void loadSources()}><RefreshCw size={13}/> REFRESH</button></div>
 {canManage(workspace?.role||"")&&<div className="source-panel"><span className="eyebrow">REGISTER SOURCE</span><h2>New integration credential</h2><form className="source-form" onSubmit={createSource}><label>Source name<input required minLength={3} maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Microsoft Sentinel"/></label><label>Source type<select value={sourceType} onChange={e=>setSourceType(e.target.value)}>{["siem","edr","cloud","email","network","other"].map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label><button className="primary-button" disabled={busy||name.trim().length<3}><Plus size={14}/> CREATE SOURCE</button></form></div>}
 {issuedKey&&<div className="source-panel"><span className="eyebrow">ONE-TIME SECRET</span><h2><KeyRound size={17}/> Copy your API key now</h2><p className="source-help">This credential will not be shown again. Store it in the upstream system's secret manager. If it is lost, revoke this source and create a replacement.</p><div className="source-key"><code>{issuedKey}</code><button className="secondary-button" type="button" onClick={()=>void copy(issuedKey)}><Copy size={14}/> COPY KEY</button></div></div>}
 <div className="source-panel"><span className="eyebrow">INGESTION ENDPOINT</span><h2>Webhook configuration</h2><p className="source-help">Send a signed POST request. The signature is HMAC-SHA256 over the exact request body prefixed by the Unix timestamp and a period.</p><div className="source-key"><code>{endpoint}</code><button className="secondary-button" type="button" onClick={()=>void copy(endpoint)}><Copy size={14}/> COPY URL</button></div><pre>{`X-CyberBreach-Key: <your-api-key>
X-CyberBreach-Timestamp: <unix-seconds>
X-CyberBreach-Signature: sha256=<hex-hmac>

Signature input:
<unix-seconds>.<exact-raw-json-body>`}</pre><p className="source-help">Maximum body: 32 KB · Payload: 12 KB · 120 events per source per minute · Timestamp tolerance: 5 minutes.</p></div>
 <div className="source-panel"><span className="eyebrow">REGISTERED SENDERS</span><h2>Integration sources</h2>{sources.length===0?<p className="source-help">No event sources registered yet.</p>:sources.map(s=><div className="source-row" key={s.id}><div><strong>{s.name}</strong><small>{label(s.source_type)} · {s.key_prefix}… · {s.last_received_at?"Last event "+new Date(s.last_received_at).toLocaleString():"No events received"} · {s.enabled?"Active":"Revoked"}</small></div><div>{s.enabled&&canManage(workspace?.role||"")&&<button className="secondary-button" type="button" disabled={busy} onClick={()=>void revokeSource(s.id)}><Trash2 size={13}/> REVOKE</button>}</div></div>)}</div>
 </>}
 <div className="soc-footer"><ShieldCheck size={15}/><span>Digest-only API credentials · HMAC verification · Replay protection · Idempotent intake</span><Link to="/company/alerts">SOC ALERT QUEUE</Link><Link to="/company">COMPANY WORKSPACE</Link></div>
 </section>;
}
