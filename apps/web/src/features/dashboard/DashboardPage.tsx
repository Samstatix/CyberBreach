import { ArrowUpRight, BookOpen, Flag, FlaskConical, ShieldCheck, Terminal, Users, Crosshair, ScanEye, Route, Compass, Sparkles, Target, Radio, Layers3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";
import { usePlayerProgress } from "../progression/progressionService";

const areas = [
  { title: "Cyber Academy", desc: "Understand the idea first. Learn the tools and techniques one small step at a time.", tag: "LEARN", to: "/academy", icon: BookOpen },
  { title: "CTF Arena", desc: "Six focused categories, serious challenges and hints that teach you how to think.", tag: "CHALLENGE", to: "/ctf", icon: Flag },
  { title: "Cyber Labs", desc: "Use safe browser simulations, incident-response missions and real isolated training environments.", tag: "PRACTICE", to: "/labs", icon: FlaskConical },
  { title: "Community", desc: "Share knowledge, follow the opt-in leaderboard and learn with other practitioners.", tag: "CONNECT", to: "/community", icon: Users },
  { title: "Command Center", desc: "Continue your story, campaigns, investigations and professional development.", tag: "OPERATE", to: "/command-center", icon: Layers3 },
];

type Faction = "sentinel" | "phantom" | "rogue";
type Tile = { eyebrow: string; title: string; copy: string; to: string; icon: typeof BookOpen; action: string };

const phantomTiles: Tile[] = [
  { eyebrow: "01 / RECON", title: "Map the attack surface", copy: "Build a methodical understanding of systems, exposure and trust boundaries.", to: "/academy", icon: ScanEye, action: "BEGIN RECON" },
  { eyebrow: "02 / VALIDATE", title: "Test your assumptions", copy: "Practise security testing in authorised challenges and controlled environments.", to: "/labs", icon: Crosshair, action: "OPEN LABS" },
  { eyebrow: "03 / COMPETE", title: "Enter the arena", copy: "Put your reasoning under pressure in verified challenges and student battles.", to: "/battles", icon: Target, action: "VIEW BATTLES" },
];
const rogueTiles: Tile[] = [
  { eyebrow: "CHOOSE A DIRECTION", title: "Build your own learning route", copy: "Explore topics, discover your interests and shape a path at your own pace.", to: "/academy", icon: Route, action: "EXPLORE ACADEMY" },
  { eyebrow: "LEARN BY DOING", title: "Open a practice space", copy: "Experiment with guided simulations and safe, hands-on learning environments.", to: "/labs", icon: Layers3, action: "FIND A LAB" },
  { eyebrow: "FOLLOW CURIOSITY", title: "Explore the frontier", copy: "Investigate AI security, emerging ideas and the wider learner community.", to: "/research", icon: Sparkles, action: "EXPLORE RESEARCH" },
];

function LearnerProgressCard({ userId }: { userId?: string }) {
  const { progress, loading } = usePlayerProgress(userId);
  return (
    <section className="learner-progress-card" aria-label="Your learning progress">
      <div className="learner-progress-heading">
        <div><span className="eyebrow">YOUR OPERATOR PROFILE</span><h2>{userId ? "Your progress, in one place." : "Start your learning journey."}</h2></div>
        <div className="learner-progress-actions"><Link to="/command-center">OPEN COMMAND CENTER <ArrowUpRight size={14}/></Link><Link to="/chronicle">FOLLOW THE STORY <ArrowUpRight size={14}/></Link><Link to={userId ? "/progression" : "/account"}>{userId ? "VIEW FULL PROFILE" : "CREATE FREE ACCOUNT"} <ArrowUpRight size={14}/></Link></div>
      </div>
      <div className="learner-progress-summary">
        <div><strong>{loading ? "—" : progress.totalXp.toLocaleString()}</strong><span>TOTAL XP</span></div>
        <div><strong>{loading ? "—" : progress.level}</strong><span>LEVEL</span></div>
        <div><strong>{loading ? "—" : progress.lessonsCompleted}</strong><span>LESSONS</span></div>
        <div><strong>{loading ? "—" : progress.challengesSolved}</strong><span>CTF SOLVES</span></div>
      </div>
      <div className="learner-progress-track" role="progressbar" aria-label="Progress to next level" aria-valuenow={loading ? 0 : Math.round(progress.levelProgress)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: (loading ? 0 : progress.levelProgress) + "%" }}/></div>
      <div className="learner-progress-foot"><span>{loading ? "SYNCING PROFILE…" : progress.rank.toUpperCase()}</span><span>{loading ? "" : progress.xpToNextLevel.toLocaleString() + " XP TO NEXT LEVEL"}</span></div>
      {progress.syncWarning && <p className="learner-progress-warning">{progress.syncWarning}</p>}
    </section>
  );
}

