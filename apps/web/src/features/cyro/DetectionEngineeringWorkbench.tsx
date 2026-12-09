import{useMemo,useState}from"react";
import{SlidersHorizontal,Target}from"lucide-react";
import{detectionRules,evaluateDetectionRule}from"./detectionEngineering";
export default function DetectionEngineeringWorkbench(){
 const[ruleId,setRuleId]=useState(detectionRules[0].id);
 const[thresholds,setThresholds]=useState<Record<string,number>>({});
 const rule=detectionRules.find(r=>r.id===ruleId)??detectionRules[0];
 const threshold=thresholds[rule.id]??rule.threshold;
 const result=useMemo(()=>evaluateDetectionRule(rule,threshold),[rule,threshold]);
 const pct=(v:number)=>Math.round(v*100);
 return <section className="detection-engineering" aria-labelledby="detection-engineering-title">
 <div className="detection-engineering-heading"><div><span className="eyebrow"><SlidersHorizontal size={13}/> 26 / DETECTION ENGINEERING & RULE TUNING</span><h3 id="detection-engineering-title">Tune sensitivity. Understand the trade-offs.</h3></div><span className="adaptive-account-state">{result.triggered.length}/{rule.windows.length} WINDOWS ALERT</span></div>
 <p>Adjust a fictional rule threshold and observe how sensitivity and false positives change across labelled training windows. Nothing is deployed to a real detection platform.</p>
 <label className="detection-rule-picker">DETECTION RULE<select value={ruleId} onChange={e=>setRuleId(e.target.value)}>{detectionRules.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
 <article className="detection-rule-summary"><span>RULE PURPOSE</span><p>{rule.purpose}</p><span>MEASURED SIGNAL</span><p>{rule.signal}</p><span>TUNING GUIDANCE</span><p>{rule.tuningAdvice}</p></article>
 <div className="detection-threshold"><label htmlFor="detection-threshold-range">THRESHOLD <strong>{threshold}</strong></label><input id="detection-threshold-range" type="range" min={rule.min} max={rule.max} value={threshold} onChange={e=>setThresholds(old=>({...old,[rule.id]:Number(e.target.value)}))}/><div><span>{rule.min} · MORE SENSITIVE</span><span>{rule.max} · LESS SENSITIVE</span></div></div>
 <div className="detection-metrics"><div><span>PRECISION</span><strong>{pct(result.precision)}%</strong><small>Triggered windows that match the expected signal label.</small></div><div><span>RECALL</span><strong>{pct(result.recall)}%</strong><small>Expected-signal windows detected by this threshold.</small></div><div><span>FALSE POSITIVES</span><strong>{result.falsePositives.length}</strong><small>Non-signal windows that would alert in this fixture.</small></div><div><span>MISSED SIGNALS</span><strong>{result.missed.length}</strong><small>Expected-signal windows below the threshold.</small></div></div>
 <div className="detection-window-list">{rule.windows.map(w=>{const alert=w.count>=threshold;return <article key={w.id} className={alert?"alert":""}><div><strong>{w.label}</strong><span>{w.id} · {w.count} / {rule.signal}</span></div><em>{alert?"ALERT":"NO ALERT"}</em><p>{w.context}</p><small>Training label: {w.expectedSignal?"Expected signal":"Baseline / approved activity"}</small></article>;})}</div>
 <small><Target size={11}/> Precision and recall are calculated only against these tiny, pre-labelled synthetic examples. They are not production performance estimates. Rule tuning here is educational and does not create or deploy detection content.</small>
 </section>;
}
