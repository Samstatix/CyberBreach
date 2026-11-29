import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, ClipboardList, FileText, LockKeyhole, RotateCcw, ShieldCheck, Target } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { buildMissionReport, evaluateMissionChoice, findProfessionalMission, getProfessionalMissionContext, professionalMissions } from "./professionalMissionEngine";

type MissionState = { decisions: Record<number,string>; submitted: Record<number,boolean>; hints: Record<number,boolean>; summary:string; impact:string; actions:string; limitations:string; };
const emptyState=():MissionState=>({decisions:{},submitted:{},hints:{},summary:"",impact:"",actions:"",limitations:""});
export default function ProfessionalMissionEnginePage(){
 const [params,setParams]=useSearchParams();
 const missionId=params.get("case");
 const mission=findProfessionalMission(missionId);
 const [states,setStates]=useState<Record<string,MissionState>>({});
 const [reportOpen,setReportOpen]=useState(false);
 const current=mission?states[mission.id]??emptyState():emptyState();
 const stageIndex=Math.max(0,Math.min((mission?.stages.length??1)-1,Number(params.get("stage")??0)||0));
 const stage=mission?.stages[stageIndex];
 const isReportStage=Boolean(stage&&stage.choices.length===0);
 const submitted=Boolean(current.submitted[stageIndex]);
 const decision=current.decisions[stageIndex]??"";
 const selected=stage?.choices.find((choice)=>choice.id===decision);
 const correct=Boolean(stage&&evaluateMissionChoice(stage,decision));
 const answered=mission?mission.stages.filter((item,index)=>item.choices.length===0?false:Boolean(current.submitted[index])).length:0;
 const decisionsMade=mission?mission.stages.filter((item,index)=>item.choices.length>0&&Boolean(current.submitted[index])).length:0;
 const score=mission?mission.stages.filter((item,index)=>item.choices.length>0&&current.submitted[index]&&evaluateMissionChoice(item,current.decisions[index]??"")).length:0;
 const report=useMemo(()=>mission?buildMissionReport(mission,mission.stages.map((_,index)=>current.decisions[index]??""),current.summary,current.impact,current.actions,current.limitations):"",[mission,current]);
 function update(patch:Partial<MissionState>){if(!mission)return;setStates((all)=>({...all,[mission.id]:{...(all[mission.id]??emptyState()),...patch}}));}
 function updateDecision(id:string){if(!mission)return;update({decisions:{...current.decisions,[stageIndex]:id},submitted:{...current.submitted,[stageIndex]:false}});}
 function goStage(index:number){if(!mission)return;setParams({case:mission.id,stage:String(Math.max(0,Math.min(mission.stages.length-1,index))) });setReportOpen(false);}
 function startCase(id:string){setParams({case:id,stage:"0"});setReportOpen(false);}
 function resetCase(){if(!mission)return;setStates((all)=>({...all,[mission.id]:emptyState()}));setParams({case:mission.id,stage:"0"});setReportOpen(false);}
 function updateReport(key:"summary"|"impact"|"actions"|"limitations",value:string){update({[key]:value});}
 const cyroContext=mission?getProfessionalMissionContext(mission.id,stageIndex):undefined;
 if(!mission)return <section className="section-page labs-page">
  <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
  <div className="eyebrow">PROFESSIONAL PRACTICE / MISSION ENGINE</div><h1>Choose your investigation.</h1>
  <p className="section-description">Multi-stage simulations built around evidence, decisions, containment and professional reporting. Every case is fictional and stays inside this browser.</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Authorised tabletop simulations only. No real accounts, hosts, cloud resources or external services are accessed.</span></div>
  <div className="lab-mode-grid professional-mission-grid">
   {professionalMissions.map((item,index)=><article className="lab-mode-card" key={item.id}><div className="lab-mode-icon"><Target size={24}/></div><span className="area-tag">CASE {String(index+1).padStart(2,"0")} / {item.discipline}</span><h2>{item.title}</h2><p>{item.brief}</p><div className="lab-mode-status">{item.level} · {item.estimatedTime} · {item.stages.length} STAGES</div><button type="button" className="lab-launch-link" onClick={()=>startCase(item.id)}>START INVESTIGATION <ArrowRight size={14}/></button></article>)}
  </div>
 </section>;
 return <section className="section-page labs-page">
  <Link className="back-link" to="/labs/professional-missions"><ArrowLeft size={14}/> ALL PROFESSIONAL MISSIONS</Link>
  <div className="eyebrow">PROFESSIONAL PRACTICE / {mission.discipline}</div>
  <h1>{mission.title}</h1>
  <p className="section-description">{mission.organisation} · {mission.level} · {mission.estimatedTime}</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>{mission.authorisation}</span></div>
  <div className="course-progress-panel">
   <div className="course-progress-copy"><div><strong>Investigation progress</strong><span>{decisionsMade} of {mission.stages.length-1} decision stages submitted · {score} defensible decisions</span></div><strong>{Math.round(decisionsMade/(mission.stages.length-1)*100)}%</strong></div>
   <div className="course-progress-track"><span style={{width:(decisionsMade/(mission.stages.length-1)*100)+"%"}}/></div>
   <div className="professional-stage-track">{mission.stages.map((item,index)=><button type="button" key={item.title} className={index===stageIndex?"active":current.submitted[index]?"done":""} onClick={()=>goStage(index)} aria-label={`Open stage ${index+1}: ${item.title}`}><span>{current.submitted[index]?<CheckCircle2 size={14}/>:index+1}</span><small>{item.title}</small></button>)}</div>
  </div>
  <div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">STAGE {stageIndex+1} / {mission.stages.length} · {isReportStage?"FINAL HANDOVER":"INVESTIGATION"}</span><h2>{stage?.title}</h2><p>{stage?.objective}</p></div>
   {stageIndex===0&&<div className="workbench-learning compact"><strong>Case brief</strong><p>{mission.brief}</p><p><strong>Objectives:</strong> {mission.objectives.join(" · ")}</p></div>}
   <div className="workbench-result-card"><span className="eyebrow">{stage?.evidenceTitle}</span><pre className="web-security-code">{stage?.evidence.join("\n")}</pre><p className="workbench-hint">Evidence is synthetic. Treat each statement according to its source and confidence; do not infer facts that are not present.</p></div>
   {!isReportStage&&<div className="workbench-control-card">
    <span className="eyebrow">DECISION POINT</span><label className="guided-exercise-question">{stage?.task}</label>
    <div className="professional-choice-list">{stage?.choices.map((choice)=><button type="button" key={choice.id} disabled={submitted} className={decision===choice.id?"selected":""} onClick={()=>updateDecision(choice.id)}><span className="professional-choice-marker">{choice.id.toUpperCase()}</span><span>{choice.label}</span></button>)}</div>
    {!submitted?<div className="guided-exercise-answer-row"><button type="button" disabled={!decision} onClick={()=>update({submitted:{...current.submitted,[stageIndex]:true}})}>SUBMIT DECISION <ArrowRight size={14}/></button><button type="button" className="secondary-button" disabled={Boolean(current.hints[stageIndex])} onClick={()=>update({hints:{...current.hints,[stageIndex]:true}})}><CircleHelp size={14}/> {current.hints[stageIndex]?"HINT REVEALED":"REQUEST HINT"}</button></div>:<div className={correct?"guided-exercise-feedback correct":"guided-exercise-feedback"} role="status"><strong>{correct?"Defensible decision":"Review this decision"}</strong><p>{selected?.rationale}</p><p>{stage?.debrief}</p><p><strong>Professional takeaway:</strong> {stage?.learningPoint}</p></div>}
    {current.hints[stageIndex]&&<div className="workbench-learning compact"><strong>CYRO field note</strong><p>{stage?.hint}</p></div>}
   </div>}
   {isReportStage&&<div className="workbench-control-card">
    <span className="eyebrow">FINAL DELIVERABLE / INCIDENT OR ASSESSMENT REPORT</span><p>{mission.reportPrompt}</p>
    <label className="guided-exercise-question" htmlFor="mission-summary">Executive summary</label><textarea id="mission-summary" rows={3} value={current.summary} onChange={e=>updateReport("summary",e.target.value)} placeholder="What happened, what was established, and what is your overall assessment?"/>
    <label className="guided-exercise-question" htmlFor="mission-impact">Impact and confidence</label><textarea id="mission-impact" rows={3} value={current.impact} onChange={e=>updateReport("impact",e.target.value)} placeholder="Describe likely impact, confidence, and what is not yet known."/>
    <label className="guided-exercise-question" htmlFor="mission-actions">Recommended actions</label><textarea id="mission-actions" rows={3} value={current.actions} onChange={e=>updateReport("actions",e.target.value)} placeholder="List prioritised, authorised and verifiable next actions."/>
    <label className="guided-exercise-question" htmlFor="mission-limitations">Limitations and open questions</label><textarea id="mission-limitations" rows={3} value={current.limitations} onChange={e=>updateReport("limitations",e.target.value)} placeholder="What evidence is missing? What claims cannot yet be made?"/>
    <div className="workbench-learning"><strong>Assessment criteria</strong><ul>{mission.successCriteria.map(item=><li key={item}>{item}</li>)}</ul></div>
    <button type="button" onClick={()=>setReportOpen(true)} disabled={!current.summary.trim()||!current.impact.trim()||!current.actions.trim()||!current.limitations.trim()}><FileText size={15}/> GENERATE HANDOVER REPORT</button>
    {reportOpen&&<div className="professional-report-output"><div className="course-progress-copy"><strong>Generated mission report</strong><span>Review and copy this report into your training portfolio.</span></div><textarea rows={18} readOnly value={report}/><button type="button" className="secondary-button" onClick={()=>setReportOpen(false)}><RotateCcw size={14}/> EDIT REPORT</button></div>}
   </div>}
   <div className="guided-exercise-answer-row">
    <button type="button" className="secondary-button" onClick={()=>goStage(stageIndex-1)} disabled={stageIndex===0}>PREVIOUS STAGE</button>
    {stageIndex<mission.stages.length-1?<button type="button" onClick={()=>goStage(stageIndex+1)} disabled={!submitted}>NEXT STAGE <ArrowRight size={14}/></button>:<button type="button" className="secondary-button" onClick={resetCase}><RotateCcw size={14}/> RESET CASE</button>}
   </div>
  </div>
  <div className="workbench-learning"><strong>Professional standard</strong><p>A mission score is only a learning signal. Real-world competence requires supervised practice, verified authorisation, repeatable evidence, peer review and sound judgement under operational constraints.</p></div>
 </section>;
}
