import{useEffect,useMemo,useState}from"react";
import{RefreshCw,CheckCircle2}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{getRecoveryScenario}from"./recoveryOperations";
type Props={scenario:GuardianPerspectiveScenario};
export default function RecoveryOperationsSimulator({scenario}:Props){
 const plan=useMemo(()=>getRecoveryScenario(scenario.id),[scenario.id]);
 const[checked,setChecked]=useState<string[]>([]);
 const[notes,setNotes]=useState("");
 useEffect(()=>{setChecked([]);setNotes("");},[scenario.id]);
 if(!plan)return null;
 const complete=plan.checks.filter(c=>checked.includes(c.id)).length;
 const gates=plan.gates.map((g,i)=>({label:g,done:i<complete}));
 return <section className="recovery-operations" aria-labelledby="recovery-operations-title">
 <div className="recovery-operations-heading"><div><span className="eyebrow"><RefreshCw size={13}/> 20 / RECOVERY OPERATIONS SIMULATOR</span><h3 id="recovery-operations-title">Prove recovery before closing the incident.</h3></div><span className="adaptive-account-state">{complete}/{plan.checks.length} CHECKS REVIEWED</span></div>
 <p>{plan.summary} Review the evidence and owner sign-off required for each recovery check. A checkbox records learning review only.</p>
 <div className="recovery-operations-gates">{gates.map((g,i)=><div key={g.label} className={g.done?"done":""}><span>{g.done?"✓":String(i+1).padStart(2,"0")}</span>{g.label}</div>)}</div>
 <div className="recovery-operations-checks">{plan.checks.map(c=><article key={c.id}><label><input type="checkbox" checked={checked.includes(c.id)} onChange={()=>setChecked(old=>old.includes(c.id)?old.filter(x=>x!==c.id):[...old,c.id])}/><strong>{c.title}</strong></label><div><span>OWNER</span><p>{c.owner}</p></div><div><span>VALIDATION</span><p>{c.validation}</p></div><div><span>SUCCESS SIGNAL</span><p>{c.successSignal}</p></div><div><span>ROLLBACK / HOLD CONDITION</span><p>{c.rollback}</p></div></article>)}</div>
 <label className="recovery-operations-note">RECOVERY HANDOFF NOTE<textarea rows={2} maxLength={240} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional local note: evidence reference or outstanding owner decision."/></label>
 <small>Recovery checks are scenario-specific planning prompts. No service is restarted, data is restored, access is changed or export resumed. All review state is local to this page session and resets when the scenario changes.</small>
 </section>;
}
