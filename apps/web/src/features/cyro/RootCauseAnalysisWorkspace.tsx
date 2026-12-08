import{useEffect,useMemo,useState}from"react";
import{GitBranch,SearchCheck}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{getCauseCandidates,getWhyPrompts,type CauseCategory}from"./rootCauseAnalysis";
type Props={scenario:GuardianPerspectiveScenario};
const categories:CauseCategory[]=["change","process","technology","human-factors","external"];
export default function RootCauseAnalysisWorkspace({scenario}:Props){
 const causes=useMemo(()=>getCauseCandidates(scenario.id),[scenario.id]);
 const whys=useMemo(()=>getWhyPrompts(scenario.id),[scenario.id]);
 const [selected,setSelected]=useState(causes[0]?.id??"");
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [reviewed,setReviewed]=useState<string[]>([]);
 useEffect(()=>{setSelected(causes[0]?.id??"");setNotes({});setReviewed([]);},[scenario.id]);
 const active=causes.find(c=>c.id===selected);
 const grouped=categories.map(category=>({category,items:causes.filter(c=>c.category===category)})).filter(g=>g.items.length);
 function toggle(id:string){setReviewed(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 return <section className="root-cause-workspace" aria-labelledby="root-cause-title">
 <div className="root-cause-heading"><div><span className="eyebrow"><GitBranch size={13}/> 17 / ROOT CAUSE ANALYSIS</span><h3 id="root-cause-title">Trace contributing causes without jumping to conclusions.</h3></div><span className="adaptive-account-state">{reviewed.length}/{causes.length} REVIEWED</span></div>
 <p>Compare candidate explanations, counter-evidence and missing records. A root cause is not established until evidence and accountable owners support it.</p>
 <div className="root-cause-categories">{grouped.map(g=><div key={g.category}><span>{g.category.replace("-"," ").toUpperCase()}</span>{g.items.map(c=><button key={c.id} type="button" aria-pressed={selected===c.id} className={selected===c.id?"active":""} onClick={()=>setSelected(c.id)}>{c.title}</button>)}</div>)}</div>
 {active&&<article className="root-cause-detail" aria-live="polite"><h4>{active.title}</h4><div><span>POSSIBLE MECHANISM</span><p>{active.possibleMechanism}</p></div><div><span>SUPPORTING EVIDENCE</span><p>{active.supportingEvidence}</p></div><div><span>COUNTER-EVIDENCE / LIMITATION</span><p>{active.counterEvidence}</p></div><div><span>MISSING EVIDENCE</span><p>{active.missingEvidence}</p></div><div><span>NEXT VALIDATION</span><p>{active.validation}</p></div>
 <label>ANALYST WORKING NOTE<textarea rows={2} maxLength={240} value={notes[active.id]??""} onChange={e=>setNotes(old=>({...old,[active.id]:e.target.value}))} placeholder="Record a source reference or unresolved question."/></label>
 <button type="button" onClick={()=>toggle(active.id)}>{reviewed.includes(active.id)?"UNMARK REVIEWED":"MARK REVIEWED"}</button></article>}
 <div className="root-cause-five-whys"><span><SearchCheck size={12}/> STRUCTURED WHY QUESTIONS</span><p>Use these prompts to explore a chain of contributing conditions. Stop when evidence runs out; do not force five answers.</p>{whys.map((w,i)=><article key={w.id}><strong>WHY {i+1} · {w.question}</strong><small>{w.guardrail}</small></article>)}</div>
 <small>Candidate causes and notes are local to this page session and reset on scenario change. This exercise does not declare a root cause, assign blame, store learner data or change XP, identity or leaderboard standing.</small>
 </section>;
}
