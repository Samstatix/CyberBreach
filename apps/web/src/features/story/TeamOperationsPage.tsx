import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, Flag, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useLearnerWorkspace } from "../../lib/learnerWorkspace";
import { LearnerWorkspaceStatus } from "./LearnerWorkspaceStatus";
import {
  getTeamMissionSummary,
  getTeamOperationsStorageKey,
  recordTeamTask,
  teamRoles,
  teamTasks,
  validateTeamTaskRecords,
  type TeamTaskRecord,
} from "./teamOperations";

const EMPTY_TEAM_RECORDS: TeamTaskRecord[] = [];

export default function TeamOperationsPage() {
  const { user } = useAuth();
  const storageKey = getTeamOperationsStorageKey(user?.id);
  const {
    records,
    updateRecords,
    syncState,
    syncError,
    retrySync,
    isCloudEnabled,
  } = useLearnerWorkspace<TeamTaskRecord[]>({
    userId: user?.id,
    workspaceKey: "team_operations",
    storageKey,
    initialValue: EMPTY_TEAM_RECORDS,
    validate: validateTeamTaskRecords,
  });
  const [answers, setAnswers] = useState<Record<string,string>>({});
  const [checked, setChecked] = useState<Record<string,boolean>>({});
  const [answerScope, setAnswerScope] = useState(storageKey);
  const currentAnswers = answerScope === storageKey ? answers : {};
  const currentChecked = answerScope === storageKey ? checked : {};
  const summary = useMemo(() => getTeamMissionSummary(records), [records]);

  useEffect(() => {
    setAnswerScope(storageKey);
    setAnswers({});
    setChecked({});
  }, [storageKey]);

  function submit(taskId: string) {
    const answer = currentAnswers[taskId] ?? records.find((record) => record.taskId === taskId)?.selectedOption;
    if (!answer) return;
    updateRecords((current) => recordTeamTask(current, taskId, answer));
    setChecked((current) => ({...current,[taskId]:true}));
  }

  return (
    <section className="section-page team-ops-page">
      <div className="eyebrow"><Users size={13}/> TEAM OPERATIONS / COOPERATIVE TABLETOP</div>
      <h1>One incident. Three responsibilities. One shared response.</h1>
      <p className="section-description">Work through a simulated incident by taking the perspective of an Incident Commander, Threat Analyst and Evidence Custodian. Each role has a handoff that helps the next role do its work.</p>
      <div className="team-ops-safety"><ShieldCheck size={16}/> This is a single-player tabletop simulation of a team workflow. It does not create real teams, invite other users or synchronize decisions between accounts. All scenario data is fictional. Decisions are stored in your browser and, when signed in with account sync enabled, in your private learner workspace. This tabletop does not create live teams.</div>
      <section className="team-ops-hero"><div><span>SCENARIO / 01</span><h2>The Signal at the Edge</h2><p>A synthetic district reports an unusual sign-in, a DNS burst and an endpoint alert. The cause is unknown. Your team must coordinate a proportionate, evidence-led response.</p></div><div><strong>{summary.completed}/{summary.total}</strong><span>ROLE TASKS COMPLETED</span><div className="team-ops-track"><span style={{width:(summary.completed/summary.total*100)+"%"}}/></div></div></section>
      <div className="team-role-grid">{teamRoles.map((role) => <article key={role.id}><Users size={16}/><span>{role.title.toUpperCase()}</span><p>{role.responsibility}</p></article>)}</div>
      <div className="team-task-list">{teamTasks.map((task,index) => {
        const record = records.find((item) => item.taskId === task.id);
        const isChecked = currentChecked[task.id] ?? Boolean(record);
        const correct = record?.correct === true;
        const role = teamRoles.find((item) => item.id === task.role)!;
        return <article className={"team-task" + (correct ? " is-complete" : "")} key={task.id}>
          <div className="team-task-top"><span>HANDOFF {String(index+1).padStart(2,"0")}</span><strong>{role.title.toUpperCase()}</strong></div>
          <h3>{task.title}</h3><p>{task.brief}</p>
          <div className="team-task-options">{task.options.map((option) => <label className={(currentAnswers[task.id] ?? record?.selectedOption) === option.id ? "selected" : ""} key={option.id}><input type="radio" name={task.id} value={option.id} checked={(currentAnswers[task.id] ?? record?.selectedOption ?? "") === option.id} onChange={() => {setAnswers((current) => ({...current,[task.id]:option.id}));setChecked((current) => ({...current,[task.id]:false}));}}/><span>{option.label}</span></label>)}</div>
          <button type="button" className="team-task-submit" disabled={!(currentAnswers[task.id] ?? record?.selectedOption)} onClick={() => submit(task.id)}>CONFIRM ROLE DECISION <Flag size={13}/></button>
          {isChecked && <div className={"team-task-feedback" + (correct ? " correct" : " incorrect")}><strong>{correct ? <><CheckCircle2 size={13}/> HANDOFF ACCEPTED</> : "REVIEW THE DECISION"}</strong><p>{task.feedback}</p>{correct && <small>NEXT HANDOFF: {task.handoff}</small>}</div>}
        </article>;
      })}</div>
      <section className="team-ops-footer"><ClipboardList size={18}/><div><strong>Team debrief</strong><p>{summary.allRolesCovered ? "All three role responsibilities have been completed in this tabletop. The team has a scoped response, a reasoned analysis and a documented evidence handoff." : "Complete each role task to assemble the team debrief. A correct response is required for a role to count as covered."}</p><small>{summary.completed} OF {summary.total} ROLE HANDOFFS RECORDED · NO XP OR COMPETITIVE SCORE AWARDED</small></div></section>
      <LearnerWorkspaceStatus state={syncState} cloudEnabled={isCloudEnabled} error={syncError} onRetry={retrySync} />
    </section>
  );
}
