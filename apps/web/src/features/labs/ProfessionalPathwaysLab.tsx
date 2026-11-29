import { useState } from "react";
import { Activity, Bug, FileSearch, GraduationCap, ShieldCheck, Swords } from "lucide-react";
import { assessTrackAnswer, professionalScenarios, scoreCapstone, type TrackId } from "./professionalPathwaysLogic";

const tracks: Array<{id:TrackId;phase:string;label:string;icon:typeof Bug}> = [
 {id:"reverse",phase:"42",label:"Reverse engineering",icon:FileSearch},
 {id:"malware",phase:"43",label:"Malware analysis",icon:ShieldCheck},
 {id:"soc",phase:"44",label:"SOC & SIEM",icon:Activity},
 {id:"bugbounty",phase:"45",label:"Bug bounty",icon:Bug},
 {id:"purple",phase:"46",label:"Red / Blue Team",icon:Swords},
 {id:"capstone",phase:"47",label:"Final capstone",icon:GraduationCap}
];
export default function ProfessionalPathwaysLab(){
 const [active,setActive]=useState<TrackId>("reverse");
 const [answers,setAnswers]=useState<Partial<Record<TrackId,string>>>({});
 const [submitted,setSubmitted]=useState<Partial<Record<TrackId,boolean>>>({});
 const [evidence,setEvidence]=useState({scopeConfirmed:false,evidencePreserved:false,impactValidated:false,detectionConsidered:false,remediationProvided:false,reportClear:false});
 const scenario=professionalScenarios[active];
 const assessment=assessTrackAnswer(active,answers[active]??"");
 const score=scoreCapstone(evidence);
 const submit=()=>setSubmitted(current=>({...current,[active]:true}));
 const reset=()=>{setAnswers(current=>({...current,[active]:""}));setSubmitted(current=>({...current,[active]:false}));};
 const dimensions:[keyof typeof evidence,string][]=[["scopeConfirmed","Authorisation and scope confirmed"],["evidencePreserved","Evidence preserved"],["impactValidated","Impact validated safely"],["detectionConsidered","Detection and response considered"],["remediationProvided","Remediation proposed"],["reportClear","Report is clear and reproducible"]];
 return <div className="workbench-module">
  <div className="workbench-module-heading"><span className="eyebrow">PROFESSIONAL PATHWAYS / PHASES 42–47</span><h2>From specialist skills to professional readiness.</h2><p>Six integrated learning tracks combine technical reasoning, safe practice, investigation, reporting and professional judgement.</p></div>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>All scenarios use fictional evidence. No binary is executed, malware is handled, external target is scanned or real programme is tested. Practical work must remain inside written authorisation and approved isolated environments.</span></div>
  <div className="web-security-tool-tabs" role="tablist" aria-label="Professional learning tracks">{tracks.map(track=>{const Icon=track.icon;return <button key={track.id} type="button" role="tab" aria-selected={active===track.id} className={active===track.id?"selected":""} onClick={()=>setActive(track.id)}><Icon size={14}/> P{track.phase} · {track.label}</button>;})}</div>
  <div className="professional-learning-units">{scenario.lessons.map((lesson,index)=><article className="workbench-learning compact" key={lesson}><span className="eyebrow">UNIT {index+1}</span><strong>{lesson.split(":")[0]}</strong><p>{lesson.substring(lesson.indexOf(":")+1).trim()}</p></article>)}</div>
  <div className="workbench-grid">
   <div className="workbench-control-card"><span className="eyebrow">{active==="capstone"?"FINAL ASSESSMENT":"SCENARIO BRIEF"}</span><h3>{scenario.title}</h3><p>{scenario.brief}</p><p className="workbench-hint"><strong>Learning objective:</strong> {scenario.objective}</p>
    {active!=="capstone"&&<><label className="guided-exercise-question">{scenario.question}</label><div className="professional-answer-options">{scenario.options.map(option=><label className="web-security-toggle" key={option}><input type="radio" name={active} value={option} checked={answers[active]===option} onChange={()=>{setAnswers(current=>({...current,[active]:option}));setSubmitted(current=>({...current,[active]:false}));}}/>{option}</label>)}</div><div className="guided-exercise-answer-row"><button type="button" onClick={submit} disabled={!answers[active]}>ASSESS DECISION</button><button type="button" className="secondary-button" onClick={reset}>RESET</button></div>{submitted[active]&&<div className={assessment.correct?"guided-exercise-feedback correct":"guided-exercise-feedback"} role="status"><strong>{assessment.correct?"Correct decision":"Review your decision"}</strong><p>{assessment.feedback}</p></div>}</>}
    {active==="capstone"&&<><p>Complete each evidence dimension after reviewing the scenario and preparing the corresponding work product.</p>{dimensions.map(([key,label])=><label className="web-security-toggle" key={key}><input type="checkbox" checked={evidence[key]} onChange={event=>setEvidence(current=>({...current,[key]:event.target.checked}))}/>{label}</label>)}</>}
   </div>
   <div className="workbench-result-card"><span className="eyebrow">{active==="capstone"?"CAPSTONE CHECKLIST":"TRACK OUTCOME"}</span>{active==="capstone"?<><strong className={score.score===100?"web-status-ok":"web-status-error"}>{score.status} · {score.score}%</strong><p>{score.passed} of {score.total} evidence dimensions complete.</p>{score.gaps.length>0&&<><p><strong>Outstanding work</strong></p>{score.gaps.map(gap=><p key={gap}>• {gap}</p>)}</>}</>:<><strong>{submitted[active]?(assessment.correct?"DECISION ACCEPTED":"REVIEW REQUIRED"):"AWAITING ASSESSMENT"}</strong><p>Complete the scenario to receive feedback and a professional practice objective.</p></>}</div>
  </div>
  <div className="workbench-learning"><strong>Completion standard</strong><p>Professional readiness is demonstrated through repeatable evidence, accurate analysis, safe validation, clear reporting and defensible remediation—not simply by selecting a correct multiple-choice answer.</p></div>
 </div>;
}