function PhantomDashboard() {
  return <section className="faction-dashboard phantom-dashboard">
    <style>{factionDashboardStyles}</style>
    <div className="fd-kicker"><span className="fd-pulse"/> PHANTOM DIVISION / OPERATIONS CONSOLE</div>
    <section className="phantom-hero">
      <div className="phantom-hero-copy">
        <div className="fd-overline"><Crosshair size={13}/> OFFENSIVE SECURITY TRAINING</div>
        <h1>THINK LIKE THE<br/><em>UNKNOWN.</em></h1>
        <p>Every system tells a story. Learn to question it, test it safely and prove what you discover. Your next operation starts here.</p>
        <div className="fd-actions"><Link className="fd-primary" to="/labs">INITIALIZE OPERATION <ArrowUpRight size={15}/></Link><Link className="fd-secondary" to="/battles">ENTER BATTLE ARENA</Link></div>
      </div>
      <div className="phantom-radar" aria-label="Decorative radar illustration"><div className="radar-ring r1"/><div className="radar-ring r2"/><div className="radar-ring r3"/><div className="radar-crosshair"/><span className="radar-dot d1"/><span className="radar-dot d2"/><span className="radar-dot d3"/><span className="radar-label">SIGNAL / ACTIVE</span></div>
      <div className="phantom-hero-foot"><span>VEX / FIELD GUIDE</span><span>AUTHORISED TRAINING ENVIRONMENT</span></div>
    </section>
    <div className="fd-section-head"><div><span className="fd-overline">MISSION SELECT</span><h2>Choose your next operation</h2></div><span className="fd-counter">PHANTOM / 03</span></div>
    <div className="fd-mission-grid">{phantomTiles.map((tile,i)=>{const Icon=tile.icon;return <Link to={tile.to} className="fd-mission-card" key={tile.title}><div className="fd-mission-top"><span>{tile.eyebrow}</span><Icon size={20}/></div><h3>{tile.title}</h3><p>{tile.copy}</p><span className="fd-card-action">{tile.action} <ArrowUpRight size={13}/></span><span className="fd-card-index">0{i+1}</span></Link>;})}</div>
    <div className="fd-bottom-strip"><Radio size={17}/><div><strong>OPERATIONS NOTE</strong><p>Phantom training is about ethical testing, careful evidence and responsible disclosure. Practise only in environments where you have permission.</p></div><Link to="/factions">FACTION HQ <ArrowUpRight size={13}/></Link></div>
  </section>;
}

function RogueDashboard() {
  return <section className="faction-dashboard rogue-dashboard">
    <style>{factionDashboardStyles}</style>
    <div className="fd-kicker"><span className="fd-pulse"/> ROGUE NETWORK / INDEPENDENT WORKSPACE</div>
    <section className="rogue-welcome">
      <div className="rogue-welcome-copy"><span className="fd-overline"><Compass size={14}/> THE INDEPENDENT PATH</span><h1>Curiosity has<br/><em>no boundaries.</em></h1><p>No fixed route. No prescribed specialty. Follow a question, build a skill and let your interests shape what comes next.</p><Link className="fd-primary rogue-primary" to="/academy">DISCOVER YOUR NEXT STEP <ArrowUpRight size={15}/></Link></div>
      <div className="rogue-orbit" aria-hidden="true"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/><div className="orbit-core"><Compass size={42}/></div><span className="orbit-node n1"/><span className="orbit-node n2"/><span className="orbit-node n3"/></div>
      <div className="rogue-welcome-foot"><span>NULL / YOUR WAYFINDER</span><span>INDEPENDENT BY DESIGN</span></div>
    </section>
    <div className="rogue-section-heading"><div><span className="fd-overline">OPEN EXPLORATION</span><h2>Where will curiosity take you?</h2><p>Pick a starting point. You can change direction whenever you like.</p></div><span className="rogue-index">01 — 03</span></div>
    <div className="rogue-explore-grid">{rogueTiles.map((tile,i)=>{const Icon=tile.icon;return <Link to={tile.to} className="rogue-explore-card" key={tile.title}><div className="rogue-card-icon"><Icon size={22}/></div><span className="rogue-card-eyebrow">{tile.eyebrow}</span><h3>{tile.title}</h3><p>{tile.copy}</p><span className="rogue-card-action">{tile.action} <ArrowUpRight size={14}/></span><span className="rogue-card-number">0{i+1}</span></Link>;})}</div>
    <div className="rogue-community-note"><div className="rogue-note-symbol"><Sparkles size={18}/></div><div><strong>Your journey, your definition of progress.</strong><p>Rogue learners are independent in faction identity, not isolated from the community. Learn with others, join teams and enter battles whenever you want.</p></div><Link to="/community">FIND YOUR PEOPLE <ArrowUpRight size={13}/></Link></div>
  </section>;
}

