import{useMemo,useState}from"react";
import{Swords,ShieldCheck}from"lucide-react";
import{detectionRules}from"./detectionEngineering";
import{evaluatePurpleTeamCase,purpleTeamCases,summarisePurpleTeamValidation}from"./purpleTeamValidation";
export default function PurpleTeamDetectionValidation(){
 const[ruleId,setRuleId]=useState("all");
 const[reviewed,setReviewed]=useState<string[]>([]);
 const rules=useMemo(()=>ruleId==="all"?detectionRules:detectionRules.filter(r=>r.id===ruleId),[ruleId]);
 const cases=useMemo(()=>purpleTeamCases.filter(c=>ruleId==="all"||c.ruleId===ruleId),[ruleId]);
 const summary=summarisePurpleTeamValidation(cases);
 return <section className="purple-team-validation" aria-labelledby="purple-team-title">
 <div className="purple-team-heading"><div><span className="eyebrow"><Swords size={13}/> 28 / PURPLE TEAM DETECTION VALIDATION</span><h3 id="purple-team-title">Validate the detection, not the attack.</h3></div><span className="adaptive-account-state">{reviewed.length}/{cases.length} REVIEWED</span></div>
 <p>Use safe, pre-labelled test fixtures to check whether defensive rules recognise expected signals and avoid obvious benign noise. This is a tabletop validation exercise, not live adversary emulation.</p>
 <label className="purple-team-filter">DETECTION RULE<select value={ruleId} onChange={e=>{setRuleId(e.target.value);setReviewed([]);}}><option value="all">ALL RULES</option>{detectionRules.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
 <div className="purple-team-metrics"><div><span>TEST CASES</span><strong>{summary.total}</strong></div><div><span>EXPECTED SIGNALS DETECTED</span><strong>{summary.detected}/{summary.expected}</strong></div><div><span>FALSE POSITIVES</span><strong>{summary.falsePositives}</strong></div><div><span>MISSED SIGNALS</span><strong>{summary.missed}</strong></div></div>
 <div className="purple-team-cases">{cases.map(c=>{const r=evaluatePurpleTeamCase(c);if(!r)return null;return <article key={c.id}><div className="purple-team-case-title"><span>{c.id} · {r.rule.name}</span><strong>{c.title}</strong></div><p>{c.purpose}</p><div><b>SAFE VALIDATION METHOD</b><p>{c.safeMethod}</p></div><div className="purple-team-result"><span>FIXTURE OUTCOME</span><strong>{r.alert?"DETECTION FIRES":"NO ALERT"}</strong><small>{r.expectedSignal?"Expected signal":"Expected benign / approved activity"} · {r.correct?"Matches expectation":"Review tuning gap"}</small></div><label><input type="checkbox" checked={reviewed.includes(c.id)} onChange={()=>setReviewed(old=>old.includes(c.id)?old.filter(x=>x!==c.id):[...old,c.id])}/> Mark test case reviewed</label></article>;})}</div>
 <div className="purple-team-guidance"><ShieldCheck size={12}/><p>Review false positives and missed signals with the detection owner. Document the fixture, expected outcome, actual rule behaviour and tuning decision before any real-world change process.</p></div>
 <small>Results use the default thresholds from Phase 152 and static synthetic data. Review markers are local only. No payloads, exploit steps, production telemetry or live security controls are used.</small>
 </section>;
}
