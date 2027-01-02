import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Crosshair, FileText, RotateCcw, ShieldAlert, ShieldCheck, Swords, Target } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { buildPurpleReport, evaluatePurpleResponse, findPurpleScenario, purpleScenarios } from "./purpleTeamSimulation";

export default function PurpleTeamOperationsPage(){
 const [params,setParams]=useSearchParams();
 const scenario=findPurpleScenario(params.get("scenario"));
 const [selected,setSelected]=useState<Record<string,string[]>>({});
 const [response,setResponse]=useState<Record<string,string>>({});
 const [submitted,setSubmitted]=useState<Record<string,boolean>>({});
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [reportOpen,setReportOpen]=useState(false);
 const id=scenario?.id??"";
 const actions=selected[id]??[];
 const chosenResponse=response[id]??"";
 const isSubmitted=Boolean(submitted[id]);
 const actionObjects=scenario?.actions.filter(a=>actions.includes(a.id))??[];
 const report=useMemo(()=>scenario?buildPurpleReport(scenario,actions,chosenResponse,notes[id]??""):"",[scenario,actions,chosenResponse,notes,id]);
 const score=actionObjects.reduce((total,action)=>total+(action.signalStrength==="HIGH"?2:1),0)+(isSubmitted&&scenario&&evaluatePurpleResponse(scenario,chosenResponse)?3:0);
 function chooseScenario(next:string){setParams({scenario:next});setReportOpen(false);}
 function toggleAction(actionId:string){if(!scenario||isSubmitted)return;setSelected(all=>{const current=all[id]??[];return {...all,[id]:current.includes(actionId)?current.filter(x=>x!==actionId):[...current,actionId]};});}
 function submitResponse(){if(!scenario||!chosenResponse)return;setSubmitted(all=>({...all,[id]:true}));}
 function reset(){if(!scenario)return;setSelected(all=>({...all,[id]:[]}));setResponse(all=>({...all,[id]:""}));setSubmitted(all=>({...all,[id]:false}));setNotes(all=>({...all,[id]:""}));setReportOpen(false);}
 if(!scenario)return <section className="section-page labs-page">
  <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
  <div className="eyebrow">PHASE 51 / PURPLE TEAM OPERATIONS</div><h1>Emulate. Detect. Respond. Improve.</h1>
  <p className="section-description">Run a controlled, fictional attack sequence, inspect the telemetry it creates, then switch to the defender role. Each action injects predefined evidence into this page only.</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Safe simulation: no commands execute, no network traffic is sent, and no real accounts, applications or cloud resources are contacted.</span></div>
  <div className="lab-mode-grid">
   {purpleScenarios.map((item,index)=><article className="lab-mode-card" key={item.id}><div className="lab-mode-icon"><Crosshair size={24}/></div><span className="area-tag">SCENARIO {String(index+1).padStart(2,"0")} / {item.discipline}</span><h2>{item.title}</h2><p>{item.brief}</p><div className="lab-mode-status">{item.difficulty} · {item.actions.length} EMULATION STAGES</div><button className="lab-launch-link" type="button" onClick={()=>chooseScenario(item.id)}>ENTER PURPLE TEAM RANGE <ArrowRight size={14}/></button></article>)}
  </div>
 </section>;
 const complete=actions.length===scenario.actions.length;
 const correct=isSubmitted&&evaluatePurpleResponse(scenario,chosenResponse);
 return <section className="section-page labs-page">
  <Link className="back-link" to="/labs/purple-team"><ArrowLeft size={14}/> ALL PURPLE TEAM SCENARIOS</Link>
  <div className="eyebrow">PHASE 51 / {scenario.discipline}</div><h1>{scenario.title}</h1><p className="section-description">{scenario.difficulty} · RED TEAM EMULATION → BLUE TEAM DETECTION → PURPLE TEAM IMPROVEMENT</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>{scenario.scope}</span></div>
  <div className="purple-phase-strip">
   <div className={actions.length?"complete": "active"}><Swords size={17}/><span><strong>01 / RED</strong><small>Emulate signals</small></span></div>
   <div className={complete?"active":""}><ShieldAlert size={17}/><span><strong>02 / BLUE</strong><small>Detect and respond</small></span></div>
   <div className={isSubmitted?"active":""}><Target size={17}/><span><strong>03 / PURPLE</strong><small>Improve coverage</small></span></div>
  </div>
  <div className="purple-team-grid">
   <div className="workbench-module">
    <div className="workbench-module-heading"><span className="eyebrow">RED TEAM / CONTROLLED EMULATION</span><h2>Choose a simulated behaviour</h2><p>{scenario.brief}</p></div>
    <div className="purple-action-list">{scenario.actions.map((action,index)=><article className={actions.includes(action.id)?"purple-action-card selected":"purple-action-card"} key={action.id}><div className="course-progress-copy"><strong>STAGE 0{index+1}</strong><span>{action.signalStrength} SIGNAL</span></div><h3>{action.label}</h3><p>{action.redObjective}</p><div className="purple-technique-tag">{action.technique} · {action.techniqueId}</div><button type="button" className={actions.includes(action.id)?"secondary-button":"lab-launch-link"} disabled={isSubmitted} onClick={()=>toggleAction(action.id)}>{actions.includes(action.id)?<><CheckCircle2 size={14}/> EVENT INJECTED</>:"INJECT SYNTHETIC EVENT"}</button></article>)}</div>
    <div className="workbench-learning compact"><strong>Red-team boundary</strong><p>You are selecting a prewritten scenario event, not executing the technique. The ATT&CK reference is a learning label for the behaviour represented by the synthetic telemetry.</p></div>
   </div>
   <div className="workbench-module">
    <div className="workbench-module-heading"><span className="eyebrow">BLUE TEAM / DETECTION CONSOLE</span><h2>Telemetry and response</h2><p>{scenario.defenderBrief}</p></div>
    <div className="purple-telemetry-console"><div className="purple-console-header"><span><i/> SIMULATED EVENT STREAM</span><span>{actionObjects.reduce((n,a)=>n+a.telemetry.length,0)} EVENTS</span></div>
     {actionObjects.length===0?<div className="purple-empty-state">Waiting for red-team emulation. Select a predefined event to populate this console.</div>:actionObjects.map((action)=><div className="purple-event-group" key={action.id}><div className="purple-detection-heading"><span>{action.detection}</span><span className={"purple-severity "+action.signalStrength.toLowerCase()}>{action.signalStrength}</span></div>{action.telemetry.map((line,index)=><code key={index}>{line}</code>)}<div className="purple-detection-footer">ATT&CK: {action.techniqueId} · {action.technique}</div></div>)}
    </div>
    <div className="workbench-control-card">
     <span className="eyebrow">DEFENDER DECISION</span><label className="guided-exercise-question">What should the incident team do next?</label>
     <div className="professional-choice-list">{scenario.responses.map(item=><button key={item.id} type="button" disabled={!complete||isSubmitted} className={chosenResponse===item.id?"selected":""} onClick={()=>setResponse(all=>({...all,[id]:item.id}))}><span className="professional-choice-marker"><ShieldCheck size={14}/></span><span>{item.label}</span></button>)}</div>
     {!isSubmitted?<button type="button" disabled={!complete||!chosenResponse} onClick={submitResponse}>SUBMIT DEFENDER RESPONSE <ArrowRight size={14}/></button>:<div className={correct?"guided-exercise-feedback correct":"guided-exercise-feedback"} role="status"><strong>{correct?"Proportionate response":"Response needs review"}</strong><p>{scenario.responses.find(r=>r.id===chosenResponse)?.explanation}</p><p>{scenario.debrief}</p></div>}
    </div>
   </div>
  </div>
  {isSubmitted&&<div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">PURPLE TEAM / DETECTION IMPROVEMENT</span><h2>Turn the exercise into a defensive improvement</h2><p>Connect the behaviour, the telemetry and the response. These are follow-up controls, not claims that an alert alone proves compromise.</p></div>
   <div className="workbench-learning"><strong>Recommended engineering actions</strong><ul>{scenario.mitigation.map(item=><li key={item}>{item}</li>)}</ul></div>
   <label className="guided-exercise-question" htmlFor="purple-notes">Analyst notes and detection improvements</label><textarea id="purple-notes" rows={4} value={notes[id]??""} onChange={e=>setNotes(all=>({...all,[id]:e.target.value}))} placeholder="Which signal was most useful? What additional context or correlation would improve detection? What should be tested next?"/>
   <div className="purple-score-line"><strong>Exercise learning score</strong><span>{score} points · signal recognition + response judgement</span></div>
   <div className="guided-exercise-answer-row"><button type="button" onClick={()=>setReportOpen(true)}><FileText size={14}/> GENERATE PURPLE TEAM REPORT</button><button type="button" className="secondary-button" onClick={reset}><RotateCcw size={14}/> RESET SCENARIO</button></div>
   {reportOpen&&<div className="professional-report-output"><strong>Exercise report</strong><textarea rows={20} readOnly value={report}/><p className="workbench-hint">The report includes selected synthetic events, the chosen response, scope and recommended follow-up.</p></div>}
  </div>}
  <div className="workbench-learning"><strong>Professional reminder</strong><p>A simulated result is not proof of real-world exploitability or detection coverage. In a real engagement, confirm written authorisation, validate evidence sources, document test boundaries and retest through approved change control.</p></div>
 </section>;
}
