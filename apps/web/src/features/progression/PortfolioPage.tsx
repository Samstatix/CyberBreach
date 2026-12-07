import { Activity, ArrowUpRight, Award, BookOpen, Flag, ShieldCheck, TerminalSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "./progressionService";
import { getSkillPortfolio } from "./portfolioModel";

export default function PortfolioPage() {
  const { user } = useAuth();
  const { progress, loading } = usePlayerProgress(user?.id);
  const portfolio = getSkillPortfolio(progress);

  return (
    <section className="section-page portfolio-page">
      <div className="eyebrow"><ShieldCheck size={13}/> GUARDIAN RECORD / SKILL PORTFOLIO</div>
      <h1>Show the work behind your progress.</h1>
      <p className="section-description">A transparent record of completed learning activities, verified challenges, practical work and earned platform achievements. Activity evidence is not a certification or an automatic claim of professional competence.</p>
      <section className="portfolio-hero">
        <div><span>FIELD PORTFOLIO</span><h2>{portfolio.completedNodes} / {portfolio.totalNodes}</h2><p>Skill-tree activities with recorded evidence across {portfolio.pathsWithEvidence} learning paths.</p></div>
        <div><strong>{portfolio.achievements.length}</strong><span>RECORDED ACHIEVEMENTS</span><Link to="/progression">OPEN FULL PROGRESSION <ArrowUpRight size={13}/></Link></div>
      </section>
      <div className="portfolio-activity-grid">
        <article><BookOpen size={17}/><strong>{portfolio.activity.lessons}</strong><span>LESSONS</span></article>
        <article><Flag size={17}/><strong>{portfolio.activity.challenges}</strong><span>CTF SOLVES</span></article>
        <article><Activity size={17}/><strong>{portfolio.activity.operations}</strong><span>OPERATIONS</span></article>
        <article><ShieldCheck size={17}/><strong>{portfolio.activity.practiceRooms}</strong><span>PRACTICE ROOMS</span></article>
        <article><TerminalSquare size={17}/><strong>{portfolio.activity.labTasks}</strong><span>LAB TASKS</span></article>
      </div>
      <div className="portfolio-heading"><div><span className="eyebrow">EVIDENCE BY DISCIPLINE</span><h2>Skill development record</h2></div><span>{portfolio.paths.length} PATHS</span></div>
      <div className="portfolio-path-grid">
        {portfolio.paths.map((path) => <article className="portfolio-path" key={path.id}>
          <div><span>{path.accent}</span><strong>{path.completed}/{path.total}</strong></div>
          <h3>{path.title}</h3><p>{path.description}</p>
          <div className="portfolio-track" role="progressbar" aria-label={path.title + " recorded activity"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={path.percent}><span style={{width:path.percent+"%"}}/></div>
          <small>{path.percent}% OF LISTED ACTIVITIES RECORDED</small>
          <ul>{path.nodes.filter((node) => node.completed).slice(0,5).map((node) => <li key={node.id}><ShieldCheck size={12}/>{node.title}</li>)}</ul>
        </article>)}
      </div>
      <div className="portfolio-heading"><div><span className="eyebrow">EARNED RECORDS</span><h2>Achievements</h2></div><span>{portfolio.achievements.length} UNLOCKED</span></div>
      {portfolio.achievements.length ? <div className="portfolio-achievement-grid">{portfolio.achievements.map((item) => <article key={item.slug}><Award size={17}/><div><strong>{item.title}</strong><p>{item.description}</p>{item.unlockedAt && <small>{new Date(item.unlockedAt).toLocaleDateString()}</small>}</div></article>)}</div> : <div className="portfolio-empty"><Award size={21}/><strong>Your first achievement will appear here.</strong><p>Keep learning and practising. Only achievements returned by the existing progression service are displayed.</p></div>}
      <p className="portfolio-footnote">{loading ? "SYNCING YOUR RECORD" : progress.synced ? "ACCOUNT ACTIVITY SYNCED · PRACTICE ROOMS REMAIN BROWSER-LOCAL" : "GUEST / LOCAL ACTIVITY RECORD"}. This portfolio displays recorded activity only; it does not independently assess skill mastery.</p>
    </section>
  );
}
