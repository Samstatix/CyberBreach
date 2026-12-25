import {useCallback,useEffect,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,RefreshCw,RadioTower,ShieldCheck,Target,AlertTriangle,ClipboardCheck} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Workspace={id:string;name:string;role:string};
type Indicator={id:string;indicator_type:string;value:string;source_name:string;confidence:number;risk_score:number;enabled:boolean;expires_at:string|null;match_count:number};
type Assessment={id:string;indicator_id:string;indicator_type:string;indicator_value:string;source_name:string;confidence:number;risk_score:number;actor_label:string;campaign_label:string;technique_ids:string[];assessment_status:string;attribution_confidence:number;rationale:string;match_count:number;updated_at:string};
type Sighting={id:string;indicator_type:string;indicator_value:string;source_name:string;confidence:number;risk_score:number;matched_at:string;assessment_status:string;actor_label:string;campaign_label:string;technique_ids:string[]};
type Overview={generated_at:string;metrics:{active_indicators:number;expired_or_disabled:number;total_sightings:number;sightings_24h:number;unassessed_indicators:number;verified_assessments:number};indicator_types:{indicator_type:string;indicator_count:number}[];recent_sightings:Sighting[];assessments:Assessment[]};
type Message={kind:"success"|"error";text:string};
const canAssess=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const pretty=(value:string)=>value.replaceAll("-"," ").replaceAll("_"," ");

