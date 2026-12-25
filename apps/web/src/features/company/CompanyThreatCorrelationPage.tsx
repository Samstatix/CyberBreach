import {useCallback,useEffect,useMemo,useState} from "react";
import type {CSSProperties} from "react";
import {Activity,ArrowLeft,CheckCircle2,Filter,RefreshCw,ShieldAlert,ShieldCheck,Workflow,XCircle} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Workspace={id:string;name:string;role:string};
type Correlation={id:string;correlation_type:"shared_indicator_across_campaigns"|"shared_hash_across_cases";correlation_key:string;title:string;summary:string;confidence:number;evidence:Record<string,unknown>;status:"new"|"reviewed"|"dismissed";is_current:boolean;first_detected_at:string;last_detected_at:string;reviewed_at:string|null};
type Message={kind:"success"|"error";text:string};
const canWrite=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);
const panel:CSSProperties={border:"1px solid var(--border-subtle,#344054)",borderRadius:14,padding:18,background:"var(--surface-1,rgba(16,24,40,.72))"};
const field:CSSProperties={padding:"10px 12px",borderRadius:9,border:"1px solid var(--border-subtle,#344054)",background:"var(--surface-2,#101828)",color:"inherit"};
const button:CSSProperties={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,padding:"9px 13px",borderRadius:9,border:"1px solid var(--border-subtle,#475467)",background:"var(--surface-2,#1d2939)",color:"inherit",cursor:"pointer",fontWeight:700};
const pill:CSSProperties={display:"inline-flex",padding:"4px 8px",borderRadius:99,border:"1px solid var(--border-subtle,#475467)",fontSize:11,textTransform:"uppercase",letterSpacing:".04em"};
function evidenceLines(item:Correlation){
 const e=item.evidence||{};
 if(item.correlation_type==="shared_indicator_across_campaigns"){
  const campaigns=Array.isArray(e.campaigns)?e.campaigns as Record<string,unknown>[]:[];
  return <><p style={{margin:"4px 0"}}><strong>{String(e.indicator_type||"Indicator").toUpperCase()}:</strong> {String(e.indicator_value||"")}</p><p style={{margin:"4px 0",opacity:.75}}>{campaigns.length} linked campaigns</p><ul style={{margin:"4px 0",paddingLeft:20}}>{campaigns.map((c,i)=><li key={String(c.campaign_id||i)}>{String(c.campaign_name||"Unnamed campaign")} · {String(c.relationship||"associated")} · {String(c.link_confidence||0)}% link confidence</li>)}</ul></>;
 }
 const cases=Array.isArray(e.cases)?e.cases as Record<string,unknown>[]:[];
 return <><p style={{margin:"4px 0",overflowWrap:"anywhere"}}><strong>SHA-256:</strong> {String(e.sha256||"")}</p><p style={{margin:"4px 0",opacity:.75}}>{cases.length} linked cases</p><ul style={{margin:"4px 0",paddingLeft:20}}>{cases.map((c,i)=><li key={String(c.case_id||i)}>{String(c.case_title||"Untitled case")} · {String(c.reliability||"unverified")} reliability · {String(c.evidence_confidence||0)}% confidence</li>)}</ul></>;
}
export default function CompanyThreatCorrelationPage(){
 const {user,loading}=useAuth();const [workspaces,setWorkspaces]=useState<Workspace[]>([]);const [workspaceId,setWorkspaceId]=useState("");
 const [items,setItems]=useState<Correlation[]>([]);const [filter,setFilter]=useState("current");const [busy,setBusy]=useState(false);const [message,setMessage]=useState<Message|null>(null);
 const workspace=workspaces.find(w=>w.id===workspaceId);const writable=canWrite(workspace?.role||"");
 const loadWorkspaces=useCallback(async()=>{if(!supabase||!user)return;const {data,error}=await supabase.rpc("get_my_company_workspaces");if(error){setMessage({kind:"error",text:error.message});return;}const rows=(data||[]) as Workspace[];setWorkspaces(rows);setWorkspaceId(old=>rows.some(w=>w.id===old)?old:rows[0]?.id||"");},[user]);
 const load=useCallback(async()=>{if(!supabase||!workspace)return;const {data,error}=await supabase.rpc("get_company_workspace_threat_correlations",{p_workspace_id:workspace.id});if(error){setMessage({kind:"error",text:error.message});return;}setItems((data||[]) as Correlation[]);},[workspace]);
 useEffect(()=>{void loadWorkspaces();},[loadWorkspaces]);useEffect(()=>{void load();},[load]);
 const visible=useMemo(()=>items.filter(x=>filter==="all"||(filter==="current"?x.is_current:filter==="historical"?!x.is_current:x.status===filter)),[items,filter]);
 const counts=useMemo(()=>({current:items.filter(x=>x.is_current).length,new:items.filter(x=>x.status==="new"&&x.is_current).length,reviewed:items.filter(x=>x.status==="reviewed").length,dismissed:items.filter(x=>x.status==="dismissed").length}),[items]);
 async function refresh(){if(!supabase||!workspace)return;setBusy(true);setMessage(null);const {data,error}=await supabase.rpc("refresh_company_workspace_threat_correlations",{p_workspace_id:workspace.id});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:"Correlation scan completed. "+String(data??0)+" findings inserted or refreshed."});await load();}
 async function review(item:Correlation,status:"reviewed"|"dismissed"|"new"){if(!supabase||!workspace)return;setBusy(true);setMessage(null);const {error}=await supabase.rpc("review_company_workspace_threat_correlation",{p_workspace_id:workspace.id,p_correlation_id:item.id,p_status:status});setBusy(false);if(error){setMessage({kind:"error",text:error.message});return;}setMessage({kind:"success",text:"Finding status updated and audited."});await load();}
 if(loading)return <section className="soc-page"><p>CONNECTING TO CYBERBREACH...</p></section>;
 return <section className="soc-page" style={{display:"grid",gap:18}}>
  <header className="soc-header"><div><div className="soc-kicker">THREAT INTELLIGENCE / CORRELATION</div><h1><Workflow size={25}/> Intelligence correlation</h1><p>Find repeated indicators and file hashes across campaigns and investigations. Every result includes its evidence and scoring method.</p></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><Link to="/company/threat-actors" style={button}><ArrowLeft size={15}/> CAMPAIGNS</Link><button style={button} onClick={()=>void refresh()} disabled={!writable||busy}><RefreshCw size={15}/> {busy?"SCANNING…":"RUN CORRELATION"}</button></div></header>
  <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}><label style={{display:"grid",gap:5,fontSize:12,fontWeight:700}}>WORKSPACE<select style={field} value={workspaceId} onChange={e=>setWorkspaceId(e.target.value)}>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><span style={pill}>{workspace?.role||"NO WORKSPACE"}</span></div>
  {message&&<div role="status" style={{...panel,borderColor:message.kind==="error"?"#d92d20":"#12b76a"}}>{message.text}</div>}
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>{[["CURRENT FINDINGS",counts.current],["NEW TO REVIEW",counts.new],["REVIEWED",counts.reviewed],["DISMISSED",counts.dismissed]].map(([k,v])=><div key={k} style={panel}><small style={{opacity:.7}}>{k}</small><div style={{fontSize:27,fontWeight:800,marginTop:6}}>{v}</div></div>)}</div>
  <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><Filter size={16}/><strong>Filter findings</strong><select style={field} value={filter} onChange={e=>setFilter(e.target.value)}><option value="current">Current</option><option value="new">New</option><option value="reviewed">Reviewed</option><option value="dismissed">Dismissed</option><option value="historical">Historical / no longer detected</option><option value="all">All findings</option></select><span style={{opacity:.65,fontSize:12}}>{visible.length} shown</span></div>
  <div style={{display:"grid",gap:12}}>{visible.map(item=><article key={item.id} style={{...panel,display:"grid",gap:10}}>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div style={{display:"grid",gap:6}}><div style={{display:"flex",gap:6,flexWrap:"wrap"}}><span style={pill}>{item.correlation_type==="shared_indicator_across_campaigns"?"SHARED INDICATOR":"SHARED FILE HASH"}</span><span style={pill}>{item.status}</span><span style={pill}>{item.is_current?"CURRENT":"NOT DETECTED IN LATEST SCAN"}</span></div><h2 style={{fontSize:18,margin:0}}>{item.title}</h2></div><div style={{textAlign:"right"}}><div style={{fontSize:24,fontWeight:800}}>{item.confidence}%</div><small style={{opacity:.65}}>Heuristic score</small></div></div>
   <p style={{margin:0,lineHeight:1.55}}>{item.summary}</p><div style={{padding:12,borderRadius:9,background:"var(--surface-2,rgba(16,24,40,.5))"}}><strong style={{fontSize:12}}>SUPPORTING EVIDENCE</strong>{evidenceLines(item)}</div>
   <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}><small style={{opacity:.65,marginRight:"auto"}}>Last detected: {new Date(item.last_detected_at).toLocaleString()}</small>{writable&&<><button style={button} disabled={busy||item.status==="reviewed"} onClick={()=>void review(item,"reviewed")}><CheckCircle2 size={14}/> MARK REVIEWED</button><button style={button} disabled={busy||item.status==="dismissed"} onClick={()=>void review(item,"dismissed")}><XCircle size={14}/> DISMISS</button>{item.status!=="new"&&<button style={button} disabled={busy} onClick={()=>void review(item,"new")}><Activity size={14}/> REOPEN</button>}</>}</div>
  </article>)}{!visible.length&&<div style={panel}><ShieldAlert size={22}/><h3>No findings in this view</h3><p style={{opacity:.7}}>Run correlation after threat campaigns and investigation evidence have been linked. The engine currently checks shared enabled indicators across campaigns and repeated SHA-256 hashes across cases.</p></div>}</div>
  <footer className="soc-footer"><ShieldCheck size={15}/><span>Deterministic correlation · Explainable evidence · Workspace isolation · Human review required</span><Link to="/company/threat-cases">INVESTIGATION CASES</Link><Link to="/company/threat-intelligence">IOC LIBRARY</Link></footer>
 </section>;
}