const factionDashboardStyles = `
.faction-dashboard{display:grid;gap:24px}.fd-kicker,.fd-overline,.fd-counter,.fd-mission-top,.fd-card-action,.fd-bottom-strip>div strong,.fd-bottom-strip>a,.rogue-card-eyebrow,.rogue-card-action,.rogue-welcome-foot,.rogue-index,.rogue-community-note>a{font:9px var(--font-mono);letter-spacing:1.25px}.fd-kicker{display:flex;align-items:center;gap:9px;color:var(--text-1)}.fd-pulse{width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px var(--accent)}
.phantom-dashboard{--accent:#ff667d;--accent-bright:#ff9baa;--accent-dim:#8f3447}.phantom-hero{position:relative;min-height:370px;display:grid;grid-template-columns:1.2fr .8fr;align-items:center;gap:18px;padding:34px 38px 58px;overflow:hidden;background:radial-gradient(ellipse at 78% 40%,rgba(255,75,105,.17),transparent 42%),linear-gradient(125deg,#21101a,#100d15 75%);border:1px solid #512432;border-radius:5px}.phantom-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 50%,rgba(255,90,115,.035),transparent);pointer-events:none}.phantom-hero-copy{position:relative;z-index:1}.fd-overline{display:flex;align-items:center;gap:8px;color:#ff91a1}.phantom-hero h1,.rogue-welcome h1{font-size:clamp(37px,5vw,62px);line-height:1.02;letter-spacing:-2px;margin:20px 0}.phantom-hero h1 em{font-style:normal;color:#ff667d}.phantom-hero-copy>p,.rogue-welcome-copy>p{max-width:510px;color:#c2aeb7;font-size:12px;line-height:1.9}.fd-actions{display:flex;gap:11px;flex-wrap:wrap;margin-top:23px}.fd-primary,.fd-secondary{display:inline-flex;align-items:center;gap:9px;padding:12px 15px;font:9px var(--font-mono);letter-spacing:1px}.fd-primary{background:linear-gradient(110deg,#b83250,#76243b);border:1px solid #d14b67;color:#fff}.fd-secondary{border:1px solid #683043;color:#ff9baa}.phantom-radar{position:relative;width:min(260px,100%);aspect-ratio:1;margin:auto;border:1px solid rgba(255,102,125,.32);border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,102,125,.08) 0deg 1deg,transparent 1deg 30deg),radial-gradient(circle,rgba(255,102,125,.09),transparent 70%);box-shadow:0 0 45px rgba(255,80,110,.1),inset 0 0 30px rgba(255,80,110,.08)}.radar-ring{position:absolute;border:1px solid rgba(255,102,125,.28);border-radius:50%;inset:16%}.radar-ring.r2{inset:32%}.radar-ring.r3{inset:48%}.radar-crosshair{position:absolute;inset:50% 5%;height:1px;background:#ff667d55;box-shadow:0 -48px 0 #ff667d25,0 48px 0 #ff667d25;transform:rotate(-35deg)}.radar-dot{position:absolute;width:7px;height:7px;border-radius:50%;background:#ff91a1;box-shadow:0 0 12px #ff667d}.radar-dot.d1{top:27%;left:62%}.radar-dot.d2{top:59%;left:25%}.radar-dot.d3{top:70%;left:72%}.radar-label{position:absolute;bottom:17%;left:0;right:0;text-align:center;color:#ff91a1;font:8px var(--font-mono);letter-spacing:2px}.phantom-hero-foot,.rogue-welcome-foot{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;padding:14px 22px;border-top:1px solid #512432;color:#b66a7b}
.fd-section-head,.rogue-section-heading{display:flex;align-items:end;justify-content:space-between;gap:16px}.fd-section-head h2,.rogue-section-heading h2{margin:7px 0 0;font-size:22px}.fd-counter{color:#b66a7b}.fd-mission-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.fd-mission-card{position:relative;display:flex;flex-direction:column;min-height:220px;padding:18px;overflow:hidden;background:linear-gradient(145deg,#21131c,#120f17);border:1px solid #46232f;border-radius:5px;transition:.18s}.fd-mission-card:hover{transform:translateY(-3px);border-color:#a7465d}.fd-mission-top{display:flex;justify-content:space-between;color:#c27687}.fd-mission-top svg{color:#ff667d}.fd-mission-card h3{margin:25px 0 8px;font-size:15px}.fd-mission-card p{margin:0 0 18px;color:#bcaab2;font-size:11px;line-height:1.8}.fd-card-action{display:flex;align-items:center;gap:6px;margin-top:auto;color:#ff91a1}.fd-card-index{position:absolute;right:13px;bottom:8px;font-size:34px;font-weight:800;color:#ff667d0b}.fd-bottom-strip{display:flex;align-items:center;gap:13px;padding:15px;border:1px solid #512432;background:rgba(255,80,112,.045);color:#ff91a1}.fd-bottom-strip>div{flex:1}.fd-bottom-strip>div strong{color:#ff91a1}.fd-bottom-strip p{margin:5px 0 0;color:#bcaab2;font-size:10px;line-height:1.6}.fd-bottom-strip>a{display:flex;align-items:center;gap:6px;white-space:nowrap}
.rogue-dashboard{--accent:#b7a5ff;--accent-bright:#d1c6ff;--accent-dim:#6655a5}.rogue-welcome{position:relative;min-height:360px;display:grid;grid-template-columns:1.2fr .8fr;align-items:center;gap:18px;padding:34px 38px 60px;overflow:hidden;background:radial-gradient(ellipse at 78% 42%,rgba(183,165,255,.2),transparent 44%),linear-gradient(135deg,#211c35,#141221 75%);border:1px solid #393052;border-radius:22px}.rogue-welcome h1{font-size:clamp(38px,5vw,62px);letter-spacing:-2px}.rogue-welcome h1 em{font-style:normal;color:#c3b5ff}.rogue-welcome-copy>p{color:#c4bddb}.rogue-primary{background:linear-gradient(110deg,#7761c2,#574493);border-color:#8e7bd2;border-radius:11px}.rogue-orbit{position:relative;width:min(270px,100%);aspect-ratio:1;margin:auto;display:grid;place-items:center}.orbit{position:absolute;border:1px solid rgba(183,165,255,.35);border-radius:50%;transform:rotate(-28deg)}.orbit-a{inset:8%;transform:rotate(25deg)}.orbit-b{inset:20%;transform:rotate(-40deg);border-style:dashed}.orbit-c{inset:32%;transform:rotate(65deg)}.orbit-core{width:100px;height:100px;display:grid;place-items:center;border:1px solid #a996ff;border-radius:30px;background:radial-gradient(circle,#514477,#211c35);color:#d1c6ff;box-shadow:0 0 45px rgba(183,165,255,.22)}.orbit-node{position:absolute;width:9px;height:9px;border-radius:50%;background:#d1c6ff;box-shadow:0 0 15px #b7a5ff}.orbit-node.n1{top:15%;left:28%}.orbit-node.n2{right:13%;top:56%}.orbit-node.n3{bottom:13%;left:45%}.rogue-welcome-foot{border-top-color:#393052;color:#a99bd9}.rogue-section-heading h2{font-size:23px}.rogue-section-heading p{margin:7px 0 0;color:#bdb5d6;font-size:11px;line-height:1.7}.rogue-index{color:#a99bd9}.rogue-explore-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.rogue-explore-card{position:relative;display:flex;flex-direction:column;min-height:230px;padding:19px;overflow:hidden;border:1px solid #393052;border-radius:16px;background:linear-gradient(145deg,#221d36,#131120);transition:.18s}.rogue-explore-card:hover{transform:translateY(-3px);border-color:#8070c2}.rogue-card-icon{display:grid;place-items:center;width:42px;height:42px;border:1px solid #514477;border-radius:13px;background:#b7a5ff16;color:#c3b5ff;margin-bottom:17px}.rogue-card-eyebrow{color:#a99bd9}.rogue-explore-card h3{margin:9px 0;font-size:15px}.rogue-explore-card p{margin:0 0 18px;color:#bdb5d6;font-size:11px;line-height:1.8}.rogue-card-action{display:flex;align-items:center;gap:6px;margin-top:auto;color:#c3b5ff}.rogue-card-number{position:absolute;right:12px;bottom:3px;font-size:40px;font-weight:800;color:#b7a5ff0a}.rogue-community-note{display:flex;align-items:center;gap:13px;padding:16px;border:1px solid #393052;border-radius:15px;background:#b7a5ff0b}.rogue-note-symbol{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:#b7a5ff19;color:#c3b5ff}.rogue-community-note>div:nth-child(2){flex:1}.rogue-community-note strong{font-size:12px}.rogue-community-note p{margin:5px 0 0;color:#bdb5d6;font-size:10px;line-height:1.7}.rogue-community-note>a{display:flex;align-items:center;gap:6px;color:#c3b5ff;white-space:nowrap}
@media(max-width:900px){.phantom-hero,.rogue-welcome{grid-template-columns:1fr}.phantom-radar,.rogue-orbit{width:190px}.fd-mission-grid,.rogue-explore-grid{grid-template-columns:1fr}.fd-mission-card,.rogue-explore-card{min-height:180px}}
@media(max-width:600px){.phantom-hero,.rogue-welcome{padding:25px 20px 58px}.phantom-hero h1,.rogue-welcome h1{font-size:42px}.phantom-hero-foot,.rogue-welcome-foot{padding:12px 14px;font-size:7px}.fd-bottom-strip,.rogue-community-note{align-items:flex-start;flex-wrap:wrap}.fd-bottom-strip>a,.rogue-community-note>a{margin-left:48px}}
`;