export default function CompanyThreatFusionPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [indicators,setIndicators]=useState<Indicator[]>([]);
 const [overview,setOverview]=useState<Overview|null>(null);
 const [indicatorId,setIndicatorId]=useState("");
 const [actor,setActor]=useState("");
 const [campaign,setCampaign]=useState("");
 const [techniques,setTechniques]=useState("");
 const [status,setStatus]=useState("under-review");
 const [confidence,setConfidence]=useState(50);
 const [rationale,setRationale]=useState("");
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
  setBusy(true);setMessage(null);
  const [o,i]=await Promise.all([
   supabase.rpc("get_company_workspace_threat_fusion_overview",{p_workspace_id:workspace.id}),
   supabase.rpc("get_company_workspace_threat_indicators",{p_workspace_id:workspace.id})
  ]);
  setBusy(false);
  if(o.error||i.error){setMessage({kind:"error",text:o.error?.message||i.error?.message||"Could not load threat intelligence."});return;}
  const next=o.data as Overview;const rows=(i.data||[]) as Indicator[];
  setOverview(next);setIndicators(rows);
  setIndicatorId(v=>rows.some(x=>x.id===v)?v:rows.find(x=>x.enabled)?.id||"");
 },[workspace]);

 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{void load();},[load]);

 const selected=indicators.find(i=>i.id===indicatorId);
 const existing=overview?.assessments.find(a=>a.indicator_id===indicatorId);
 useEffect(()=>{
  if(!selected)return;
  setActor(existing?.actor_label||"");setCampaign(existing?.campaign_label||"");
  setTechniques((existing?.technique_ids||[]).join(", "));
  setStatus(existing?.assessment_status||"under-review");
  setConfidence(existing?.attribution_confidence??50);setRationale(existing?.rationale||"");
 },[indicatorId,existing?.updated_at]);

 async function save(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selected)return;
  const ids=techniques.split(",").map(v=>v.trim().toUpperCase()).filter(Boolean);
  if(ids.length>20){setMessage({kind:"error",text:"Use no more than 20 ATT&CK technique IDs."});return;}
  if(ids.some(v=>!/^T[0-9]{4}(\.[0-9]{3})?$/.test(v))){setMessage({kind:"error",text:"Use ATT&CK IDs such as T1059 or T1059.001."});return;}
  if(status==="verified"&&rationale.trim().length<10){setMessage({kind:"error",text:"A verified assessment needs a rationale of at least 10 characters."});return;}
  setBusy(true);setMessage(null);
  const {error}=await supabase.rpc("upsert_company_workspace_threat_assessment",{
   p_workspace_id:workspace.id,p_indicator_id:selected.id,p_actor_label:actor.trim(),
   p_campaign_label:campaign.trim(),p_technique_ids:ids,p_assessment_status:status,
   p_attribution_confidence:confidence,p_rationale:rationale.trim()
  });
  setBusy(false);
  if(error){setMessage({kind:"error",text:error.message});return;}
  setMessage({kind:"success",text:"Analyst assessment saved to the workspace audit trail."});
  await load();
 }

 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to access threat intelligence fusion.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;

 return <section className="section-page company-threat-fusion">
 <style>{`.company-threat-fusion .fusion-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}.company-threat-fusion .fusion-card,.company-threat-fusion .fusion-panel{border:1px solid var(--border);border-radius:12px;padding:15px;background:var(--surface-1)}.company-threat-fusion .fusion-card strong{display:block;font-size:25px;margin:6px 0}.company-threat-fusion .fusion-card small,.company-threat-fusion .fusion-muted{font-size:11px;color:var(--text-2);line-height:1.6}.company-threat-fusion .fusion-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(300px,.9fr);gap:12px}.company-threat-fusion label{display:grid;gap:5px;font-size:11px;color:var(--text-2)}.company-threat-fusion input,.company-threat-fusion select,.company-threat-fusion textarea{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-threat-fusion .fusion-form{display:grid;gap:10px;margin-top:12px}.company-threat-fusion .fusion-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.company-threat-fusion .fusion-row{padding:12px 0;border-bottom:1px solid var(--border)}.company-threat-fusion .fusion-row small{display:block;color:var(--text-2);font-size:10px;line-height:1.6;margin-top:4px;overflow-wrap:anywhere}.company-threat-fusion .fusion-tag{display:inline-block;border:1px solid var(--border);border-radius:20px;padding:3px 7px;font-size:10px;margin:3px}.company-threat-fusion .fusion-toolbar{display:flex;align-items:end;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0}.company-threat-fusion .fusion-toolbar select{min-width:220px}@media(max-width:850px){.company-threat-fusion .fusion-layout{grid-template-columns:1fr}}@media(max-width:650px){.company-threat-fusion .fusion-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.company-threat-fusion .fusion-form-grid{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / THREAT INTELLIGENCE / PHASE 101</div>
 <h1>Threat intelligence fusion center</h1>
 <p className="section-description">Connect existing IOC sightings to analyst-reviewed campaign context and MITRE ATT&CK techniques. Attribution remains human-assessed, evidence-backed and auditable.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 <div className="fusion-toolbar">
  <label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label>
  <button type="button" className="secondary-button" disabled={busy||!workspace} onClick={()=>void load()}><RefreshCw size={13}/> REFRESH INTELLIGENCE</button>
 </div>
 {!workspace?<div className="company-incident-empty"><h2>No company workspace yet</h2><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
  <div className="fusion-grid">
   <div className="fusion-card"><RadioTower/><strong>{overview?.metrics.active_indicators??"—"}</strong><small>ACTIVE INDICATORS</small></div>
   <div className="fusion-card"><Target/><strong>{overview?.metrics.total_sightings??"—"}</strong><small>TOTAL SIGHTINGS</small></div>
   <div className="fusion-card"><AlertTriangle/><strong>{overview?.metrics.sightings_24h??"—"}</strong><small>SIGHTINGS / 24H</small></div>
   <div className="fusion-card"><ClipboardCheck/><strong>{overview?.metrics.unassessed_indicators??"—"}</strong><small>UNASSESSED INDICATORS</small></div>
  </div>
  <div className="fusion-layout">
   <section className="fusion-panel"><span className="eyebrow">ANALYST ASSESSMENT</span><h2>Review an indicator</h2>
    {canAssess(workspace.role)?<form className="fusion-form" onSubmit={save}>
     <label>Indicator<select required value={indicatorId} onChange={e=>setIndicatorId(e.target.value)}><option value="">Select an active indicator</option>{indicators.filter(i=>i.enabled&&(!i.expires_at||new Date(i.expires_at)>new Date())).map(i=><option key={i.id} value={i.id}>{i.indicator_type.toUpperCase()} · {i.value} · {i.match_count} sightings</option>)}</select></label>
     {selected&&<p className="fusion-muted">Source: {selected.source_name} · IOC confidence: {selected.confidence}/100 · Risk: {selected.risk_score}/100 · Exact sightings: {selected.match_count}</p>}
     <div className="fusion-form-grid"><label>Threat actor label<input maxLength={160} value={actor} onChange={e=>setActor(e.target.value)} placeholder="Unattributed / suspected actor"/></label><label>Campaign label<input maxLength={160} value={campaign} onChange={e=>setCampaign(e.target.value)} placeholder="Campaign or operation name"/></label></div>
     <label>MITRE ATT&CK technique IDs<input value={techniques} onChange={e=>setTechniques(e.target.value)} placeholder="T1059, T1059.001, T1566.001"/></label>
     <p className="fusion-muted">Enter technique IDs separated by commas. Each ID must exist in the active curated ATT&CK catalogue. The current catalogue is a starter subset, not the complete ATT&CK dataset.</p>
     <div className="fusion-form-grid"><label>Assessment status<select value={status} onChange={e=>setStatus(e.target.value)}>{["unverified","under-review","verified","rejected"].map(v=><option key={v} value={v}>{pretty(v)}</option>)}</select></label><label>Attribution confidence (0–100)<input type="number" min="0" max="100" value={confidence} onChange={e=>setConfidence(Number(e.target.value))}/></label></div>
     <label>Evidence and rationale<textarea rows={4} maxLength={3000} value={rationale} onChange={e=>setRationale(e.target.value)} placeholder="Describe the evidence supporting or rejecting this assessment."/></label>
     <button className="primary-button" disabled={busy||!selected}>{busy?"SAVING…":"SAVE ANALYST ASSESSMENT"}</button>
    </form>:<p className="fusion-muted">Your workspace role has read-only access to threat intelligence assessments.</p>}
   </section>
   <section className="fusion-panel"><span className="eyebrow">RECENT SIGHTINGS</span><h2>IOC match timeline</h2>
    {!overview?.recent_sightings.length?<p className="fusion-muted">No IOC sightings have been recorded in this workspace.</p>:overview.recent_sightings.map(s=><article className="fusion-row" key={s.id}>
     <strong>{s.indicator_type.toUpperCase()} · {s.indicator_value}</strong><small>{s.source_name} · Risk {s.risk_score} · IOC confidence {s.confidence}</small><small>{new Date(s.matched_at).toLocaleString()} · Assessment: {pretty(s.assessment_status)}</small>
     {s.actor_label&&<small>Actor: {s.actor_label}</small>}{s.campaign_label&&<small>Campaign: {s.campaign_label}</small>}
     {s.technique_ids?.map(t=><span className="fusion-tag" key={t}>{t}</span>)}
    </article>)}
   </section>
  </div>
  <section className="fusion-panel" style={{marginTop:12}}><span className="eyebrow">ASSESSMENT REGISTER</span><h2>Analyst-reviewed intelligence</h2>
   {!overview?.assessments.length?<p className="fusion-muted">No analyst assessments have been recorded yet. Start with an active indicator above.</p>:overview.assessments.map(a=><article className="fusion-row" key={a.id}>
    <strong>{a.indicator_type.toUpperCase()} · {a.indicator_value}</strong><small>{a.source_name} · {a.match_count} sightings · {a.assessment_status.toUpperCase()} · Attribution confidence {a.attribution_confidence}/100</small>
    {a.actor_label&&<small>Actor: {a.actor_label}</small>}{a.campaign_label&&<small>Campaign: {a.campaign_label}</small>}
    {a.technique_ids.map(t=><span className="fusion-tag" key={t}>{t}</span>)}{a.rationale&&<p className="fusion-muted">{a.rationale}</p>}
    <small>Last assessed {new Date(a.updated_at).toLocaleString()}</small>
   </article>)}
  </section>
  <p className="fusion-muted" style={{marginTop:12}}>An IOC match is an investigative lead, not proof of compromise. Actor and campaign labels are analyst-supplied hypotheses until verified with independent evidence. No automatic attribution or containment is performed.</p>
 </>}
 <div className="soc-footer"><ShieldCheck size={15}/><span>Workspace-scoped intelligence · Analyst attribution review · ATT&CK ID syntax validation · Audit-backed assessments</span><Link to="/company/threat-intelligence">IOC LIBRARY</Link><Link to="/company/attack-catalogue">ATT&CK CATALOGUE</Link><Link to="/company/alerts">SOC ALERTS</Link></div>
 </section>;
}
