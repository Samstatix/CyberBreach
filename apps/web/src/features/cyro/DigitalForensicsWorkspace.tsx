import{useEffect,useMemo,useState}from"react";
import{FileSearch,GitBranch}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{custodyStages,getForensicArtifacts}from"./digitalForensics";
type Props={scenario:GuardianPerspectiveScenario};
export default function DigitalForensicsWorkspace({scenario}:Props){
 const artifacts=useMemo(()=>getForensicArtifacts(scenario.id),[scenario.id]);
 const[active,setActive]=useState(0);
 const[reviewed,setReviewed]=useState<string[]>([]);
 const[notes,setNotes]=useState<Record<string,string>>({});
 useEffect(()=>{setActive(0);setReviewed([]);setNotes({});},[scenario.id]);
 const steps=custodyStages;
 const current=steps[active];
 function toggle(id:string){setReviewed(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 return <section className="digital-forensics-workspace" aria-labelledby="digital-forensics-title">
 <div className="digital-forensics-heading"><div><span className="eyebrow"><FileSearch size={13}/> 22 / DIGITAL FORENSICS WORKSPACE</span><h3 id="digital-forensics-title">Preserve first. Analyse a verified copy.</h3></div><span className="adaptive-account-state">{reviewed.length}/{artifacts.length+steps.length} REVIEWED</span></div>
 <p>Work with fictional evidence descriptions and a chain-of-custody learning checklist. No real files are acquired, hashed, uploaded or modified.</p>
 <div className="digital-forensics-artifacts">{artifacts.map(a=><article key={a.id}><span>{a.artifactType.toUpperCase()}</span><h4>{a.name}</h4><div><b>Source</b><p>{a.source}</p></div><div><b>Relevance</b><p>{a.scenarioRelevance}</p></div><div><b>Preservation concern</b><p>{a.preservationConcern}</p></div><div><b>Metadata to record</b><p>{a.expectedMetadata}</p></div><label><input type="checkbox" checked={reviewed.includes(a.id)} onChange={()=>toggle(a.id)}/> Mark artifact guidance reviewed</label></article>)}</div>
 <div className="digital-forensics-custody"><div className="digital-forensics-tabs">{steps.map((s,i)=><button key={s.id} type="button" className={active===i?"active":""} aria-pressed={active===i} onClick={()=>setActive(i)}>{String(i+1).padStart(2,"0")} · {s.stage}</button>)}</div>
 <article aria-live="polite"><span>CHAIN OF CUSTODY · STEP {active+1}/{steps.length}</span><h4>{current.stage}</h4><p>{current.purpose}</p><div><b>Required record</b><p>{current.requiredRecord}</p></div><div className="digital-forensics-warning"><b>Handling warning</b><p>{current.warning}</p></div><label><input type="checkbox" checked={reviewed.includes(current.id)} onChange={()=>toggle(current.id)}/> Mark custody step reviewed</label><label className="digital-forensics-note">LOCAL REFLECTION<textarea rows={2} maxLength={180} value={notes[current.id]??""} onChange={e=>setNotes(old=>({...old,[current.id]:e.target.value}))} placeholder="Optional note about the record needed."/></label></article>
 <div className="digital-forensics-nav"><button type="button" disabled={active===0} onClick={()=>setActive(i=>Math.max(0,i-1))}>PREVIOUS</button><button type="button" disabled={active===steps.length-1} onClick={()=>setActive(i=>Math.min(steps.length-1,i+1))}>NEXT</button></div></div>
 <small>Forensic practice only. Do not acquire or inspect real devices, accounts or datasets without formal authority and approved procedures. Notes and review markers remain local to this page session.</small>
 </section>;
}
