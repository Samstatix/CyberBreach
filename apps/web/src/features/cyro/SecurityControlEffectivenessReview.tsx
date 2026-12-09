import{useEffect,useMemo,useState}from"react";
import{ShieldCheck,ClipboardCheck}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{controlStatuses,getSecurityControls,type ControlStatus}from"./securityControlReview";
type Props={scenario:GuardianPerspectiveScenario};
const labels:Record<ControlStatus,string>={effective:"Effective in reviewed sample","partially-effective":"Partially effective","not-demonstrated":"Not demonstrated","not-applicable":"Not applicable"};
export default function SecurityControlEffectivenessReview({scenario}:Props){
 const controls=useMemo(()=>getSecurityControls(scenario.id),[scenario.id]);
 const[status,setStatus]=useState<Record<string,ControlStatus>>({});
 const[notes,setNotes]=useState<Record<string,string>>({});
 useEffect(()=>{setStatus({});setNotes({});},[scenario.id]);
 const reviewed=controls.filter(c=>status[c.id]).length;
 return <section className="security-control-review" aria-labelledby="security-control-title">
 <div className="security-control-heading"><div><span className="eyebrow"><ShieldCheck size={13}/> 21 / SECURITY CONTROL EFFECTIVENESS REVIEW</span><h3 id="security-control-title">Test whether controls work in practice.</h3></div><span className="adaptive-account-state">{reviewed}/{controls.length} REVIEWED</span></div>
 <p>Assess each control against the evidence available in this fictional scenario. A control is not effective merely because a policy or procedure exists.</p>
 <div className="security-control-cards">{controls.map(c=><article key={c.id}><div className="security-control-card-heading"><span>{c.domain.toUpperCase()}</span><strong>{c.control}</strong></div><p>{c.objective}</p><div><span>EXPECTED EVIDENCE</span><p>{c.evidence}</p></div><div><span>SAFE REVIEW TEST</span><p>{c.test}</p></div><div><span>LIMITATION</span><p>{c.limitation}</p></div><div><span>ACCOUNTABLE OWNER</span><p>{c.owner}</p></div>
 <label>REVIEW OUTCOME<select value={status[c.id]??""} onChange={e=>setStatus(old=>({...old,[c.id]:e.target.value as ControlStatus}))}><option value="">Choose an outcome</option>{controlStatuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
 <label>LOCAL EVIDENCE NOTE<textarea rows={2} maxLength={200} value={notes[c.id]??""} onChange={e=>setNotes(old=>({...old,[c.id]:e.target.value}))} placeholder="Optional evidence reference; do not enter sensitive information."/></label></article>)}</div>
 <small><ClipboardCheck size={11}/> This is a learning review, not a formal audit opinion or compliance certification. Outcomes and notes remain local to the page session and reset on scenario change.</small>
 </section>;
}
