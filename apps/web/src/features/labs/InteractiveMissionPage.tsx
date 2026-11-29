import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, RotateCcw, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { checkMissionAnswer, getMissionHint, practicalMissions, type PracticalMissionId } from "./interactiveMissions";

export default function InteractiveMissionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("mission");
  const activeId: PracticalMissionId = practicalMissions.some((item) => item.id === requestedId) ? requestedId as PracticalMissionId : "linux";
  const [answers, setAnswers] = useState<Partial<Record<PracticalMissionId,string>>>({});
  const [hintLevels, setHintLevels] = useState<Partial<Record<PracticalMissionId,number>>>({});
  const [checked, setChecked] = useState<Partial<Record<PracticalMissionId,boolean>>>({});
  const mission = practicalMissions.find((item) => item.id === activeId)!;
  const isCorrect = checked[activeId] === true && checkMissionAnswer(mission, answers[activeId] ?? "");
  const completedCount = practicalMissions.filter((item) => checked[item.id] && checkMissionAnswer(item, answers[item.id] ?? "")).length;
  const hintLevel = hintLevels[activeId] ?? 0;

  function chooseMission(id: PracticalMissionId) {
    setSearchParams({ mission: id });
  }
  function resetMission() {
    setAnswers((current) => ({...current,[activeId]:""}));
    setChecked((current) => ({...current,[activeId]:false}));
    setHintLevels((current) => ({...current,[activeId]:0}));
  }

  return <section className="section-page labs-page">
    <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
    <div className="eyebrow">PRACTICE / INTERACTIVE MISSIONS</div>
    <h1>Work the evidence. Make the call.</h1>
    <p className="section-description">Six short, guided investigations across Linux, networking, web security, SOC operations, forensics and Python. Every case uses fictional evidence and runs locally in your browser.</p>
    <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Training simulation only. No real host, network, account, binary or external website is contacted. Completion here is practice feedback, not a certification or competitive CTF score.</span></div>
    <div className="course-progress-panel">
      <div className="course-progress-copy"><div><strong>Mission progress</strong><span>{completedCount} of {practicalMissions.length} investigations completed</span></div><strong>{Math.round(completedCount/practicalMissions.length*100)}%</strong></div>
      <div className="course-progress-track"><span style={{width:(completedCount/practicalMissions.length*100)+"%"}}/></div>
    </div>
    <div className="web-security-tool-tabs" role="tablist" aria-label="Practical mission disciplines">
      {practicalMissions.map((item,index)=><button type="button" key={item.id} role="tab" aria-selected={activeId===item.id} className={activeId===item.id?"selected":""} onClick={()=>chooseMission(item.id)}>{String(index+1).padStart(2,"0")} · {item.discipline}</button>)}
    </div>
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">{mission.level} / {mission.discipline}</span><h2>{mission.title}</h2><p>{mission.objective}</p></div>
      <div className="workbench-learning compact"><strong>Mission brief</strong><p>{mission.brief}</p></div>
      <div className="workbench-grid">
        <div className="workbench-result-card">
          <span className="eyebrow">{mission.evidenceTitle}</span>
          <pre className="web-security-code">{mission.evidence.join("\n")}</pre>
          <p className="workbench-hint">Evidence is fictional and fixed for this exercise. Read all entries before submitting your finding.</p>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">YOUR INVESTIGATION</span>
          <label className="guided-exercise-question" htmlFor="mission-answer">{mission.task}</label>
          <div className="guided-exercise-answer-row">
            <input id="mission-answer" value={answers[activeId] ?? ""} onChange={(event)=>{setAnswers(current=>({...current,[activeId]:event.target.value}));setChecked(current=>({...current,[activeId]:false}));}} placeholder="Enter your finding..." disabled={isCorrect}/>
            <button type="button" onClick={()=>setChecked(current=>({...current,[activeId]:true}))} disabled={!(answers[activeId] ?? "").trim() || isCorrect}>CHECK FINDING</button>
          </div>
          {checked[activeId] && <div className={isCorrect?"guided-exercise-feedback correct":"guided-exercise-feedback"} role="status">
            <strong>{isCorrect?"Finding verified":"Not quite — inspect the evidence again"}</strong>
            <p>{isCorrect?mission.explanation:"Your answer does not match the expected finding. Re-read the evidence, use a hint if needed, and try again."}</p>
            {isCorrect && <p><strong>Professional takeaway:</strong> {mission.takeaway}</p>}
          </div>}
          {!isCorrect && <div className="guided-exercise-hints">
            <button type="button" onClick={()=>setHintLevels(current=>({...current,[activeId]:Math.min(3,hintLevel+1)}))} disabled={hintLevel>=3}><CircleHelp size={14}/>{hintLevel===0?"GET FIRST HINT":"REVEAL NEXT HINT"}</button>
            {hintLevel>0 && <p><strong>Hint {hintLevel} / 3:</strong> {getMissionHint(mission,hintLevel-1)}</p>}
          </div>}
          <div className="guided-exercise-answer-row">
            <button type="button" className="secondary-button" onClick={resetMission}><RotateCcw size={14}/> RESET MISSION</button>
            {isCorrect && <span className="web-status-ok"><CheckCircle2 size={15}/> PRACTICE COMPLETE</span>}
          </div>
        </div>
      </div>
      <div className="workbench-learning"><strong>How to use this mission</strong><p>Explain your reasoning to yourself before checking the answer. A correct result is a useful checkpoint, but professional competence also requires explaining the evidence, limitations and safe next action.</p></div>
      <div className="guided-exercise-answer-row">
        <button type="button" className="secondary-button" onClick={()=>chooseMission(practicalMissions[(practicalMissions.findIndex(item=>item.id===activeId)+practicalMissions.length-1)%practicalMissions.length].id)}>PREVIOUS MISSION</button>
        <button type="button" onClick={()=>chooseMission(practicalMissions[(practicalMissions.findIndex(item=>item.id===activeId)+1)%practicalMissions.length].id)}>NEXT MISSION <ArrowRight size={14}/></button>
      </div>
    </div>
  </section>;
}
