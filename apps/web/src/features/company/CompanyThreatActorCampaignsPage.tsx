import {useCallback,useEffect,useMemo,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,Users,Target,Plus,RefreshCw,Link2,Clock3,ShieldCheck,Network} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Workspace={id:string;name:string;role:string};
type Actor={id:string;name:string;aliases:string[];actor_type:string;motivation:string;sophistication:string;summary:string;confidence:number;status:string;campaign_count:number};
type CampaignIndicator={id:string;indicator_type:string;value:string;confidence:number;relationship:string;evidence_note:string};
type CampaignTechnique={technique_id:string;tactic:string;technique_name:string;confidence:number;evidence_note:string};
type CampaignEvent={id:string;occurred_at:string;event_type:string;title:string;detail:string;source_reference:string;confidence:number;indicator_id:string|null};
type Campaign={id:string;name:string;summary:string;assessment:string;status:string;attribution_level:string;attribution_rationale:string;confidence:number;actor_id:string|null;actor_name:string|null;indicator_count:number;technique_count:number;event_count:number;indicators:CampaignIndicator[];techniques:CampaignTechnique[];events:CampaignEvent[]};
type Indicator={id:string;indicator_type:string;value:string;enabled:boolean;confidence:number;risk_score:number};
type Message={kind:"success"|"error";text:string};
const canManage=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const localDateTime=()=>{const d=new Date(Date.now()-new Date().getTimezoneOffset()*60000);return d.toISOString().slice(0,16);};
export default function CompanyThreatActorCampaignsPage(){
 const {user,loading}=useAuth();
 const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [actors,setActors]=useState<Actor[]>([]);
 const [campaigns,setCampaigns]=useState<Campaign[]>([]);
 const [indicators,setIndicators]=useState<Indicator[]>([]);
 const [selectedId,setSelectedId]=useState("");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState<Message|null>(null);
 const [actorName,setActorName]=useState("");
 const [actorType,setActorType]=useState("unknown");
 const [actorAliases,setActorAliases]=useState("");
 const [actorSummary,setActorSummary]=useState("");
 const [actorMotivation,setActorMotivation]=useState("");
 const [actorSophistication,setActorSophistication]=useState("unknown");
 const [actorConfidence,setActorConfidence]=useState(0);
 const [campaignName,setCampaignName]=useState("");
 const [campaignSummary,setCampaignSummary]=useState("");
 const [campaignAssessment,setCampaignAssessment]=useState("");
 const [campaignActor,setCampaignActor]=useState("");
 const [attribution,setAttribution]=useState("unassessed");
 const [attributionRationale,setAttributionRationale]=useState("");
 const [campaignConfidence,setCampaignConfidence]=useState(0);
 const [indicatorConfidence,setIndicatorConfidence]=useState(70);
 const [techniqueConfidence,setTechniqueConfidence]=useState(60);
 const [indicatorId,setIndicatorId]=useState("");
 const [relationship,setRelationship]=useState("associated");
 const [indicatorNote,setIndicatorNote]=useState("");
 const [techniqueId,setTechniqueId]=useState("");
 const [techniqueName,setTechniqueName]=useState("");
 const [tactic,setTactic]=useState("");
 const [techniqueNote,setTechniqueNote]=useState("");
 const [eventTitle,setEventTitle]=useState("");
 const [eventDetail,setEventDetail]=useState("");
 const [eventType,setEventType]=useState("observation");
 const [eventTime,setEventTime]=useState(localDateTime);
 const [eventReference,setEventReference]=useState("");
 const [eventConfidence,setEventConfidence]=useState(50);
 const [eventIndicator,setEventIndicator]=useState("");
 const [campaignStatus,setCampaignStatus]=useState("investigating");
 const [campaignAttribution,setCampaignAttribution]=useState("unassessed");
 const [campaignRationale,setCampaignRationale]=useState("");
 const [campaignAssessmentConfidence,setCampaignAssessmentConfidence]=useState(0);
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const selected=campaigns.find(c=>c.id===selectedId)||campaigns[0];
 const actorOptions=useMemo(()=>actors.filter(a=>a.status!=="archived"),[actors]);
 const refresh=useCallback(async()=>{
  if(!supabase||!workspace)return;
  const [{data:bundle,error},{data:iocData,error:iocError}]=await Promise.all([
   supabase.rpc("get_company_workspace_threat_actor_campaigns",{p_workspace_id:workspace.id}),
   supabase.rpc("get_company_workspace_threat_indicators",{p_workspace_id:workspace.id})
  ]);
  if(error){setMessage({kind:"error",text:error.message});return;}
  if(iocError){setMessage({kind:"error",text:iocError.message});return;}
  const payload=(bundle||{}) as {actors?:Actor[];campaigns?:Campaign[]};
  setActors(payload.actors||[]);
  setCampaigns(payload.campaigns||[]);
  setIndicators((iocData||[]) as Indicator[]);
  setSelectedId(current=>(payload.campaigns||[]).some(c=>c.id===current)?current:payload.campaigns?.[0]?.id||"");
 },[workspace]);
 const loadWorkspaces=useCallback(async()=>{
  if(!supabase||!user)return;
  const {data,error}=await supabase.rpc("get_my_company_workspaces");
  if(error){setMessage({kind:"error",text:error.message});return;}
  const rows=(data||[]) as Workspace[];
  setWorkspaces(rows);setWorkspaceId(current=>rows.some(w=>w.id===current)?current:rows[0]?.id||"");
 },[user]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);
 useEffect(()=>{void refresh();},[refresh]);
 useEffect(()=>{if(selected){setCampaignStatus(selected.status);setCampaignAttribution(selected.attribution_level);setCampaignRationale(selected.attribution_rationale);setCampaignAssessmentConfidence(selected.confidence);}},[selected]);
 async function createActor(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace)return;setBusy(true);
  const {error}=await supabase.rpc("create_company_workspace_threat_actor",{p_workspace_id:workspace.id,p_name:actorName.trim(),p_actor_type:actorType,p_aliases:actorAliases.split(",").map(v=>v.trim()).filter(Boolean),p_motivation:actorMotivation.trim(),p_sophistication:actorSophistication,p_summary:actorSummary.trim(),p_confidence:actorConfidence});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setActorName("");setActorAliases("");setActorSummary("");setActorMotivation("");setActorSophistication("unknown");setMessage({kind:"success",text:"Threat actor profile created."});await refresh();
 }
 async function createCampaign(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace)return;setBusy(true);
  const {data,error}=await supabase.rpc("create_company_workspace_threat_campaign",{p_workspace_id:workspace.id,p_name:campaignName.trim(),p_summary:campaignSummary.trim(),p_assessment:campaignAssessment.trim(),p_actor_id:campaignActor||null,p_attribution_level:attribution,p_attribution_rationale:attributionRationale.trim(),p_confidence:campaignConfidence});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setCampaignName("");setCampaignSummary("");setCampaignAssessment("");setAttributionRationale("");setMessage({kind:"success",text:"Threat campaign created."});await refresh();if(data)setSelectedId(data as string);
 }
 async function linkIndicator(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selected)return;setBusy(true);
  const {error}=await supabase.rpc("link_company_workspace_threat_campaign_indicator",{p_workspace_id:workspace.id,p_campaign_id:selected.id,p_indicator_id:indicatorId,p_relationship:relationship,p_confidence:indicatorConfidence,p_evidence_note:indicatorNote.trim()});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setIndicatorNote("");setMessage({kind:"success",text:"Indicator linked to campaign."});await refresh();
 }
 async function linkTechnique(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selected)return;setBusy(true);
  const {error}=await supabase.rpc("link_company_workspace_threat_campaign_technique",{p_workspace_id:workspace.id,p_campaign_id:selected.id,p_technique_id:techniqueId.trim().toUpperCase(),p_tactic:tactic.trim(),p_technique_name:techniqueName.trim(),p_confidence:techniqueConfidence,p_evidence_note:techniqueNote.trim()});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setTechniqueId("");setTechniqueName("");setTactic("");setTechniqueNote("");setMessage({kind:"success",text:"ATT&CK technique linked to campaign."});await refresh();
 }
 async function updateCampaign(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selected)return;setBusy(true);
  const {error}=await supabase.rpc("update_company_workspace_threat_campaign",{p_workspace_id:workspace.id,p_campaign_id:selected.id,p_status:campaignStatus,p_attribution_level:campaignAttribution,p_attribution_rationale:campaignRationale.trim(),p_confidence:campaignAssessmentConfidence});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setMessage({kind:"success",text:"Campaign assessment updated and audited."});await refresh();
 }
 async function addEvent(e:FormEvent){
  e.preventDefault();if(!supabase||!workspace||!selected)return;setBusy(true);
  const {error}=await supabase.rpc("add_company_workspace_threat_campaign_event",{p_workspace_id:workspace.id,p_campaign_id:selected.id,p_occurred_at:new Date(eventTime).toISOString(),p_event_type:eventType,p_title:eventTitle.trim(),p_detail:eventDetail.trim(),p_source_reference:eventReference.trim(),p_confidence:eventConfidence,p_indicator_id:eventIndicator||null});
  setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}
  setEventTitle("");setEventDetail("");setEventReference("");setMessage({kind:"success",text:"Campaign timeline event recorded."});await refresh();
 }
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage threat campaigns.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;
 return <section className="section-page company-threat-campaigns">
 <style>{`.company-threat-campaigns .tc-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:17px;margin:14px 0}.company-threat-campaigns .tc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.company-threat-campaigns .tc-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.company-threat-campaigns label{display:grid;gap:6px;color:var(--text-2);font-size:11px}.company-threat-campaigns input,.company-threat-campaigns select,.company-threat-campaigns textarea{width:100%;min-width:0;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1);font:inherit}.company-threat-campaigns textarea{min-height:76px;resize:vertical}.company-threat-campaigns .tc-span{grid-column:1/-1}.company-threat-campaigns .tc-card{border:1px solid var(--border);border-radius:9px;padding:13px;text-align:left;background:var(--surface-0);color:var(--text-1);width:100%;cursor:pointer}.company-threat-campaigns .tc-card.active{border-color:var(--accent);background:var(--surface-2)}.company-threat-campaigns .tc-meta{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}.company-threat-campaigns .tc-pill{font-size:10px;border:1px solid var(--border);border-radius:20px;padding:3px 7px;color:var(--text-2)}.company-threat-campaigns .tc-timeline{display:grid;gap:10px}.company-threat-campaigns .tc-event{border-left:2px solid var(--border-strong);padding:4px 0 5px 12px}.company-threat-campaigns .tc-event small{color:var(--text-2)}.company-threat-campaigns .tc-event p{margin:5px 0 0;color:var(--text-2);font-size:12px}.company-threat-campaigns .tc-help{font-size:12px;color:var(--text-2);line-height:1.6}.company-threat-campaigns .tc-heading{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}@media(max-width:720px){.company-threat-campaigns .tc-grid,.company-threat-campaigns .tc-form{grid-template-columns:1fr}.company-threat-campaigns .tc-span{grid-column:auto}}`}</style>
 <Link className="back-link" to="/company/threat-intelligence"><ArrowLeft size={14}/> BACK TO THREAT INTELLIGENCE</Link>
 <div className="eyebrow">CYBERBREACH / PHASE 26 / THREAT ACTOR INTELLIGENCE</div>
 <h1>Threat actors & campaigns</h1>
 <p className="section-description">Build evidence-led actor profiles, group related indicators into campaigns, map ATT&CK techniques and preserve a defensible activity timeline.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-incident-empty"><h2>No company workspace yet</h2><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
 <div className="company-incident-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button className="secondary-button" type="button" onClick={()=>void refresh()}><RefreshCw size={13}/> REFRESH</button></div>
 <div className="tc-grid">
  <div className="tc-panel"><span className="eyebrow">THREAT ACTOR REGISTER</span><h2><Users size={17}/> Actor profiles · {actors.length}</h2>{actors.length===0?<p className="tc-help">No actor profiles yet. Create a profile only when there is enough evidence to justify tracking it.</p>:actors.map(a=><article className="tc-event" key={a.id}><strong>{a.name}</strong><div className="tc-meta"><span className="tc-pill">{a.actor_type.replaceAll("_"," ")}</span><span className="tc-pill">{a.confidence}% confidence</span><span className="tc-pill">{a.campaign_count} campaigns</span></div>{a.aliases.length>0&&<p className="tc-help">Aliases: {a.aliases.join(", ")}</p>}{a.summary&&<p className="tc-help">{a.summary}</p>}</article>)}</div>
  <div className="tc-panel"><span className="eyebrow">CAMPAIGN REGISTER</span><h2><Target size={17}/> Campaigns · {campaigns.length}</h2>{campaigns.length===0?<p className="tc-help">No campaigns recorded yet.</p>:campaigns.map(c=><button type="button" className={"tc-card "+(selected?.id===c.id?"active":"")} key={c.id} onClick={()=>setSelectedId(c.id)}><strong>{c.name}</strong><div className="tc-meta"><span className="tc-pill">{c.status}</span><span className="tc-pill">{c.attribution_level} attribution</span><span className="tc-pill">{c.indicator_count} IOCs</span><span className="tc-pill">{c.technique_count} techniques</span></div><small>{c.actor_name||"No actor linked"} · {c.event_count} timeline events</small></button>)}</div>
 </div>
 {canManage(workspace?.role||"")&&<div className="tc-grid">
  <div className="tc-panel"><span className="eyebrow">NEW / ACTOR PROFILE</span><h2>Create threat actor</h2><form className="tc-form" onSubmit={createActor}>
   <label>Display name<input required minLength={2} maxLength={160} value={actorName} onChange={e=>setActorName(e.target.value)} placeholder="Actor or cluster name"/></label>
   <label>Actor category<select value={actorType} onChange={e=>setActorType(e.target.value)}>{["unknown","nation_state","cybercriminal","hacktivist","insider","other"].map(v=><option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select></label>
   <label>Known aliases<input value={actorAliases} onChange={e=>setActorAliases(e.target.value)} placeholder="Comma-separated aliases"/></label>
   <label>Confidence (0–100)<input type="number" min={0} max={100} value={actorConfidence} onChange={e=>setActorConfidence(Number(e.target.value))}/></label>
   <label>Motivation<input maxLength={1000} value={actorMotivation} onChange={e=>setActorMotivation(e.target.value)} placeholder="Known or assessed motivation"/></label>
   <label>Sophistication<select value={actorSophistication} onChange={e=>setActorSophistication(e.target.value)}>{["unknown","low","moderate","high","advanced"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
   <label className="tc-span">Summary<textarea maxLength={4000} value={actorSummary} onChange={e=>setActorSummary(e.target.value)} placeholder="Document known facts, unknowns and source limitations."/></label>
   <button className="primary-button tc-span" disabled={busy||actorName.trim().length<2}><Plus size={14}/> CREATE ACTOR PROFILE</button>
  </form></div>
  <div className="tc-panel"><span className="eyebrow">NEW / CAMPAIGN</span><h2>Create campaign</h2><form className="tc-form" onSubmit={createCampaign}>
   <label>Campaign name<input required minLength={3} maxLength={180} value={campaignName} onChange={e=>setCampaignName(e.target.value)} placeholder="Descriptive campaign or cluster"/></label>
   <label>Associated actor<select value={campaignActor} onChange={e=>setCampaignActor(e.target.value)}><option value="">Unattributed / unknown</option>{actorOptions.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
   <label>Attribution assessment<select value={attribution} onChange={e=>setAttribution(e.target.value)}>{["unassessed","possible","moderate","strong"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
   <label>Confidence (0–100)<input type="number" min={0} max={100} value={campaignConfidence} onChange={e=>setCampaignConfidence(Number(e.target.value))}/></label>
   <label className="tc-span">Summary<textarea maxLength={5000} value={campaignSummary} onChange={e=>setCampaignSummary(e.target.value)} placeholder="What connects the observed activity?"/></label>
   <label className="tc-span">Assessment<textarea maxLength={5000} value={campaignAssessment} onChange={e=>setCampaignAssessment(e.target.value)} placeholder="Separate confirmed observations from working hypotheses."/></label>
   <label className="tc-span">Attribution rationale<textarea required={attribution!=="unassessed"} minLength={attribution==="unassessed"?0:20} maxLength={3000} value={attributionRationale} onChange={e=>setAttributionRationale(e.target.value)} placeholder="If attribution is assessed, explain the evidence, uncertainty and alternative explanations."/></label>
   <button className="primary-button tc-span" disabled={busy||campaignName.trim().length<3||(attribution!=="unassessed"&&(attributionRationale.trim().length<20||campaignConfidence===0))}><Plus size={14}/> CREATE CAMPAIGN</button>
  </form></div>
 </div>}
 {selected&&<div className="tc-panel">
  <div className="tc-heading"><div><span className="eyebrow">CAMPAIGN WORKBENCH</span><h2>{selected.name}</h2><p className="tc-help">{selected.summary}</p></div><div className="tc-meta"><span className="tc-pill">{selected.status}</span><span className="tc-pill">{selected.confidence}% confidence</span><span className="tc-pill">{selected.actor_name||"Attribution unassigned"}</span></div></div>
  <p className="tc-help"><strong>Assessment:</strong> {selected.assessment||"No assessment recorded."}</p><p className="tc-help"><strong>Attribution:</strong> {selected.attribution_level}. {selected.attribution_rationale||"No attribution rationale recorded."} Attribution is an analytical hypothesis, not proof of identity.</p>
  {canManage(workspace?.role||"")&&<form className="tc-panel tc-form" onSubmit={updateCampaign}>
   <h3 className="tc-span">Update campaign assessment</h3>
   <label>Status<select value={campaignStatus} onChange={e=>setCampaignStatus(e.target.value)}>{["investigating","monitoring","closed"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
   <label>Attribution level<select value={campaignAttribution} onChange={e=>setCampaignAttribution(e.target.value)}>{["unassessed","possible","moderate","strong"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
   <label>Confidence (0–100)<input type="number" min={0} max={100} value={campaignAssessmentConfidence} onChange={e=>setCampaignAssessmentConfidence(Number(e.target.value))}/></label>
   <label className="tc-span">Attribution rationale<textarea required={campaignAttribution!=="unassessed"} minLength={campaignAttribution==="unassessed"?0:20} maxLength={3000} value={campaignRationale} onChange={e=>setCampaignRationale(e.target.value)}/></label>
   <button className="primary-button tc-span" disabled={busy||(campaignAttribution!=="unassessed"&&(campaignRationale.trim().length<20||campaignAssessmentConfidence===0))}>SAVE CAMPAIGN ASSESSMENT</button>
  </form>}
  <div className="tc-grid">
   <div><h3><Link2 size={15}/> Associated indicators ({selected.indicators.length})</h3>{selected.indicators.map(i=><article className="tc-event" key={i.id}><strong>{i.indicator_type.toUpperCase()} · {i.value}</strong><div className="tc-meta"><span className="tc-pill">{i.relationship}</span><span className="tc-pill">{i.confidence}% confidence</span></div>{i.evidence_note&&<p>{i.evidence_note}</p>}</article>)}</div>
   <div><h3><Network size={15}/> ATT&CK techniques ({selected.techniques.length})</h3>{selected.techniques.map(t=><article className="tc-event" key={t.technique_id}><strong>{t.technique_id} · {t.technique_name||"Technique name not supplied"}</strong><small>{t.tactic} · {t.confidence}% confidence</small>{t.evidence_note&&<p>{t.evidence_note}</p>}</article>)}</div>
  </div>
  <h3><Clock3 size={15}/> Campaign timeline ({selected.events.length})</h3><div className="tc-timeline">{selected.events.map(e=><article className="tc-event" key={e.id}><strong>{e.title}</strong><small>{new Date(e.occurred_at).toLocaleString()} · {e.event_type} · {e.confidence}% confidence</small><p>{e.detail}</p>{e.source_reference&&<small>Source: {e.source_reference}</small>}</article>)}</div>
  {canManage(workspace?.role||"")&&<div className="tc-grid">
   <form className="tc-panel tc-form" onSubmit={linkIndicator}><h3 className="tc-span">Link existing IOC</h3><label className="tc-span">Indicator<select required value={indicatorId} onChange={e=>setIndicatorId(e.target.value)}><option value="">Select workspace IOC</option>{indicators.filter(i=>i.enabled).map(i=><option key={i.id} value={i.id}>{i.indicator_type.toUpperCase()} · {i.value}</option>)}</select></label><label>Relationship<select value={relationship} onChange={e=>setRelationship(e.target.value)}>{["associated","infrastructure","delivery","payload","callback","observed","benign_context"].map(v=><option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select></label><label>Link confidence (0–100)<input type="number" min={0} max={100} value={indicatorConfidence} onChange={e=>setIndicatorConfidence(Number(e.target.value))}/></label><label className="tc-span">Evidence note<input required minLength={8} value={indicatorNote} onChange={e=>setIndicatorNote(e.target.value)} maxLength={2000}/></label><button className="primary-button tc-span" disabled={busy||!indicatorId||indicatorNote.trim().length<8}>LINK INDICATOR</button></form>
   <form className="tc-panel tc-form" onSubmit={linkTechnique}><h3 className="tc-span">Map ATT&CK technique</h3><label>Technique ID<input required value={techniqueId} onChange={e=>setTechniqueId(e.target.value)} placeholder="T1566.001"/></label><label>Technique name<input value={techniqueName} onChange={e=>setTechniqueName(e.target.value)} maxLength={200}/></label><label>Tactic<input value={tactic} onChange={e=>setTactic(e.target.value)} maxLength={100}/></label><label>Mapping confidence (0–100)<input type="number" min={0} max={100} value={techniqueConfidence} onChange={e=>setTechniqueConfidence(Number(e.target.value))}/></label><label className="tc-span">Evidence note<input required minLength={8} value={techniqueNote} onChange={e=>setTechniqueNote(e.target.value)} maxLength={2000}/></label><button className="primary-button tc-span" disabled={busy||techniqueNote.trim().length<8||!/^T[0-9]{4}(\\.[0-9]{3})?$/.test(techniqueId.trim().toUpperCase())}>LINK TECHNIQUE</button></form>
   <form className="tc-panel tc-form tc-span" onSubmit={addEvent}><h3 className="tc-span">Add timeline observation</h3><label>Event title<input required minLength={3} maxLength={180} value={eventTitle} onChange={e=>setEventTitle(e.target.value)}/></label><label>Observed at<input type="datetime-local" required value={eventTime} onChange={e=>setEventTime(e.target.value)}/></label><label>Event type<select value={eventType} onChange={e=>setEventType(e.target.value)}>{["observation","report","infrastructure","malware","technique","assessment","other"].map(v=><option key={v} value={v}>{v}</option>)}</select></label><label>Confidence (0–100)<input type="number" min={0} max={100} value={eventConfidence} onChange={e=>setEventConfidence(Number(e.target.value))}/></label>
   <label className="tc-span">Related indicator (optional)<select value={eventIndicator} onChange={e=>setEventIndicator(e.target.value)}><option value="">No linked indicator</option>{indicators.map(i=><option key={i.id} value={i.id}>{i.indicator_type.toUpperCase()} · {i.value}</option>)}</select></label><label className="tc-span">Details<textarea value={eventDetail} onChange={e=>setEventDetail(e.target.value)} maxLength={3000}/></label><label className="tc-span">Source reference<input value={eventReference} onChange={e=>setEventReference(e.target.value)} maxLength={500}/></label><button className="primary-button tc-span" disabled={busy||eventTitle.trim().length<3}>ADD TIMELINE EVENT</button></form>
  </div>}
 </div>}
 </>}
 <div className="soc-footer"><ShieldCheck size={15}/><span>Workspace-scoped actor profiles · Evidence-linked campaigns · ATT&CK mapping · Attribution uncertainty · Audited timeline</span><Link to="/company/attack-coverage">ATT&CK COVERAGE</Link><Link to="/company/threat-cases">INVESTIGATION CASES</Link><Link to="/company/threat-correlations">CORRELATION ENGINE</Link><Link to="/company/threat-intelligence">IOC LIBRARY</Link><Link to="/company/threat-connectors">AUTOMATED FEEDS</Link><Link to="/company/attack-catalogue">ATT&CK CATALOGUE</Link></div>
 </section>;
}
