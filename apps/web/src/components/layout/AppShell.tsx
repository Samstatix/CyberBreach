import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Award, BookOpen, BrainCircuit, Flag, FlaskConical, LayoutDashboard, Menu, Shield, Trophy, Users, UserRound, Building2, Swords, Orbit, ShieldCheck, Radio, Map, FileSearch, BriefcaseBusiness, Compass, Network, FlagTriangleRight, Command } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/AuthProvider";
import { usePlayerProgress } from "../../features/progression/progressionService";
import { supabase } from "../../lib/supabase";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/academy", label: "Cyber Academy", icon: BookOpen },
  { to: "/ctf", label: "CTF Arena", icon: Flag },
  { to: "/labs", label: "Cyber Labs", icon: FlaskConical },
  { to: "/progression", label: "Progression", icon: Award },
  { to: "/chronicle", label: "Story Chronicle", icon: Radio },
  { to: "/campaign", label: "Field Campaign", icon: Map },
  { to: "/investigation", label: "Evidence Board", icon: FileSearch },
  { to: "/portfolio", label: "Skill Portfolio", icon: BriefcaseBusiness },
  { to: "/learning-plan", label: "Adaptive Learning", icon: Compass },
  { to: "/team-operations", label: "Team Operations", icon: Network },
  { to: "/final-campaign", label: "Final Campaign", icon: FlagTriangleRight },
  { to: "/command-center", label: "Command Center", icon: Command },
  { to: "/battles", label: "Battle Arena", icon: Swords },
  { to: "/factions", label: "Factions", icon: Orbit },
  { to: "/hq", label: "Faction HQ", icon: ShieldCheck },
  { to: "/community", label: "Community", icon: Users },
  { to: "/research", label: "AI Security Research", icon: BrainCircuit },
  { to: "/company", label: "Company Workspace", icon: Building2 },
];

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, loading } = useAuth();
  const { progress } = usePlayerProgress(user?.id);
  const [faction,setFaction] = useState<"sentinel"|"phantom"|"rogue"|null>(null);
  const factionTheme = faction === "phantom" ? { accent: "#FF667D", bright: "#FF91A1", dim: "#8F3447", label: "PHANTOM DIVISION", caption: "OFFENSIVE OPERATIONS", brand: "PHANTOM" } : faction === "rogue" ? { accent: "#B7A5FF", bright: "#D1C6FF", dim: "#6655A5", label: "ROGUE NETWORK", caption: "INDEPENDENT OPERATIONS", brand: "ROGUE" } : faction === "sentinel" ? { accent: "#55A8FF", bright: "#8BC5FF", dim: "#285F98", label: "SENTINEL DIVISION", caption: "DEFENCE OPERATIONS", brand: "SENTINEL" } : { accent: "#36B9ED", bright: "#64D0FA", dim: "#176B91", label: "SECURITY TECHNOLOGY", caption: "CYBERBREACH PLATFORM", brand: "CYBERBREACH" };
  const FactionIcon = faction === "phantom" ? Swords : faction === "rogue" ? Orbit : Shield;
  useEffect(()=>{let alive=true;const client=supabase;if(!user||!client){setFaction(null);return;}client.rpc("get_my_onboarding_state").then(({data,error})=>{if(!alive)return;if(!error){const path=(data as {preferred_path?:"sentinel"|"phantom"|"rogue"|null}|null)?.preferred_path;if(path){setFaction(path);return;}}client.rpc("get_faction_status").then(({data:status})=>{if(alive)setFaction((status as {membership?:{faction:"sentinel"|"phantom"|"rogue"}|null}|null)?.membership?.faction||null);});});return()=>{alive=false;};},[user?.id]);

  return (
    <div className={"app-shell faction-shell-"+(faction||"neutral")} style={{"--shell-accent":factionTheme.accent,"--accent":factionTheme.accent,"--accent-bright":factionTheme.bright,"--accent-dim":factionTheme.dim} as React.CSSProperties}>
      <style>{`.faction-shell-sentinel,.faction-shell-phantom,.faction-shell-rogue{--faction-shell-accent:var(--shell-accent)}.faction-shell-sentinel .brand-mark,.faction-shell-phantom .brand-mark,.faction-shell-rogue .brand-mark{color:var(--faction-shell-accent);box-shadow:0 0 18px color-mix(in srgb,var(--faction-shell-accent) 25%,transparent)}.faction-shell-sentinel .nav-link.active,.faction-shell-phantom .nav-link.active,.faction-shell-rogue .nav-link.active{border-left-color:var(--faction-shell-accent)}.faction-shell-sentinel .player-level-mark,.faction-shell-phantom .player-level-mark,.faction-shell-rogue .player-level-mark{border-color:var(--faction-shell-accent);color:var(--faction-shell-accent)}.faction-shell-sentinel .topbar,.faction-shell-phantom .topbar,.faction-shell-rogue .topbar{box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--faction-shell-accent) 18%,transparent)}
      /* PHANTOM: a sharper red operations console, with angular controls and high-contrast command surfaces. */
      .faction-shell-phantom{background:radial-gradient(ellipse at 85% 0%,rgba(255,70,104,.09),transparent 34%),#090a10}.faction-shell-phantom .sidebar{background:linear-gradient(180deg,#160d15,#0d0b11 72%);border-right:1px solid #512432;box-shadow:8px 0 32px rgba(0,0,0,.24)}.faction-shell-phantom .brand-mark{border-radius:4px;background:rgba(255,75,105,.12);border-color:#8b3449}.faction-shell-phantom .brand strong{letter-spacing:2.5px}.faction-shell-phantom .nav-caption{color:#b66a7b}.faction-shell-phantom .nav-link{border-radius:3px;text-transform:uppercase;letter-spacing:.55px;font-size:10px;min-height:41px}.faction-shell-phantom .nav-link.active{background:linear-gradient(90deg,rgba(255,80,112,.17),rgba(255,80,112,.035));border-color:rgba(255,102,125,.2);box-shadow:inset 3px 0 var(--accent)}.faction-shell-phantom .topbar{background:rgba(20,9,16,.92);border-bottom-color:#512432}.faction-shell-phantom .breadcrumb span{color:#ff91a1}.faction-shell-phantom .hero{background:radial-gradient(ellipse at 85% 50%,rgba(255,64,98,.18),transparent 43%),linear-gradient(120deg,#21101a,#100e17 72%);border-color:#512432;border-radius:5px}.faction-shell-phantom .area-card{background:linear-gradient(145deg,#21131c,#120f17);border-color:#46232f;border-radius:5px}.faction-shell-phantom .area-card:hover{border-color:#a7465d}.faction-shell-phantom .area-icon{border-radius:4px;background:rgba(255,80,112,.1);border-color:#713044}.faction-shell-phantom .learning-note{background:rgba(255,80,112,.055);border-color:#512432}.faction-shell-phantom .primary-button{background:linear-gradient(120deg,#b83250,#76243b);border-color:#d14b67;border-radius:3px}
      /* ROGUE: an open, independent workspace with a floating navigation rail and softer modular surfaces. */
      .faction-shell-rogue{background:radial-gradient(ellipse at 75% 0%,rgba(157,130,255,.12),transparent 36%),#0b0a13}.faction-shell-rogue .sidebar{inset:14px auto 14px 14px;width:224px;height:calc(100vh - 28px);border:1px solid #393052;border-radius:18px;background:linear-gradient(165deg,#19152a,#100e1b 75%);padding:24px 14px 16px;box-shadow:0 18px 55px rgba(0,0,0,.3)}.faction-shell-rogue .main-column{margin-left:252px}.faction-shell-rogue .brand-mark{border-radius:14px;background:rgba(183,165,255,.12);border-color:#6655a5}.faction-shell-rogue .brand strong{letter-spacing:2px}.faction-shell-rogue .nav-caption{color:#a99bd9}.faction-shell-rogue .nav-link{border-radius:11px;min-height:44px}.faction-shell-rogue .nav-link.active{background:rgba(183,165,255,.13);border-color:rgba(183,165,255,.22);box-shadow:inset 0 0 0 1px rgba(183,165,255,.05)}.faction-shell-rogue .topbar{background:rgba(11,10,19,.7);border-bottom-color:rgba(91,76,133,.35)}.faction-shell-rogue .hero{background:radial-gradient(ellipse at 85% 40%,rgba(183,165,255,.18),transparent 45%),linear-gradient(135deg,#211c35,#141221 75%);border-color:#393052;border-radius:22px}.faction-shell-rogue .area-card{background:linear-gradient(145deg,rgba(34,29,54,.96),rgba(19,17,32,.96));border-color:#393052;border-radius:16px}.faction-shell-rogue .area-card:hover{border-color:#8070c2}.faction-shell-rogue .area-icon{border-radius:13px;background:rgba(183,165,255,.1);border-color:#514477}.faction-shell-rogue .learning-note{background:rgba(183,165,255,.06);border-color:#393052;border-radius:15px}.faction-shell-rogue .primary-button{background:linear-gradient(120deg,#7761c2,#574493);border-color:#8e7bd2;border-radius:11px}
      @media(max-width:760px){.faction-shell-rogue .sidebar{inset:0 auto 0 0;width:252px;height:100vh;border-radius:0}.faction-shell-rogue .main-column{margin-left:0}}`}</style>
      <aside className={"sidebar " + (open ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-mark"><FactionIcon size={21} /></div>
          <div><strong>CYBERBREACH</strong><span>{factionTheme.label}</span></div>
        </div>
        <div className="nav-caption">{factionTheme.caption}</div>
        <nav className="navigation" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => "nav-link " + (isActive ? "active" : "")}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot"><span className="online-dot" /> SYSTEM ONLINE <small>PLATFORM BUILD 0.4</small></div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>CYBERBREACH</span><b>/</b> {faction ? faction.toUpperCase()+" PROTOCOL" : "SECURITY TECHNOLOGY"}</div>
          <div className="topbar-actions">
            <Link className="player-progress-link" to="/progression" aria-label={"Level " + progress.level + ", " + progress.rank + ", " + progress.totalXp + " XP"}>
              <span className="player-level-mark">LV {progress.level}</span>
              <span className="player-progress-copy"><strong>{progress.rank}</strong><small>{progress.totalXp.toLocaleString()} XP</small></span>
              <Trophy size={15}/>
            </Link>
            <div className="topbar-status"><span className="online-dot" /> DEVELOPMENT ENVIRONMENT</div>
            <Link className="account-link" to="/account"><UserRound size={15}/><span>{loading ? "CHECKING…" : user ? "MY ACCOUNT" : "SIGN IN"}</span></Link>
          </div>
        </header>
        <main className="page-content"><div className="cb-route-scene" key={location.pathname} data-route={location.pathname}><Outlet /></div></main>
        <footer className="site-footer">CYBERBREACH <span>·</span> LEARN WITH PURPOSE. PRACTICE WITH PERMISSION.</footer>
      </div>
    </div>
  );
}
