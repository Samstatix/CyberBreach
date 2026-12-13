import { useState } from "react";
import { getCompletedInteractiveMissionIds, markInteractiveMissionComplete, resetInteractiveMissionProgress } from "../../lib/interactiveMissionProgress";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, RotateCcw, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import {
  checkMissionAnswer, getMissionHint, getMissionStages, practicalMissions,
  type PracticalMissionId,
} from "./interactiveMissions";

type MissionAnswers = Partial<Record<PracticalMissionId, string[]>>;
type MissionHints = Partial<Record<PracticalMissionId, number[]>>;
type MissionChecks = Partial<Record<PracticalMissionId, boolean[]>>;
type MissionStages = Partial<Record<PracticalMissionId, number>>;

export default function InteractiveMissionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("mission");
  const activeId: PracticalMissionId = practicalMissions.some((item) => item.id === requestedId)
    ? requestedId as PracticalMissionId
    : "linux";
  const [answers, setAnswers] = useState<MissionAnswers>({});
  const [hintLevels, setHintLevels] = useState<MissionHints>({});
  const [checked, setChecked] = useState<MissionChecks>({});
  const [stageIndexes, setStageIndexes] = useState<MissionStages>({});
  const [savedCompletedMissionIds, setSavedCompletedMissionIds] = useState<PracticalMissionId[]>(() => getCompletedInteractiveMissionIds());

  const mission = practicalMissions.find((item) => item.id === activeId)!;
  const stages = getMissionStages(mission);
  const stageIndex = Math.min(stageIndexes[activeId] ?? 0, stages.length - 1);
  const stage = stages[stageIndex];
  const answer = answers[activeId]?.[stageIndex] ?? "";
  const stageChecked = checked[activeId]?.[stageIndex] === true;
  const isCorrect = stageChecked && checkMissionAnswer(stage, answer);
  const roomPreviouslyCompleted = savedCompletedMissionIds.includes(activeId);
  const completedStages = roomPreviouslyCompleted ? stages.length : stages.filter((item, index) =>
    checked[activeId]?.[index] === true && checkMissionAnswer(item, answers[activeId]?.[index] ?? "")
  ).length;
  const roomCompleted = completedStages === stages.length;
  const hintLevel = hintLevels[activeId]?.[stageIndex] ?? 0;
  const completedRooms = savedCompletedMissionIds.length;

  function chooseMission(id: PracticalMissionId) {
    setSearchParams({ mission: id });
  }

  function chooseStage(index: number) {
    if (index <= completedStages && index >= 0 && index < stages.length) {
      setStageIndexes((current) => ({ ...current, [activeId]: index }));
    }
  }

  function updateAnswer(value: string) {
    setAnswers((current) => {
      const next = [...(current[activeId] ?? [])];
      next[stageIndex] = value;
      return { ...current, [activeId]: next };
    });
    setChecked((current) => {
      const next = [...(current[activeId] ?? [])];
      next[stageIndex] = false;
      return { ...current, [activeId]: next };
    });
  }

  function revealHint() {
    setHintLevels((current) => {
      const next = [...(current[activeId] ?? [])];
      next[stageIndex] = Math.min(3, (next[stageIndex] ?? 0) + 1);
      return { ...current, [activeId]: next };
    });
  }

  function checkFinding() {
    const correct = checkMissionAnswer(stage, answer);
    const earlierStagesVerified = stages.slice(0, stageIndex).every((item, index) =>
      checked[activeId]?.[index] === true && checkMissionAnswer(item, answers[activeId]?.[index] ?? "")
    );
    setChecked((current) => {
      const next = [...(current[activeId] ?? [])];
      next[stageIndex] = true;
      return { ...current, [activeId]: next };
    });
    if (correct && earlierStagesVerified && stageIndex === stages.length - 1) {
      setSavedCompletedMissionIds(markInteractiveMissionComplete(activeId));
    }
  }

  function advanceStage() {
    if (isCorrect && stageIndex < stages.length - 1) {
      setStageIndexes((current) => ({ ...current, [activeId]: stageIndex + 1 }));
    }
  }

  function resetMission() {
    setAnswers((current) => ({ ...current, [activeId]: [] }));
    setChecked((current) => ({ ...current, [activeId]: [] }));
    setHintLevels((current) => ({ ...current, [activeId]: [] }));
    setStageIndexes((current) => ({ ...current, [activeId]: 0 }));
    setSavedCompletedMissionIds(resetInteractiveMissionProgress(activeId));
  }

  const missionIndex = practicalMissions.findIndex((item) => item.id === activeId);
  const previousMission = practicalMissions[(missionIndex + practicalMissions.length - 1) % practicalMissions.length];
  const nextMission = practicalMissions[(missionIndex + 1) % practicalMissions.length];

  return (
    <section className="section-page labs-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">PRACTICE / INTERACTIVE MISSION ROOMS</div>
      <h1>Investigate the evidence. Complete the room.</h1>
      <p className="section-description">Sixteen guided rooms across Linux, networking, web security, SOC operations, forensics, Python, cloud, identity, DevSecOps, connected devices, malware triage, incident response, cryptography, reverse engineering, binary safety and OSINT. Six advanced rooms contain three linked checkpoints each.</p>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Training simulation only. Every record is fictional and fixed in the browser. No real host, network, account, binary or external website is contacted. Room completion is practice feedback, not a certification or competitive CTF score.</span></div>
      <div className="course-progress-panel">
        <div className="course-progress-copy"><div><strong>Room progress</strong><span>{completedRooms} of {practicalMissions.length} investigations completed</span></div><strong>{Math.round(completedRooms / practicalMissions.length * 100)}%</strong></div>
        <div className="course-progress-track"><span style={{ width: (completedRooms / practicalMissions.length * 100) + "%" }}/></div>
      </div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Practical mission disciplines">
        {practicalMissions.map((item, index) => (
          <button type="button" key={item.id} role="tab" aria-selected={activeId === item.id} className={activeId === item.id ? "selected" : ""} onClick={() => chooseMission(item.id)}>
            {String(index + 1).padStart(2, "0")} · {item.discipline}
          </button>
        ))}
      </div>
      <div className="workbench-module">
        <div className="workbench-module-heading">
          <span className="eyebrow">{mission.level} / {mission.discipline} / {stages.length} CHECKPOINT{stages.length === 1 ? "" : "S"}</span>
          <h2>{mission.title}</h2>
          <p>{mission.objective}</p>
        </div>
        <div className="workbench-learning compact"><strong>Room briefing</strong><p>{mission.brief}</p></div>
        <div className="mission-stage-panel">
          <div className="mission-stage-heading"><span className="eyebrow">ROOM CHECKPOINTS</span><span>{completedStages} / {stages.length} VERIFIED</span></div>
          {roomPreviouslyCompleted && <p className="mission-local-completion"><CheckCircle2 size={13}/> Previously completed · saved in this browser · no XP awarded</p>}
          <div className={`mission-stage-track stages-${stages.length}`} role="group" aria-label="Room checkpoints">
            {stages.map((item, index) => {
              const isStageComplete = checked[activeId]?.[index] === true && checkMissionAnswer(item, answers[activeId]?.[index] ?? "");
              return (
                <button type="button" key={item.id} className={stageIndex === index ? "active" : isStageComplete ? "complete" : ""} aria-current={stageIndex === index ? "step" : undefined} disabled={index > completedStages} onClick={() => chooseStage(index)}>
                  <span>{isStageComplete ? <CheckCircle2 size={14}/> : String(index + 1).padStart(2, "0")}</span>
                  <small>{item.title}</small>
                </button>
              );
            })}
          </div>
          <div className="course-progress-track"><span style={{ width: (completedStages / stages.length * 100) + "%" }}/></div>
        </div>
        <div className="workbench-grid">
          <div className="workbench-result-card">
            <span className="eyebrow">{stage.evidenceTitle}</span>
            <h3 className="mission-stage-title">{stage.title}</h3>
            <pre className="web-security-code">{stage.evidence.join("\n")}</pre>
            <p className="workbench-hint">Evidence is fictional and fixed for this checkpoint. Read every entry before submitting your finding.</p>
          </div>
          <div className="workbench-control-card">
            <span className="eyebrow">CHECKPOINT {String(stageIndex + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}</span>
            <label className="guided-exercise-question" htmlFor="mission-answer">{stage.task}</label>
            <div className="guided-exercise-answer-row">
              <input id="mission-answer" value={answer} onChange={(event) => updateAnswer(event.target.value)} placeholder="Enter your finding..." disabled={isCorrect}/>
              <button type="button" onClick={checkFinding} disabled={!answer.trim() || isCorrect}>CHECK FINDING</button>
            </div>
            {stageChecked && (
              <div className={isCorrect ? "guided-exercise-feedback correct" : "guided-exercise-feedback"} role="status">
                <strong>{isCorrect ? "Checkpoint verified" : "Not quite — inspect the evidence again"}</strong>
                <p>{isCorrect ? stage.explanation : "Your answer does not match the expected finding. Re-read the evidence, use a hint if needed, and try again."}</p>
                {isCorrect && <p><strong>Professional takeaway:</strong> {stage.takeaway}</p>}
              </div>
            )}
            {!isCorrect && (
              <div className="guided-exercise-hints">
                <button type="button" onClick={revealHint} disabled={hintLevel >= 3}><CircleHelp size={14}/>{hintLevel === 0 ? "GET FIRST HINT" : "REVEAL NEXT HINT"}</button>
                {hintLevel > 0 && <p><strong>Hint {hintLevel} / 3:</strong> {getMissionHint(stage, hintLevel - 1)}</p>}
              </div>
            )}
            <div className="guided-exercise-answer-row mission-stage-actions">
              <button type="button" className="secondary-button" onClick={resetMission}><RotateCcw size={14}/> RESET ROOM</button>
              {isCorrect && stageIndex < stages.length - 1 && <button type="button" onClick={advanceStage}>NEXT CHECKPOINT <ArrowRight size={14}/></button>}
              {roomCompleted && <span className="web-status-ok"><CheckCircle2 size={15}/> ROOM COMPLETE</span>}
            </div>
          </div>
        </div>
        <div className="workbench-learning"><strong>Professional debrief</strong><p>Explain why your finding is supported by the evidence, what the evidence cannot prove, and which safe next action would reduce risk. A correct checkpoint is a learning milestone, not proof of professional mastery.</p></div>
        <div className="guided-exercise-answer-row">
          <button type="button" className="secondary-button" onClick={() => chooseMission(previousMission.id)}>PREVIOUS ROOM</button>
          <button type="button" onClick={() => chooseMission(nextMission.id)}>NEXT ROOM <ArrowRight size={14}/></button>
        </div>
      </div>
    </section>
  );
}
