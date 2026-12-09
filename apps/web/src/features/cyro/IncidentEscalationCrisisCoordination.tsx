import{useMemo,useState}from"react";
import{Siren,ClipboardList}from"lucide-react";
import{assessCoordination,buildCrisisBrief,crisisScenarios}from"./crisisCoordination";
export default function IncidentEscalationCrisisCoordination(){
 const[scenarioId,setScenarioId]=useState(crisisScenarios[0].id);
 const[notified,setNotified]=useState<string[]>([]);
 const[factsConfirmed,setFactsConfirmed]=useState(false);
 const[ownerAssigned,setOwnerAssigned]=useState(false);
 const scenario=crisisScenarios.find(s=>s.id===scenarioId)??crisisScenarios[0];
 const review=useMemo(()=>assessCoordination(scenario,notified,factsConfirmed,ownerAssigned),[scenario,notified,factsConfirmed,ownerAssigned]);
 const brief=useMemo(()=>buildCrisisBrief(scenario,notified,factsConfirmed,ownerAssigned),[scenario,notified,factsConfirmed,ownerAssigned]);
 function choose(id:string){setScenarioId(id);setNotified([]);setFactsConfirmed(false);setOwnerAssigned(false);}
 function toggle(id:string){setNotified(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 return <section className="incident-crisis-coordination" aria-labelledby="crisis-coordination-title">
 <div className="crisis-coordination-heading"><div><span className="eyebrow"><Siren size={13}/> 33 / INCIDENT ESCALATION & CRISIS COORDINATION</span><h3 id="crisis-coordination-title">Coordinate the response. Keep the message disciplined.</h3></div><span className="adaptive-account-state">{review.complete?"READY FOR REVIEW":"CHECKLIST INCOMPLETE"}</span></div>
 <p>Practise incident coordination using fictional scenarios. Track local stakeholder acknowledgements and prepare a factual internal brief without sending notifications.</p>
 <label className="crisis-scenario-picker">SCENARIO<select value={scenarioId} onChange={e=>choose(e.target.value)}>{crisisScenarios.map(s=><option key={s.id} value={s.id}>{s.id} · {s.title}</option>)}</select></label>
 <article className="crisis-scenario-summary"><span>PRIORITY · {scenario.priority}</span><strong>{scenario.title}</strong><p>{scenario.summary}</p><p>{scenario.impact}</p></article>
 <div className="crisis-coordination-checks"><label><input type="checkbox" checked={factsConfirmed} onChange={e=>setFactsConfirmed(e.target.checked)}/> Known facts and unknowns documented</label><label><input type="checkbox" checked={ownerAssigned} onChange={e=>setOwnerAssigned(e.target.checked)}/> Incident owner assigned</label></div>
 <div className="crisis-stakeholders"><strong>STAKEHOLDER COORDINATION</strong>{scenario.stakeholders.map(s=><label key={s.id}><input type="checkbox" checked={notified.includes(s.id)} onChange={()=>toggle(s.id)}/><span><b>{s.name}</b><small>{s.purpose}</small></span></label>)}</div>
 <div className="crisis-readiness"><span>COORDINATION READINESS</span><strong>{review.checks.filter(c=>c.complete).length}/{review.checks.length} checks complete</strong>{review.outstanding.map(x=><small key={x}>Outstanding: {x}</small>)}</div>
 <details className="crisis-brief-preview"><summary><ClipboardList size={12}/> PREVIEW INTERNAL BRIEF</summary><pre>{brief}</pre></details>
 <small>Checkboxes are simulation markers, not actual notifications or approvals. Use established incident command, privacy, legal and communications procedures in real incidents.</small>
 </section>;
}
