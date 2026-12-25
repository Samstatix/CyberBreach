import {useCallback,useEffect,useState} from "react";
import {ArrowLeft,BookOpen,ExternalLink,RefreshCw,Search,ShieldCheck} from "lucide-react";
import {Link} from "react-router-dom";
import {useAuth} from "../auth/AuthProvider";
import {supabase} from "../../lib/supabase";

type Technique={technique_id:string;name:string;description:string;tactics:string[];platforms:string[];data_sources:string[];detection_guidance:string;url:string;parent_technique_id:string|null;is_subtechnique:boolean;deprecated:boolean;revoked:boolean;catalogue_version:string};
const tactics=["initial-access","execution","persistence","privilege-escalation","defense-evasion","credential-access","discovery","lateral-movement","collection","command-and-control","exfiltration","impact"];
export default function CompanyAttackCataloguePage(){
 const {user,loading}=useAuth();
 const [items,setItems]=useState<Technique[]>([]);
 const [search,setSearch]=useState("");
 const [tactic,setTactic]=useState("");
 const [selected,setSelected]=useState<Technique|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!user)return;
  setBusy(true);setError("");
  const {data,error}=await supabase.rpc("get_company_attack_technique_catalog",{p_search:search.trim(),p_tactic:tactic,p_limit:200});
  setBusy(false);
  if(error){setError(error.message);return;}
  const rows=(data||[]) as Technique[];setItems(rows);
  setSelected(v=>v?rows.find(x=>x.technique_id===v.technique_id)||null:rows[0]||null);
 },[user,search,tactic]);
 useEffect(()=>{void load();},[load]);
 if(loading)return <section className="section-page"><p>Loading account…</p></section>;
 if(!user)return <section className="section-page"><Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY</Link><h1>Sign in to access the ATT&CK catalogue.</h1><Link className="primary-button" to="/account">SIGN IN</Link></section>;
 if(!supabase)return <section className="section-page"><h1>Company services unavailable</h1></section>;
 return <section className="section-page company-attack-catalogue">
 <style>{`.company-attack-catalogue .attack-layout{display:grid;grid-template-columns:minmax(280px,.85fr) minmax(0,1.15fr);gap:12px;margin-top:16px}.company-attack-catalogue .attack-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:15px}.company-attack-catalogue .attack-list{max-height:690px;overflow:auto}.company-attack-catalogue .attack-item{display:block;width:100%;text-align:left;padding:11px;border:1px solid transparent;border-bottom-color:var(--border);background:transparent;color:var(--text-1);cursor:pointer}.company-attack-catalogue .attack-item.active{border-color:var(--border);background:var(--surface-2);border-radius:8px}.company-attack-catalogue .attack-item small{display:block;color:var(--text-2);font-size:10px;margin-top:4px}.company-attack-catalogue input,.company-attack-catalogue select{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}.company-attack-catalogue .attack-search{display:grid;grid-template-columns:1fr 170px;gap:8px;margin:12px 0}.company-attack-catalogue .attack-tags{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}.company-attack-catalogue .attack-tag{border:1px solid var(--border);border-radius:20px;padding:4px 8px;font-size:10px;color:var(--text-2)}.company-attack-catalogue .attack-muted{font-size:11px;color:var(--text-2);line-height:1.7}.company-attack-catalogue .attack-detail{white-space:pre-wrap;line-height:1.7;font-size:13px}.company-attack-catalogue .attack-result{font-size:11px;color:var(--text-2);margin-bottom:8px}@media(max-width:760px){.company-attack-catalogue .attack-layout{grid-template-columns:1fr}.company-attack-catalogue .attack-search{grid-template-columns:1fr}}`}</style>
 <Link className="back-link" to="/company"><ArrowLeft size={14}/> BACK TO COMPANY WORKSPACE</Link>
 <div className="eyebrow">CYBERBREACH / KNOWLEDGE BASE / PHASE 103</div>
 <h1>MITRE ATT&CK reference catalogue</h1>
 <p className="section-description">Search a curated Enterprise ATT&CK starter catalogue, explore tactics and review detection guidance. Technique IDs used in new analyst assessments are validated against this catalogue.</p>
 <div className="attack-panel">
  <div className="attack-search"><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")void load();}} placeholder="Search ID, technique name or description…"/><select value={tactic} onChange={e=>setTactic(e.target.value)}><option value="">All tactics</option>{tactics.map(x=><option key={x} value={x}>{x.replaceAll("-"," ")}</option>)}</select></div>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}><span className="attack-result">{items.length} matching techniques · curated-2026-12 starter subset</span><button className="secondary-button" type="button" disabled={busy} onClick={()=>void load()}><RefreshCw size={13}/> SEARCH</button></div>
 </div>
 {error&&<div className="company-message error" role="alert">{error}</div>}
 <div className="attack-layout">
  <section className="attack-panel attack-list">
   <span className="eyebrow">TECHNIQUE INDEX</span>
   {!items.length?<p className="attack-muted">No matching techniques. Try another keyword or tactic.</p>:items.map(x=><button type="button" key={x.technique_id} className={"attack-item "+(selected?.technique_id===x.technique_id?"active":"")} onClick={()=>setSelected(x)}>
    <strong>{x.technique_id}</strong> · {x.name}<small>{x.tactics.join(", ")} {x.is_subtechnique?"· SUB-TECHNIQUE":""}</small>
   </button>)}
  </section>
  <section className="attack-panel">
   {selected?<><span className="eyebrow">TECHNIQUE DETAILS</span><h2>{selected.name}</h2><div className="attack-tags"><span className="attack-tag">{selected.technique_id}</span>{selected.tactics.map(x=><span className="attack-tag" key={x}>{x}</span>)}{selected.is_subtechnique&&<span className="attack-tag">Sub-technique of {selected.parent_technique_id}</span>}</div>
    <h3>Description</h3><p className="attack-detail">{selected.description}</p>
    <h3>Platforms</h3><div className="attack-tags">{selected.platforms.map(x=><span className="attack-tag" key={x}>{x}</span>)}</div>
    <h3>Data sources</h3><div className="attack-tags">{selected.data_sources.map(x=><span className="attack-tag" key={x}>{x}</span>)}</div>
    <h3>Detection guidance</h3><p className="attack-detail">{selected.detection_guidance||"No detection guidance supplied in this curated record."}</p>
    <p className="attack-muted">Catalogue version: {selected.catalogue_version}</p>
    <a className="secondary-button" href={selected.url} target="_blank" rel="noreferrer">OPEN MITRE ATT&CK REFERENCE <ExternalLink size={13}/></a>
   </>:<p className="attack-muted">Select a technique to inspect its reference details.</p>}
  </section>
 </div>
 <div className="soc-footer"><ShieldCheck size={15}/><span>Catalogue-backed technique validation · Tactic filters · Sub-technique relationships · Curated starter data</span><Link to="/company/threat-fusion">THREAT FUSION</Link><Link to="/company/threat-intelligence">IOC LIBRARY</Link></div>
 </section>;
}
