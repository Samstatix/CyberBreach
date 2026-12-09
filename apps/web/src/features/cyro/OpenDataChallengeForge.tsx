import{useMemo,useState}from"react";
import{Database,Flag,ExternalLink,ChevronDown}from"lucide-react";
import{advancedChallenges,challengeSources}from"./advancedChallengeCatalog";
export default function OpenDataChallengeForge(){
 const[active,setActive]=useState(advancedChallenges[0].id);
 const[hint,setHint]=useState(0);
 const[filter,setFilter]=useState("all");
 const challenge=advancedChallenges.find(c=>c.id===active)??advancedChallenges[0];
 const visible=useMemo(()=>advancedChallenges.filter(c=>filter==="all"||c.difficulty===filter),[filter]);
 function select(id:string){setActive(id);setHint(0);}
 return <section className="open-data-challenge-forge" aria-labelledby="open-data-forge-title">
 <div className="open-data-forge-heading"><div><span className="eyebrow"><Flag size={13}/> 35 / OPEN-DATA ADVANCED CHALLENGE FORGE</span><h3 id="open-data-forge-title">Investigate real-world evidence. Earn defensible findings.</h3></div><span className="adaptive-account-state">{advancedChallenges.length} CHALLENGES</span></div>
 <p>Original CyberBreach investigations built around public cybersecurity datasets and clearly credited sources. External platform challenges are linked, never copied.</p>
 <div className="open-data-forge-controls"><label>DIFFICULTY<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All difficulties</option><option value="Hard">Hard</option><option value="Expert">Expert</option><option value="Master">Master</option></select></label><label>CHALLENGE<select value={active} onChange={e=>select(e.target.value)}>{visible.map(c=><option key={c.id} value={c.id}>{c.id} · {c.title}</option>)}</select></label></div>
 {visible.length===0?<p>No challenges in this difficulty filter.</p>:<article className="open-data-challenge-detail">
 <div className="open-data-challenge-title"><span>{challenge.id} · {challenge.category}</span><strong>{challenge.title}</strong><em>{challenge.difficulty} · {challenge.estimatedMinutes} min</em></div>
 <p>{challenge.briefing}</p>
 <div className="open-data-challenge-source"><Database size={13}/><div><b>DATASET / EVIDENCE SOURCE</b><span>{challenge.dataset}</span><a href={challenge.source.url} target="_blank" rel="noreferrer">{challenge.source.name} <ExternalLink size={10}/></a><small>Credit: {challenge.source.credit} · {challenge.source.license}</small></div></div>
 <div className="open-data-challenge-section"><b>YOUR OBJECTIVES</b><ol>{challenge.objectives.map((o,i)=><li key={i}>{o}</li>)}</ol></div>
 <div className="open-data-challenge-section"><b>REQUIRED DELIVERABLES</b><ul>{challenge.deliverables.map(d=><li key={d}>{d}</li>)}</ul></div>
 <div className="open-data-challenge-hints"><button type="button" onClick={()=>setHint(n=>Math.min(n+1,challenge.hints.length))} disabled={hint>=challenge.hints.length}><ChevronDown size={12}/> Reveal hint {Math.min(hint+1,challenge.hints.length)} / {challenge.hints.length}</button>{challenge.hints.slice(0,hint).map((h,i)=><p key={i}>Hint {i+1}: {h}</p>)}</div>
 <div className="open-data-challenge-section"><b>SCORING RUBRIC</b><ul><li>40% evidence quality and source traceability</li><li>25% correlation and technical reasoning</li><li>20% alternative hypotheses and uncertainty</li><li>15% remediation and communication quality</li></ul></div>
 </article>}
 <div className="open-data-source-directory"><b>FREE DATA & EXTERNAL TRAINING SOURCES</b>{challengeSources.map(s=><div key={s.name}><a href={s.url} target="_blank" rel="noreferrer">{s.name} <ExternalLink size={10}/></a><small>{s.credit} · {s.license}</small></div>)}</div>
 <small>Dataset records are not bundled here unless the source licence explicitly permits redistribution. Large PCAPs and logs should be downloaded from the original publisher and analysed in an isolated lab. No live targets, malware execution or outbound IOC connections are required.</small>
 </section>;
}
