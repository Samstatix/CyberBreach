import {useCallback,useEffect,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,RefreshCw,UploadCloud,ShieldCheck,Database,AlertTriangle} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Workspace={id:string;name:string;role:string};
type Source={id:string;source_name:string;source_type:string;source_reference:string;trust_score:number;tlp_label:string;enabled:boolean;run_count:number;last_ingested_at:string|null};
type Run={id:string;source_id:string;source_name:string;status:string;records_received:number;records_created_or_updated:number;records_rejected:number;error_summary:string;started_at:string;finished_at:string|null};
type Observation={id:string;source_id:string;source_name:string;indicator_type:string;value:string;source_reference:string;confidence:number;risk_score:number;tags:string[];status:"pending"|"approved"|"rejected"|"expired";first_seen_at:string;last_seen_at:string;review_note:string;promoted_indicator_id:string|null;expires_at:string|null};
type Message={kind:"success"|"error";text:string};
const canManage=(role:string)=>["owner","admin","security_lead"].includes(role);
const sample=`[
  {
    "indicator_type": "domain",
    "value": "suspicious-example.test",
    "confidence": 80,
    "risk_score": 85,
    "tags": ["phishing", "training-example"],
    "source_reference": "https://example.org/report/123"
  },
  {
    "indicator_type": "sha256",
    "value": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "confidence": 75,
    "risk_score": 90,
    "tags": ["malware"]
  }
]`;
export default function CompanyThreatFeedPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [sources,setSources]=useState<Source[]>([]);
 const [runs,setRuns]=useState<Run[]>([]);
 const [observations,setObservations]=useState<Observation[]>([]);
 const [sourceName,setSourceName]=useState("");
 const [sourceType,setSourceType]=useState("manual-json");
 const [sourceReference,setSourceReference]=useState("");
 const [trustScore,setTrustScore]=useState(70);
 const [tlp,setTlp]=useState("clear");
 const [selectedSource,setSelectedSource]=useState("");
 const [payload,setPayload]=useState(sample);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];

 const loadWorkspaces=useCallback(async()=>{
  if(!supabase||!user)return;
  const {data,error}=await supabase.rpc("get_my_company_workspaces");
  if(error){setMessage({kind:"error",text:error.message});return;}
  const rows=(data||[]) as Workspace[];
  setWorkspaces(rows);
  setWorkspaceId(v=>rows.some(w=>w.id===v)?v:rows[0]?.id||"");
 },[user]);

 const load=useCallback(async()=>{
  if(!supabase||!workspace)return;
  setBusy(true);
  const [s,r,q]=await Promise.all([
   supabase.rpc("get_company_workspace_threat_sources",{p_workspace_id:workspace.id}),
   supabase.rpc("get_company_workspace_threat_feed_batch_history",{p_workspace_id:workspace.id,p_limit:40}),
   supabase.rpc("get_company_workspace_threat_feed_review_queue",{p_workspace_id:workspace.id,p_limit:150})
  ]);
  setBusy(false);
  if(s.error||r.error||q.error){setMessage({kind:"error",text:s.error?.message||r.error?.message||q.error?.message||"Unable to load feed records."});return;}
  const sourceRows=(s.data||[]) as Source[];
  setSources(sourceRows);setRuns((r.data||[]) as Run[]);setObservations((q.data||[]) as Observation[]);
  setSelectedSource(v=>sourceRows.some(x=>x.id===v&&x.enabled)?v:sourceRows.find(x=>x.enabled)?.id||"");
 },[workspace]);

 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{void load();},[load]);

 async function registerSource(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace)return;
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.rpc("create_company_workspace_threat_source",{
   p_workspace_id:workspace.id,p_source_name:sourceName.trim(),p_source_type:sourceType,
   p_source_reference:sourceReference.trim(),p_trust_score:trustScore,p_tlp_label:tlp
  });
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  setMessage({kind:"success",text:"Threat source registered. No external connection has been made."});
  setSourceName("");await load();if(data?.id)setSelectedSource(data.id);
 }

 async function reviewObservation(item:Observation,approve:boolean){
  if(!supabase||!workspace)return;
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.rpc("review_company_workspace_threat_feed_observation",{
   p_workspace_id:workspace.id,p_observation_id:item.id,p_approve:approve,
   p_note:approve?"Approved after governance review.":"Rejected after governance review."
  });
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  const result=data as {indicator_enabled?:boolean};
  setMessage({kind:"success",text:!approve?"Feed observation rejected; it was not activated.":result.indicator_enabled===false?"Observation approved; the existing indicator remains disabled.":"Indicator approved and activated in the IOC library."});
  await load();
 }

 async function ingest(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selectedSource)return;
  let records:unknown;
  try{records=JSON.parse(payload);}catch{setMessage({kind:"error",text:"The batch is not valid JSON. Check commas, quotes and brackets."});return;}
  if(!Array.isArray(records)){setMessage({kind:"error",text:"The batch must be a JSON array of normalized indicator objects."});return;}
  if(records.length<1||records.length>500){setMessage({kind:"error",text:"A batch must contain between 1 and 500 records."});return;}
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.rpc("stage_company_workspace_threat_feed_batch",{
   p_workspace_id:workspace.id,p_source_id:selectedSource,p_records:records
  });
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  const result=data as {status:string;records_received:number;records_created_or_updated:number;records_rejected:number};
  setMessage({kind:result.records_rejected?"error":"success",text:`Batch ${result.status}: ${result.records_created_or_updated} staged for review, ${result.records_rejected} rejected, ${result.records_received} received. Nothing was activated automatically.`});
  await load();
 }

 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage threat feeds.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;

 return <section className="section-page company-threat-feed">
 <style>{`.company-threat-feed .feed-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:14px}.company-threat-feed .feed-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:16px}.company-threat-feed .feed-form{display:grid;gap:10px;margin-top:12px}.company-threat-feed .feed-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.company-threat-feed label{display:grid;gap:5px;font-size:11px;color:var(--text-2)}.company-threat-feed input,.company-threat-feed select,.company-threat-feed textarea{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-threat-feed textarea{font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;min-height:280px;resize:vertical}.company-threat-feed .feed-muted{font-size:11px;color:var(--text-2);line-height:1.6}.company-threat-feed .feed-row{padding:12px 0;border-bottom:1px solid var(--border)}.company-threat-feed .feed-row small{display:block;color:var(--text-2);font-size:10px;line-height:1.6;margin-top:4px;overflow-wrap:anywhere}.company-threat-feed .feed-pill{display:inline-block;border:1px solid var(--border);border-radius:20px;padding:3px 8px;font-size:10px;margin:3px}.company-threat-feed .feed-toolbar{display:flex;align-items:end;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0}.company-threat-feed .feed-toolbar select{min-width:230px}@media(max-width:800px){.company-threat-feed .feed-grid{grid-template-columns:1fr}}@media(max-width:600px){.company-threat-feed .feed-form-grid{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / THREAT INTELLIGENCE / PHASE 102</div>
 <h1>Threat feed intelligence engine</h1>
 <p className="section-description">Register intelligence sources, import normalized indicator batches, preserve provenance and review ingestion outcomes. This is an operator-controlled import workflow, not an automatic external feed fetcher.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 <div className="feed-toolbar">
  <label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label>
  <button type="button" className="secondary-button" disabled={busy||!workspace} onClick={()=>void load()}><RefreshCw size={13}/> REFRESH FEEDS</button>
 </div>
 {!workspace?<div className="company-incident-empty"><h2>No company workspace yet</h2><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
  <div className="feed-grid">
   <section className="feed-panel"><span className="eyebrow"><Database size={13}/> SOURCE REGISTRY</span><h2>Register an intelligence source</h2>
    {canManage(workspace.role)?<form className="feed-form" onSubmit={registerSource}>
     <label>Source name<input required minLength={2} maxLength={120} value={sourceName} onChange={e=>setSourceName(e.target.value)} placeholder="e.g. Internal SOC feed"/></label>
     <div className="feed-form-grid"><label>Normalized input type<select value={sourceType} onChange={e=>setSourceType(e.target.value)}><option value="manual-json">Manual JSON</option><option value="normalized-stix">Normalized STIX</option><option value="normalized-csv">Normalized CSV</option></select></label><label>Trust score (0–100)<input type="number" min="0" max="100" value={trustScore} onChange={e=>setTrustScore(Number(e.target.value))}/></label></div>
     <div className="feed-form-grid"><label>TLP label<select value={tlp} onChange={e=>setTlp(e.target.value)}>{["clear","green","amber","red"].map(v=><option key={v} value={v}>{v.toUpperCase()}</option>)}</select></label><label>Source reference URL<input maxLength={500} value={sourceReference} onChange={e=>setSourceReference(e.target.value)} placeholder="https://… (metadata only)"/></label></div>
     <button className="primary-button" disabled={busy||!sourceName.trim()}>REGISTER SOURCE</button>
    </form>:<p className="feed-muted">Your workspace role has read-only access to source metadata.</p>}
   </section>
   <section className="feed-panel"><span className="eyebrow"><UploadCloud size={13}/> NORMALIZED BATCH IMPORT</span><h2>Import indicator records</h2>
    {canManage(workspace.role)?<form className="feed-form" onSubmit={ingest}>
     <label>Enabled source<select required value={selectedSource} onChange={e=>setSelectedSource(e.target.value)}><option value="">Select a registered source</option>{sources.filter(s=>s.enabled).map(s=><option key={s.id} value={s.id}>{s.source_name} · trust {s.trust_score}</option>)}</select></label>
     <label>Normalized JSON array<textarea spellCheck={false} value={payload} onChange={e=>setPayload(e.target.value)}/></label>
     <p className="feed-muted">Maximum 500 records per batch. Confidence is capped by the source trust score. Invalid records are rejected individually; valid records continue.</p>
     <button className="primary-button" disabled={busy||!selectedSource}>{busy?"PROCESSING…":"VALIDATE & INGEST BATCH"}</button>
    </form>:<p className="feed-muted">Only workspace governance roles can import threat feed batches.</p>}
   </section>
  </div>
  <section className="feed-panel" style={{marginTop:12}}><span className="eyebrow">REGISTERED SOURCES</span><h2>Source inventory</h2>
   {!sources.length?<p className="feed-muted">No threat sources registered in this workspace yet.</p>:sources.map(s=><article className="feed-row" key={s.id}>
    <strong>{s.source_name}</strong><span className="feed-pill">{s.source_type}</span><span className="feed-pill">TLP {s.tlp_label.toUpperCase()}</span><span className="feed-pill">Trust {s.trust_score}/100</span><small>{s.source_reference||"No source reference supplied"} · {s.run_count} ingestion runs · {s.last_ingested_at?new Date(s.last_ingested_at).toLocaleString():"Never ingested"}</small>
    <small>Status: {s.enabled?"Enabled":"Disabled"}</small>
    {canManage(workspace.role)&&<button type="button" className="secondary-button" disabled={busy} onClick={async()=>{if(!supabase)return;setBusy(true);const {error}=await supabase.rpc("set_company_workspace_threat_source_enabled",{p_workspace_id:workspace.id,p_source_id:s.id,p_enabled:!s.enabled});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:`Source ${s.enabled?"disabled":"enabled"}.`});await load();}}>{s.enabled?"DISABLE SOURCE":"ENABLE SOURCE"}</button>}
   </article>)}
  </section>
  <section className="feed-panel" style={{marginTop:12}}><span className="eyebrow">IOC QUARANTINE / ANALYST GOVERNANCE</span><h2>Indicator review queue</h2>
   <p className="feed-muted">Imported observations remain quarantined and cannot match telemetry or generate SOC alerts until a governance user approves them. Approval promotes the indicator into the active threat intelligence library.</p>
   {!observations.length?<p className="feed-muted">No feed observations have been staged.</p>:observations.map(item=><article className="feed-row" key={item.id}>
    <strong>{item.indicator_type.toUpperCase()} · {item.value}</strong><span className="feed-pill">{item.status.toUpperCase()}</span>
    <small>{item.source_name} · Confidence {item.confidence} · Risk {item.risk_score} · First seen {new Date(item.first_seen_at).toLocaleString()} · Last seen {new Date(item.last_seen_at).toLocaleString()}</small>
    {item.source_reference&&<small>Evidence: {item.source_reference}</small>}{item.expires_at&&<small>Provider expiry: {new Date(item.expires_at).toLocaleString()}</small>}
    {item.tags.length>0&&<small>Tags: {item.tags.join(", ")}</small>}
    {item.review_note&&<small>Review: {item.review_note}</small>}
    {item.promoted_indicator_id&&<small>Active indicator ID: {item.promoted_indicator_id}</small>}
    {item.status==="pending"&&canManage(workspace.role)&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:8}}>
     <button type="button" className="primary-button" disabled={busy} onClick={()=>void reviewObservation(item,true)}>APPROVE & ACTIVATE</button>
     <button type="button" className="secondary-button" disabled={busy} onClick={()=>void reviewObservation(item,false)}>REJECT</button>
    </div>}
   </article>)}
  </section>
  <section className="feed-panel" style={{marginTop:12}}><span className="eyebrow">INGESTION HISTORY</span><h2>Recent batch runs</h2>
   {!runs.length?<p className="feed-muted">No ingestion runs have been recorded.</p>:runs.map(r=><article className="feed-row" key={r.id}>
    <strong>{r.source_name}</strong><span className="feed-pill">{r.status.toUpperCase()}</span>
    <small>{new Date(r.started_at).toLocaleString()} · Received {r.records_received} · Accepted/updated {r.records_created_or_updated} · Rejected {r.records_rejected}</small>
    {r.error_summary&&<small>{r.error_summary}</small>}
   </article>)}
  </section>
  <p className="feed-muted" style={{marginTop:12}}><AlertTriangle size={13}/> Source references are stored as provenance metadata only. No URL is fetched. TLP labels are handling guidance, not permission to redistribute intelligence.</p>
 </>}
 <div className="soc-footer"><ShieldCheck size={15}/><span>Tenant-scoped source registry · Confidence capped by source trust · Per-record validation · Audited batch imports</span><Link to="/company/threat-intelligence">IOC LIBRARY</Link><Link to="/company/threat-fusion">THREAT FUSION</Link><Link to="/company/threat-connectors">LIVE CONNECTORS</Link></div>
 </section>;
}
