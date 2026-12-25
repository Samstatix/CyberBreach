import {useCallback,useEffect,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,ShieldCheck,PlugZap,AlertTriangle} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Workspace={id:string;name:string;role:string};
type IntelligenceScore={id:string;indicator_type:string;value:string;confidence:number;risk_score:number;source_count:number;average_source_trust:number;freshness_score:number;intelligence_score:number;last_seen_at:string;observation_count:number};
type HistoryEvent={id:string;event_type:string;source_name:string;source_reference:string;confidence:number;risk_score:number;observed_at:string;tags:string[]};
type Connector={id:string;provider:string;enabled:boolean;sync_interval_minutes:number;last_synced_at:string|null;next_sync_at:string;last_attempt_at:string|null;consecutive_failures:number;last_sync_status:string;source_id:string;source_name:string;trust_score:number;tlp_label:string;last_run?:{status:string;records_received:number;records_created_or_updated:number;records_rejected:number;error_summary:string;started_at:string}|null};
const providers=[{id:"otx",name:"AlienVault OTX",secret:"OTX_API_KEY",description:"Subscribed pulses and their indicators."},{id:"urlhaus",name:"abuse.ch URLhaus",secret:"URLHAUS_AUTH_KEY",description:"Recent malware distribution URLs."},{id:"threatfox",name:"abuse.ch ThreatFox",secret:"THREATFOX_AUTH_KEY",description:"Recent malware-related indicators."}];
const canManage=(role:string)=>["owner","admin","security_lead"].includes(role);
export default function CompanyThreatConnectorsPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [connectors,setConnectors]=useState<Connector[]>([]);
 const [scores,setScores]=useState<IntelligenceScore[]>([]);
 const [selectedIndicator,setSelectedIndicator]=useState<IntelligenceScore|null>(null);
 const [history,setHistory]=useState<HistoryEvent[]>([]);
 const [provider,setProvider]=useState("otx");
 const [sourceName,setSourceName]=useState("AlienVault OTX");
 const [trust,setTrust]=useState(70);
 const [tlp,setTlp]=useState("amber");
 const [interval,setInterval]=useState(360);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<{kind:"success"|"error";text:string}|null>(null);
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const loadWorkspaces=useCallback(async()=>{
  if(!supabase||!user)return;
  const {data,error}=await supabase.rpc("get_my_company_workspaces");
  if(error){setMessage({kind:"error",text:error.message});return;}
  const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(v=>rows.some(w=>w.id===v)?v:rows[0]?.id||"");
 },[user]);
 const load=useCallback(async()=>{
  if(!supabase||!workspace)return;
  setBusy(true);
  const [{data,error},{data:scoreData,error:scoreError}]=await Promise.all([
   supabase.rpc("get_company_workspace_threat_connectors",{p_workspace_id:workspace.id}),
   supabase.rpc("get_company_workspace_threat_intelligence_scores",{p_workspace_id:workspace.id,p_limit:10})
  ]);
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  setConnectors((data||[]) as Connector[]);
  if(scoreError){setScores([]);}else setScores((scoreData||[]) as IntelligenceScore[]);
 },[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{void load();},[load]);
 async function register(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace)return;
  setBusy(true);setMessage(null);
  const {error}=await supabase.rpc("create_company_workspace_threat_connector",{
   p_workspace_id:workspace.id,p_provider:provider,p_source_name:sourceName.trim(),
   p_trust_score:trust,p_tlp_label:tlp,p_sync_interval_minutes:interval
  });
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  setMessage({kind:"success",text:"Connector registered. Add its required API secret to Supabase Edge Function secrets before syncing."});
  await load();
 }
 async function sync(c:Connector){
  if(!supabase)return;
  setBusy(true);setMessage(null);
  const {data,error}=await supabase.functions.invoke("sync-threat-connector",{body:{connector_id:c.id}});
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});await load();return;}
  if(data?.error){setMessage({kind:"error",text:data.error});await load();return;}
  setMessage({kind:"success",text:`${c.provider.toUpperCase()} sync ${data.status}: ${data.records_created_or_updated} staged for analyst review, ${data.records_rejected} rejected, ${data.records_received} received.`});
  await load();
 }
 async function showHistory(i:IntelligenceScore){
  if(!supabase||!workspace)return;
  setSelectedIndicator(i);setHistory([]);
  const {data,error}=await supabase.rpc("get_company_workspace_threat_indicator_history",{p_workspace_id:workspace.id,p_indicator_id:i.id,p_limit:30});
  if(error){setMessage({kind:"error",text:error.message});return;}
  setHistory((data||[]) as HistoryEvent[]);
 }
 async function toggle(c:Connector){
  if(!supabase||!workspace)return;
  setBusy(true);const {error}=await supabase.rpc("set_company_workspace_threat_connector_enabled",{p_workspace_id:workspace.id,p_connector_id:c.id,p_enabled:!c.enabled});setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  setMessage({kind:"success",text:`Connector ${c.enabled?"disabled":"enabled"}.`});await load();
 }
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage connectors.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;
 return <section className="section-page company-threat-connectors">
 <style>{`.company-threat-connectors .connector-panel{border:1px solid var(--border);border-radius:12px;padding:16px;background:var(--surface-1);margin-top:12px}.company-threat-connectors .connector-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.company-threat-connectors .connector-card{border:1px solid var(--border);border-radius:10px;padding:13px}.company-threat-connectors label{display:grid;gap:5px;font-size:11px;color:var(--text-2)}.company-threat-connectors input,.company-threat-connectors select{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-threat-connectors .connector-form{display:grid;gap:10px;margin-top:12px}.company-threat-connectors .connector-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.company-threat-connectors .connector-row{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:13px 0;border-bottom:1px solid var(--border);flex-wrap:wrap}.company-threat-connectors .connector-muted{font-size:11px;color:var(--text-2);line-height:1.7}.company-threat-connectors .connector-pill{display:inline-block;border:1px solid var(--border);border-radius:20px;padding:3px 8px;font-size:10px;margin:3px}.company-threat-connectors .connector-actions{display:flex;gap:7px;flex-wrap:wrap}@media(max-width:850px){.company-threat-connectors .connector-grid{grid-template-columns:1fr}}@media(max-width:600px){.company-threat-connectors .connector-fields{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / THREAT INTELLIGENCE / PHASE 104</div>
 <h1>Live threat intelligence connectors</h1>
 <p className="section-description">Connect approved external intelligence providers, collect indicators on demand and route them through tenant-scoped IOC validation and analyst quarantine before activation.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 <div className="connector-panel">
  <label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label>
 </div>
 <div className="connector-grid">
  {providers.map(p=><article className="connector-card" key={p.id}><span className="eyebrow"><PlugZap size={13}/> PROVIDER</span><h3>{p.name}</h3><p className="connector-muted">{p.description}</p><span className="connector-pill">{p.secret}</span></article>)}
 </div>
 {workspace&&canManage(workspace.role)&&<section className="connector-panel"><span className="eyebrow">CONNECT A PROVIDER</span><h2>Register workspace connector</h2>
  <form className="connector-form" onSubmit={register}>
   <label>Provider<select value={provider} onChange={e=>{setProvider(e.target.value);setSourceName(providers.find(p=>p.id===e.target.value)?.name||"Threat intelligence feed");}}>{providers.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <label>Workspace source name<input required minLength={2} maxLength={120} value={sourceName} onChange={e=>setSourceName(e.target.value)}/></label>
   <div className="connector-fields"><label>Trust score (0–100)<input type="number" min="0" max="100" value={trust} onChange={e=>setTrust(Number(e.target.value))}/></label><label>TLP label<select value={tlp} onChange={e=>setTlp(e.target.value)}>{["clear","green","amber","red"].map(v=><option key={v} value={v}>{v.toUpperCase()}</option>)}</select></label></div>
   <label>Intended sync interval<select value={interval} onChange={e=>setInterval(Number(e.target.value))}><option value={60}>Every hour</option><option value={360}>Every 6 hours</option><option value={720}>Every 12 hours</option><option value={1440}>Daily</option><option value={10080}>Weekly</option></select></label>
   <p className="connector-muted">The interval controls automatic collection once the platform scheduler is installed. Scheduled execution remains inactive until an administrator deploys the scheduler and configures Supabase Cron and Vault. Provider API keys must be stored as Supabase Edge Function secrets, never in this form or browser storage.</p>
   <button className="primary-button" disabled={busy||!sourceName.trim()}>REGISTER CONNECTOR</button>
  </form>
 </section>}
 <section className="connector-panel"><span className="eyebrow">INTELLIGENCE PRIORITY / TOP 10</span><h2>Highest-scoring indicators</h2>
  <p className="connector-muted">Directional score combines confidence (35%), enabled-source trust (25%), freshness (20%) and independent-source corroboration (20%). It is a triage aid, not a probability of compromise.</p>
  {!scores.length?<p className="connector-muted">No active indicators available for scoring yet.</p>:scores.map(i=><article className="connector-row" key={i.id}>
   <div><strong>{i.value}</strong><div><span className="connector-pill">{i.indicator_type.toUpperCase()}</span><span className="connector-pill">Score {i.intelligence_score}/100</span><span className="connector-pill">Risk {i.risk_score}</span><span className="connector-pill">{i.source_count} sources</span></div>
   <p className="connector-muted">Confidence {i.confidence} · Source trust {Math.round(i.average_source_trust)} · Freshness {i.freshness_score} · Observed {i.observation_count} times</p><button type="button" className="secondary-button" onClick={()=>void showHistory(i)}>VIEW HISTORY</button></div>
  </article>)}
  <Link to="/company/threat-intelligence">OPEN IOC LIBRARY</Link>
 </section>
 {selectedIndicator&&<section className="connector-panel"><span className="eyebrow">INDICATOR OBSERVATION HISTORY</span><h2>{selectedIndicator.value}</h2>
  <p className="connector-muted">Historical observations and source changes for this indicator.</p>
  {!history.length?<p className="connector-muted">No history records are available yet.</p>:history.map(h=><article className="connector-row" key={h.id}>
   <div><strong>{h.event_type.replaceAll("_"," ").toUpperCase()}</strong>
    <p className="connector-muted">{new Date(h.observed_at).toLocaleString()} · {h.source_name} · Confidence {h.confidence} · Risk {h.risk_score}</p>
    {h.source_reference&&<p className="connector-muted">{h.source_reference}</p>}
   </div>
  </article>)}
 </section>}
 <section className="connector-panel"><span className="eyebrow">WORKSPACE CONNECTORS</span><h2>Configured providers</h2>
  {!connectors.length?<p className="connector-muted">No live providers configured for this workspace.</p>:connectors.map(c=><article className="connector-row" key={c.id}>
   <div><strong>{providers.find(p=>p.id===c.provider)?.name||c.provider}</strong><div><span className="connector-pill">{c.enabled?"Enabled":"Disabled"}</span><span className="connector-pill">Trust {c.trust_score}</span><span className="connector-pill">TLP {c.tlp_label.toUpperCase()}</span><span className="connector-pill">{c.sync_interval_minutes} min interval</span></div>
    <p className="connector-muted">Last sync: {c.last_synced_at?new Date(c.last_synced_at).toLocaleString():"Never"} · Next attempt: {new Date(c.next_sync_at).toLocaleString()} · Status: {c.last_sync_status} · Consecutive failures: {c.consecutive_failures}</p>
    {c.last_run&&<p className="connector-muted">Latest run: {c.last_run.records_created_or_updated} staged for review · {c.last_run.records_rejected} rejected · {c.last_run.records_received} received {c.last_run.error_summary?"· "+c.last_run.error_summary:""}</p>}
   </div>
   <div className="connector-actions">{canManage(workspace?.role||"")&&<><button type="button" className="primary-button" disabled={busy||!c.enabled} onClick={()=>void sync(c)}>{busy?"SYNCING…":"SYNC NOW"}</button><button type="button" className="secondary-button" disabled={busy} onClick={()=>void toggle(c)}>{c.enabled?"DISABLE":"ENABLE"}</button></>}</div>
  </article>)}
 </section>
 <p className="connector-muted" style={{marginTop:12}}><AlertTriangle size={13}/> Provider feeds are untrusted external data. Collection is bounded, indicators pass through the existing validator, and no indicator match automatically blocks traffic or disables accounts.</p>
 <div className="soc-footer"><ShieldCheck size={15}/><span>Server-side provider credentials · Automated scheduling · Exponential retry · Indicator history · Multi-source provenance · Audited sync runs</span><Link to="/company/threat-feeds">MANUAL FEED IMPORT</Link><Link to="/company/threat-intelligence">IOC LIBRARY</Link></div>
 </section>;
}
