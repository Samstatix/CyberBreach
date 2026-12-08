import {useEffect,useMemo,useState} from "react";
import {Activity,Scale} from "lucide-react";
import type {GuardianPerspectiveScenario} from "./guardianPerspectiveLab";
import {getImpactAreas,impactBands,type ImpactBand} from "./incidentImpactAssessment";
type Props={scenario:GuardianPerspectiveScenario};
const bandLabels:Record<ImpactBand,string>={"not-observed":"Not observed","limited":"Limited","material":"Material","significant":"Significant","unknown":"Unknown"};
export default function IncidentImpactAssessment({scenario}:Props){
 const areas=useMemo(()=>getImpactAreas(scenario.id),[scenario.id]);
 const [assessments,setAssessments]=useState<Record<string,ImpactBand>>({});
 const [notes,setNotes]=useState<Record<string,string>>({});
 useEffect(()=>{setAssessments({});setNotes({});},[scenario.id]);
 const complete=areas.filter(a=>assessments[a.id]).length;
 function setBand(id:string,value:ImpactBand){setAssessments(old=>({...old,[id]:value}));}
 return <section className="incident-impact-assessment" aria-labelledby="incident-impact-title">
 <div className="incident-impact-heading"><div><span className="eyebrow"><Scale size={13}/> 16 / INCIDENT IMPACT ASSESSMENT</span><h3 id="incident-impact-title">Assess consequences, not just alerts.</h3></div><span className="adaptive-account-state">{complete}/{areas.length} REVIEWED</span></div>
 <p>Record a provisional impact view for each dimension. Bands are analyst prompts, not an automated severity score or a confirmed incident rating.</p>
 <div className="incident-impact-legend"><Activity size={12}/> Select “Unknown” when evidence is insufficient. “Not observed” means the reviewed evidence did not show an effect; it does not prove that no effect occurred.</div>
 <div className="incident-impact-list">{areas.map(area=><article key={area.id}>
  <div className="incident-impact-card-heading"><span>{area.dimension.toUpperCase()}</span><h4>{area.title}</h4></div>
  <p>{area.scenarioContext}</p>
  <div><span>AVAILABLE EVIDENCE</span><p>{area.evidence}</p></div>
  <div><span>REMAINING UNCERTAINTY</span><p>{area.unknowns}</p></div>
  <strong>{area.assessmentPrompt}</strong>
  <label>PROVISIONAL ASSESSMENT<select value={assessments[area.id]??""} onChange={e=>setBand(area.id,e.target.value as ImpactBand)}><option value="">Choose a band</option>{impactBands.map(b=><option key={b} value={b}>{bandLabels[b]}</option>)}</select></label>
  <label>ANALYST NOTE (OPTIONAL)<textarea rows={2} maxLength={240} value={notes[area.id]??""} onChange={e=>setNotes(old=>({...old,[area.id]:e.target.value}))} placeholder="Record a short evidence reference or uncertainty, not personal data."/></label>
 </article>)}</div>
 <small>Assessments and notes remain in this component session, reset when the scenario changes and are not exported, persisted, scored or sent to CYRO. Escalation and notification decisions belong to authorised incident, privacy and business owners.</small>
 </section>;
}
