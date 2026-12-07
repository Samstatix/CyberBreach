import { Activity, ArrowUpRight, Award, BookOpen, BrainCircuit, BriefcaseBusiness, FileSearch, Flag, FlaskConical, Radio, ShieldCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";

const destinations = [
  { to: "/chronicle", title: "Story Chronicle", description: "Read the shared history and make personal narrative decisions.", label: "STORY", icon: Radio },
  { to: "/campaign", title: "Field Campaign", description: "Follow the evidence-gated mission sequence from foundations to response.", label: "MISSIONS", icon: Flag },
  { to: "/investigation", title: "Evidence Board", description: "Review synthetic evidence and compare competing hypotheses.", label: "INVESTIGATION", icon: FileSearch },
  { to: "/portfolio", title: "Skill Portfolio", description: "See recorded learning activity and earned achievements.", label: "DEVELOPMENT", icon: BriefcaseBusiness },
  { to: "/learning-plan", title: "Adaptive CYRO", description: "Check your foundations and get grounded revision suggestions.", label: "MENTOR", icon: BrainCircuit },
  { to: "/team-operations", title: "Team Operations", description: "Practise incident-response roles and evidence handoffs.", label: "TABLETOP", icon: Users },
  { to: "/final-campaign", title: "The Breach", description: "Complete the final defensive incident-response capstone.", label: "CAPSTONE", icon: ShieldCheck },
];

export default function CommandCenterPage() {
  const { user } = useAuth();
  const { progress, loading } = usePlayerProgress(user?.id);
  return (
    <section className="section-page command-center-page">
      <div className="eyebrow"><Activity size={13}/> CYBERBREACH / COMMAND CENTER</div>
      <h1>Your next operation starts here.</h1>
      <p className="section-description">One place to move between the CyberBreach story, guided missions, investigations, skill development, CYRO coaching and the final campaign.</p>
      <section className="command-center-hero"><div><span>LEARN / INVESTIGATE / RESPOND</span><h2>Build capability through evidence.</h2><p>Every destination uses the platform's existing learning activities. Story choices, review marks and tabletop decisions are clearly labelled when they are stored only in this browser.</p></div><div><Award size={19}/><strong>{loading ? "—" : progress.achievements.length}</strong><span>RECORDED ACHIEVEMENTS</span><Link to="/portfolio">VIEW PORTFOLIO <ArrowUpRight size={13}/></Link></div></section>
      <div className="command-center-stats"><article><BookOpen size={16}/><strong>{loading ? "—" : progress.lessonsCompleted}</strong><span>LESSONS</span></article><article><Flag size={16}/><strong>{loading ? "—" : progress.challengesSolved}</strong><span>CTF SOLVES</span></article><article><Activity size={16}/><strong>{loading ? "—" : progress.missionsCompleted}</strong><span>OPERATIONS</span></article><article><FlaskConical size={16}/><strong>{loading ? "—" : progress.labTasksCompleted + progress.practiceRoomsCompleted}</strong><span>HANDS-ON ACTIVITIES</span></article></div>
      <div className="command-center-heading"><div><span className="eyebrow">PLATFORM DESTINATIONS</span><h2>Choose your next step</h2></div><Link to="/dashboard">BACK TO DASHBOARD <ArrowUpRight size={13}/></Link></div>
      <div className="command-center-grid">{destinations.map((item) => {const Icon=item.icon;return <Link to={item.to} className="command-center-card" key={item.to}><div><span>{item.label}</span><Icon size={19}/></div><h3>{item.title}</h3><p>{item.description}</p><strong>OPEN AREA <ArrowUpRight size={13}/></strong></Link>;})}</div>
      {progress.syncWarning && <p className="command-center-warning" role="status">{progress.syncWarning}</p>}
    </section>
  );
}