export default function DashboardPage() {
  const { user } = useAuth();
  const [faction, setFaction] = useState<Faction | null>(null);
  useEffect(() => {
    let alive = true;
    const client = supabase;
    if (!user || !client) { setFaction(null); return; }
    client.rpc("get_my_onboarding_state").then(({data,error})=>{if(!alive)return;const preferred=!error?(data as {preferred_path?:Faction|null}|null)?.preferred_path:null;if(preferred){setFaction(preferred);return;}client.rpc("get_faction_status").then(({data:status})=>{if(!alive)return;const membership=(status as {membership?:{faction:Faction}|null}|null)?.membership;setFaction(membership?.faction||null);});});
    return () => { alive = false; };
  }, [user?.id]);
  if (faction === "phantom") return <><LearnerProgressCard userId={user?.id}/><PhantomDashboard /></>;
  if (faction === "rogue") return <><LearnerProgressCard userId={user?.id}/><RogueDashboard /></>;
  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow"><span className="online-dot" /> CYBERSECURITY TRAINING PLATFORM</div>
          <h1>Learn the skill.<br /><em>Master the challenge.</em></h1>
          <p className="hero-copy">Cybersecurity can feel complicated. We break it into clear explanations, guided practice and challenging missions that help you build real understanding.</p>
          <Link className="primary-button" to="/academy">START LEARNING <ArrowUpRight size={16} /></Link>
        </div>
        <div className="hero-emblem"><div className="emblem-ring"><ShieldCheck size={58} strokeWidth={1.1} /></div><span>THINK · TEST · LEARN</span></div>
      </section>
      <LearnerProgressCard userId={user?.id}/>
      <div className="section-heading"><div><span className="eyebrow">YOUR TRAINING ENVIRONMENT</span><h2>Choose your next move</h2></div><span className="section-note">01 / 05 PILLARS</span></div>
      <section className="area-grid">
        {areas.map(({ title, desc, tag, to, icon: Icon }) => (
          <Link className="area-card" to={to} key={title}>
            <div className="area-card-top"><span className="area-icon"><Icon size={21} /></span><span className="area-tag">{tag}</span></div>
            <h3>{title}</h3><p>{desc}</p><span className="card-link">EXPLORE <ArrowUpRight size={14} /></span>
          </Link>
        ))}
        <Link className="area-card research-card" to="/research">
          <div className="area-card-top"><span className="area-icon"><Terminal size={21} /></span><span className="area-tag">RESEARCH</span></div>
          <h3>AI Security Research</h3><p>Explore prompt injection, agent security, model abuse and adversarial machine learning.</p><span className="card-link">EXPLORE <ArrowUpRight size={14} /></span>
        </Link>
      </section>
      <section className="learning-note">
        <div className="note-symbol">i</div><div><strong>Our learning promise</strong><p>Simple explanations are the starting point, not the finish line. Our original challenges progress from medium to expert, with optional hints and post-solve explanations.</p></div>
      </section>
    </>
  );
}
