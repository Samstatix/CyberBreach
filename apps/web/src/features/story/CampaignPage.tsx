import { useMemo } from "react";
import { Activity, ArrowUpRight, BookOpen, CheckCircle2, Flag, LockKeyhole, Radio, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { getCampaignMissions, getCampaignSummary } from "./campaignMissions";

export default function CampaignPage() {
  const { user } = useAuth();
  const { progress, loading } = usePlayerProgress(user?.id);
  const missions = useMemo(() => getCampaignMissions(progress), [progress]);
  const summary = useMemo(() => getCampaignSummary(missions), [missions]);

  return (
    <section className="section-page campaign-page">
      <div className="eyebrow campaign-eyebrow"><Radio size={13}/> CYBERBREACH / FIELD CAMPAIGN</div>
      <h1>Every investigation begins with a question.</h1>
      <p className="section-description">A guided campaign that connects Academy learning, controlled CTF challenges and practical training. Each milestone opens from evidence already recorded on your learner profile—no invented mission completions or bonus XP.</p>

      <section className="campaign-hero">
        <div><span>CAMPAIGN / 01</span><h2>The Signal at the Edge</h2><p>A district has reported an unfamiliar pattern. Your task is to establish a baseline, test a hypothesis, inspect safe training evidence and plan a proportionate response. The signal is a lead—not proof of an attack.</p><Link to="/chronicle">READ THE SHARED STORY <ArrowUpRight size={14}/></Link></div>
        <div className="campaign-meter"><span>FIELD MILESTONES</span><strong>{summary.completed}/{summary.total}</strong><div className="campaign-meter-track" role="progressbar" aria-label="Campaign evidence milestones" aria-valuemin={0} aria-valuemax={100} aria-valuenow={summary.percent}><span style={{width: summary.percent + "%"}}/></div><b>{summary.percent}%</b><small>{loading ? "SYNCING PROGRESS" : progress.synced ? "ACCOUNT ACTIVITY SYNCED" : "LOCAL / PARTIAL RECORD"}</small></div>
      </section>

      <section className="campaign-safety"><ShieldCheck size={17}/><span>Training simulation only. Launch links open existing CyberBreach learning areas. No external target, real account or production system is contacted.</span></section>

      <div className="campaign-heading"><div><span className="eyebrow">MISSION SEQUENCE</span><h2>Five connected milestones</h2></div><span>{summary.completed} EVIDENCE MILESTONES MET</span></div>
      <div className="campaign-mission-list">
        {missions.map((mission) => (
          <article className={"campaign-mission" + (mission.evidenceComplete ? " is-complete" : mission.unlocked ? " is-open" : " is-locked")} key={mission.id}>
            <div className="campaign-mission-number">{mission.evidenceComplete ? <CheckCircle2 size={19}/> : mission.unlocked ? <Activity size={19}/> : <LockKeyhole size={19}/>}</div>
            <div className="campaign-mission-main">
              <div className="campaign-mission-meta"><span>MISSION {String(mission.sequence).padStart(2,"0")} / {mission.discipline}</span><strong>{mission.evidenceComplete ? "EVIDENCE MET" : mission.unlocked ? "AVAILABLE" : "LOCKED"}</strong></div>
              <h3>{mission.title}</h3>
              <p className="campaign-briefing">{mission.briefing}</p>
              <p className="campaign-objective"><b>OBJECTIVE</b> {mission.objective}</p>
              {mission.requirements.length > 0 && <div className="campaign-requirements">{mission.requirements.map((item) => <span key={item.key} className={item.met ? "met" : ""}>{item.met ? <CheckCircle2 size={12}/> : <Flag size={12}/>} {item.label}: {Math.min(item.current,item.required)}/{item.required}</span>)}</div>}
              {mission.unlocked && <Link to={mission.launchPath}>{mission.launchLabel} <ArrowUpRight size={13}/></Link>}
              {!mission.unlocked && <small>Meet the earlier milestone and the evidence requirements to open this mission.</small>}
            </div>
          </article>
        ))}
      </div>

      <section className="campaign-footer"><BookOpen size={18}/><div><strong>Progress is evidence, not a shortcut.</strong><p>Campaign milestones reflect existing lessons, CTF solves and hands-on activity. Launching a learning area does not complete a milestone; the corresponding activity must actually be recorded. This campaign adds no separate XP or score.</p></div></section>
    </section>
  );
}
