import {useCallback,useEffect,useState} from "react";
import type {FormEvent} from "react";
import {ArrowLeft,Plus,RefreshCw,ShieldCheck,ToggleLeft,ToggleRight} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";
type Workspace={id:string;name:string;role:string};
type Rule={id:string;name:string;description:string;category:string;severity:string;conditions:Record<string,unknown>;enabled:boolean;created_at:string;match_count:number};
type Message={kind:"success"|"error";text:string};
const canManage=(r:string)=>["owner","admin","security_lead"].includes(r);
const categories=["malware","suspicious-login","phishing","data-exfiltration","endpoint","network","cloud","identity","policy","other"];
export default function CompanyDetectionRulesPage(){
 const {user,loading}=useAuth();const [workspaces,setWorkspaces]=useState<Workspace[]>([]);const [workspaceId,setWorkspaceId]=useState("");const [rules,setRules]=useState<Rule[]>([]);
 const [name,setName]=useState("");const [description,setDescription]=useState("");const [category,setCategory]=useState("malware");const [severity,setSeverity]=useState("p2");const [conditions,setConditions]=useState('{"severity_in":["p1","p2"]}');
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState<Message|null>(null);
 const workspace=workspaces.find(w=>w.id===workspaceId)||workspaces[0];
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(v=>rows.some(w=>w.id===v)?v:rows[0]?.id||"");},[user]);
 const load=useCallback(async()=>{if(!supabase||!workspace)return;const {data,error}=await supabase.rpc("get_company_workspace_detection_rules",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setRules((data||[]) as Rule[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);useEffect(()=>{void load();},[load]);
 async function create(e:FormEvent){e.preventDefault();if(!supabase||!workspace)return;let parsed:Record<string,unknown>;try{parsed=JSON.parse(conditions);if(!parsed||Array.isArray(parsed)||typeof parsed!=="object")throw new Error("Conditions must be a JSON object.");}catch(err){setMessage({kind:"error",text:err instanceof Error?err.message:"Invalid conditions"});return;}setBusy(true);const {error}=await supabase.rpc("create_company_workspace_detection_rule",{p_workspace_id:workspace.id,p_name:name.trim(),p_description:description.trim(),p_category:category,p_severity:severity,p_conditions:parsed});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setName("");setDescription("");setMessage({kind:"success",text:"Detection rule created. New matching events will generate SOC alerts."});await load();}
 async function toggle(rule:Rule){if(!supabase||!workspace)return;setBusy(true);const {error}=await supabase.rpc("set_company_workspace_detection_rule_enabled",{p_workspace_id:workspace.id,p_rule_id:rule.id,p_enabled:!rule.enabled});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:rule.enabled?"Detection rule disabled.":"Detection rule enabled."});await load();}
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to manage detection rules.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;
 return <section className="section-page company-detection-rules">
 <style>{`.company-detection-rules .rule-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:17px;margin:14px 0}.company-detection-rules .rule-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}.company-detection-rules label{display:grid;gap:6px;font-size:11px;color:var(--text-2)}.company-detection-rules input,.company-detection-rules select,.company-detection-rules textarea{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-detection-rules textarea{min-height:120px;font-family:monospace;font-size:12px}.company-detection-rules .rule-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--border)}.company-detection-rules .rule-row small{display:block;color:var(--text-2);margin-top:4px}.company-detection-rules .rule-help{color:var(--text-2);font-size:12px;line-height:1.6}@media(max-width:700px){.company-detection-rules .rule-form{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link><div className="eyebrow">CYBERBREACH / SECURITY OPERATIONS / PHASE 88</div><h1>Detection rules engine</h1><p className="section-description">Create deterministic rules that evaluate incoming SIEM and EDR events and automatically raise alerts in the SOC queue.</p>
 {message&&<div className={"company-message "+message.kind} role="status">{message.text}</div>}
 {workspaces.length===0?<div className="company-incident-empty"><h2>No company workspace yet</h2><Link className="primary-button" to="/company">OPEN COMPANY WORKSPACE</Link></div>:<>
 <div className="company-incident-toolbar"><label>WORKSPACE<select value={workspace?.id||""} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name} · {w.role}</option>)}</select></label><button className="secondary-button" type="button" onClick={()=>void load()}><RefreshCw size={13}/> REFRESH</button></div>
 {canManage(workspace?.role||"")&&<div className="rule-panel"><span className="eyebrow">CREATE DETECTION RULE</span><h2>Rule definition</h2><form className="rule-form" onSubmit={create}>
 <label>Rule name<input required minLength={3} maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="High-severity malware on endpoints"/></label>
 <label>Alert category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c} value={c}>{c.replaceAll("-"," ")}</option>)}</select></label>
 <label>Alert severity<select value={severity} onChange={e=>setSeverity(e.target.value)}>{["p1","p2","p3","p4"].map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label>
 <label style={{gridColumn:"1 / -1"}}>Description<input maxLength={1000} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What should analysts investigate?"/></label>
 <label style={{gridColumn:"1 / -1"}}>Conditions JSON<textarea value={conditions} onChange={e=>setConditions(e.target.value)} spellCheck={false}/></label>
 <div className="rule-help" style={{gridColumn:"1 / -1"}}>All supplied conditions must match. Allowed keys: severity_in, event_type_in, asset_tag_contains, title_contains, description_contains. No scripts or SQL are evaluated.</div>
 <button className="primary-button" disabled={busy||name.trim().length<3}><Plus size={14}/> CREATE RULE</button></form></div>}
 <div className="rule-panel"><span className="eyebrow">RULE LIBRARY</span><h2>Configured rules</h2>{rules.length===0?<p className="rule-help">No detection rules configured.</p>:rules.map(r=><div className="rule-row" key={r.id}><div><strong>{r.name}</strong><small>{r.category.toUpperCase()} · {r.severity.toUpperCase()} · {r.match_count} matches · {r.enabled?"Enabled":"Disabled"}</small><small>{JSON.stringify(r.conditions)}</small></div>{canManage(workspace?.role||"")&&<button className="secondary-button" type="button" disabled={busy} onClick={()=>void toggle(r)}>{r.enabled?<ToggleRight size={14}/>:<ToggleLeft size={14}/>} {r.enabled?"DISABLE":"ENABLE"}</button>}</div>)}</div>
 <div className="rule-panel"><span className="eyebrow">HOW IT WORKS</span><p className="rule-help">Every newly accepted event is evaluated against enabled rules in its workspace. Matching rules create auditable SOC alerts and match records. Analysts triage alerts in the existing <Link to="/company/alerts">SOC alert queue</Link>.</p></div>
 </>}
 <div className="soc-footer"><ShieldCheck size={15}/><span>Allow-listed conditions · Tenant isolation · Automatic SOC alert creation · Auditable rule matches</span><Link to="/company/alerts">SOC ALERT QUEUE</Link><Link to="/company/edr-integrations">EDR INTEGRATIONS</Link></div>
 </section>;
}
