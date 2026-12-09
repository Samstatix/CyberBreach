import{useMemo,useState}from"react";
import{ActivitySquare,Users}from"lucide-react";
import{assessUeba,uebaEntities}from"./uebaAnalytics";
export default function UebaBehaviourAnalytics(){
 const[threshold,setThreshold]=useState(2);
 const[entityId,setEntityId]=useState("all");
 const results=useMemo(()=>assessUeba(uebaEntities,threshold),[threshold]);
 const visible=results.filter(e=>entityId==="all"||e.id===entityId);
 const flagged=results.filter(e=>e.flagged>0).length;
 return <section className="ueba-behaviour-analytics" aria-labelledby="ueba-title">
 <div className="ueba-heading"><div><span className="eyebrow"><ActivitySquare size={13}/> 32 / UEBA BEHAVIOUR ANALYTICS</span><h3 id="ueba-title">Compare activity with an entity's own baseline.</h3></div><span className="adaptive-account-state">{flagged}/{results.length} NEED REVIEW</span></div>
 <p>Explore fabricated user and service-account behaviour indicators. Adjust the deviation threshold and inspect which signals deserve contextual review.</p>
 <div className="ueba-controls"><label>DEVIATION THRESHOLD <strong>{threshold.toFixed(1)}× BASELINE</strong><input type="range" min="1.2" max="4" step="0.1" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/><span>1.2× · MORE SENSITIVE <span>4.0× · LESS SENSITIVE</span></span></label><label>ENTITY<select value={entityId} onChange={e=>setEntityId(e.target.value)}><option value="all">All entities</option>{uebaEntities.map(e=><option key={e.id} value={e.id}>{e.displayName}</option>)}</select></label></div>
 <div className="ueba-entity-list">{visible.map(entity=><article key={entity.id}><div className="ueba-entity-title"><div><strong>{entity.displayName}</strong><span>{entity.id} · {entity.role}</span></div><em>{entity.posture.toUpperCase()}</em></div><div className="ueba-score"><span>REVIEW INDICATOR</span><strong>{entity.score}/100</strong><small>{entity.flagged} of {entity.signals.length} signals exceed threshold</small></div><div className="ueba-signals">{entity.signals.map(signal=><div key={signal.id} className={signal.review?"flagged":""}><strong>{signal.label}</strong><span>Baseline {signal.baseline} · Observed {signal.observed} {signal.unit}</span><b>{signal.ratio.toFixed(1)}×</b><p>{signal.context}</p></div>)}</div></article>)}</div>
 <small><Users size={11}/> A deviation is not evidence of malicious intent. Validate role, schedule, change history and business context before escalation. The score is a simple teaching indicator, not a production UEBA risk model.</small>
 </section>;
}
