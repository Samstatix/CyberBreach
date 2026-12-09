import{useMemo,useState}from"react";
import{Binoculars,HelpCircle}from"lucide-react";
import{huntHypotheses,summariseHuntEvidence,type EvidenceState}from"./threatHunting";
const options:EvidenceState[]=["supports","weakens","unknown"];
export default function ThreatHuntingHypothesisEngine(){
 const[hypothesisId,setHypothesisId]=useState(huntHypotheses[0].id);
 const[states,setStates]=useState<Record<string,EvidenceState>>({});
 const hypothesis=huntHypotheses.find(h=>h.id===hypothesisId)??huntHypotheses[0];
 const summary=useMemo(()=>summariseHuntEvidence(hypothesis,states),[hypothesis,states]);
 function update(id:string,value:EvidenceState){setStates(old=>({...old,[id]:value}));}
 function changeHypothesis(id:string){setHypothesisId(id);setStates({});}
 return <section className="threat-hunting-engine" aria-labelledby="threat-hunting-title">
 <div className="threat-hunting-heading"><div><span className="eyebrow"><Binoculars size={13}/> 27 / THREAT HUNTING HYPOTHESIS ENGINE</span><h3 id="threat-hunting-title">Start with a question, not a conclusion.</h3></div><span className="adaptive-account-state">{hypothesis.evidence.length-summary.unknown}/{hypothesis.evidence.length} REVIEWED</span></div>
 <p>Choose a fictional hunt hypothesis and classify each evidence statement. The tool organises your reasoning but does not decide whether an incident occurred.</p>
 <label className="threat-hunting-picker">HUNT HYPOTHESIS<select value={hypothesisId} onChange={e=>changeHypothesis(e.target.value)}>{huntHypotheses.map(h=><option key={h.id} value={h.id}>{h.title}</option>)}</select></label>
 <article className="threat-hunting-question"><span>HUNTING QUESTION</span><p>{hypothesis.question}</p><span>ALTERNATIVE EXPLANATION</span><p>{hypothesis.alternative}</p></article>
 <div className="threat-hunting-evidence">{hypothesis.evidence.map(e=><article key={e.id}><div><strong>{e.statement}</strong><span>{e.source}</span><p>{e.whyItMatters}</p></div><label>ASSESSMENT<select value={states[e.id]??"unknown"} onChange={v=>update(e.id,v as EvidenceState)}><option value="unknown">Unknown / not reviewed</option><option value="supports">Supports hypothesis</option><option value="weakens">Weakens hypothesis</option></select></label></article>)}</div>
 <div className="threat-hunting-summary"><span>REASONING SUMMARY · NOT A VERDICT</span><div><strong>{summary.supports}</strong><small>Support</small><strong>{summary.weakens}</strong><small>Weaken</small><strong>{summary.unknown}</strong><small>Unknown</small></div><h4>{summary.posture}</h4><p>Next: seek independent corroboration, document source limitations and revisit the alternative explanation before making an incident determination.</p></div>
 <small><HelpCircle size={11}/> Evidence labels are analyst-entered learning judgments, not automated truth labels. All state is local to this page session and resets when the hypothesis changes.</small>
 </section>;
}
