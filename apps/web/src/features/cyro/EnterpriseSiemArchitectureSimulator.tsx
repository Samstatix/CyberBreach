import{useMemo,useState}from"react";
import{Network,Workflow}from"lucide-react";
import{architectureStages,assessArchitecture,telemetrySources}from"./siemArchitecture";
export default function EnterpriseSiemArchitectureSimulator(){
 const[selected,setSelected]=useState<string[]>(["identity","endpoint","cloud"]);
 const result=useMemo(()=>assessArchitecture(selected),[selected]);
 function toggle(id:string){setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 return <section className="enterprise-siem-architecture" aria-labelledby="enterprise-siem-title">
 <div className="enterprise-siem-heading"><div><span className="eyebrow"><Network size={13}/> 30 / ENTERPRISE SIEM ARCHITECTURE</span><h3 id="enterprise-siem-title">Design the telemetry path before tuning detections.</h3></div><span className="adaptive-account-state">{result.coverage}% SOURCE COVERAGE</span></div>
 <p>Select the synthetic telemetry sources an organisation plans to onboard. Explore how each source contributes to a centralised security operations pipeline.</p>
 <div className="enterprise-siem-source-grid">{telemetrySources.map(s=><label key={s.id} className={selected.includes(s.id)?"selected":""}><input type="checkbox" checked={selected.includes(s.id)} onChange={()=>toggle(s.id)}/><strong>{s.name}</strong><span>{s.description}</span><small>{s.feeds.join(" · ")}</small></label>)}</div>
 <div className="enterprise-siem-pipeline" aria-label="Illustrative SIEM pipeline">{architectureStages.map((stage,i)=><div key={stage}><span>{String(i+1).padStart(2,"0")}</span><strong>{stage}</strong>{i<architectureStages.length-1&&<Workflow size={12}/>}</div>)}</div>
 <div className="enterprise-siem-assessment"><div><span>SELECTED SOURCES</span><strong>{result.enabled.length}/{telemetrySources.length}</strong></div><div><span>ILLUSTRATIVE FEED TYPES</span><strong>{result.feedCount}</strong></div><div><span>COVERAGE PROFILE</span><strong>{result.maturity}</strong></div></div>
 <div className="enterprise-siem-gaps"><strong>ONBOARDING GAPS</strong>{result.gaps.length?result.gaps.map(g=><span key={g}>{g}</span>):<span>All listed source categories selected.</span>}</div>
 <small>This is a conceptual architecture exercise. It does not connect data sources, estimate throughput or storage costs, validate vendor compatibility, or deploy a SIEM.</small>
 </section>;
}
