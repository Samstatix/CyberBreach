import { Link, NavLink, Outlet } from "react-router-dom";
import { Award, BookOpen, BrainCircuit, Flag, FlaskConical, LayoutDashboard, Menu, Shield, Trophy, Users, UserRound, Building2, Swords, Orbit } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/AuthProvider";
import { usePlayerProgress } from "../../features/progression/progressionService";
import CyroAssistant from "../cyro/CyroAssistant";
import { supabase } from "../../lib/supabase";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/academy", label: "Cyber Academy", icon: BookOpen },
  { to: "/ctf", label: "CTF Arena", icon: Flag },
  { to: "/labs", label: "Cyber Labs", icon: FlaskConical },
  { to: "/progression", label: "Progression", icon: Award },
  { to: "/battles", label: "Battle Arena", icon: Swords },
  { to: "/factions", label: "Factions", icon: Orbit },
  { to: "/community", label: "Community", icon: Users },
  { to: "/research", label: "AI Security Research", icon: BrainCircuit },
  { to: "/company", label: "Company Workspace", icon: Building2 },
];

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const { progress } = usePlayerProgress(user?.id);
  const [faction,setFaction] = useState<"sentinel"|"phantom"|"rogue"|null>(null);
  useEffect(()=>{let alive=true;if(!user||!supabase){setFaction(null);return;}supabase.rpc("get_faction_status").then(({data})=>{if(alive)setFaction((data as {membership?:{faction:"sentinel"|"phantom"|"rogue"}|null}|null)?.membership?.faction||null);});return()=>{alive=false;};},[user?.id]);

  return (
    <div className={"app-shell faction-shell-"+(faction||"neutral")} style={{"--shell-accent":faction==="sentinel"?"#55A8FF":faction==="phantom"?"#FF667D":faction==="rogue"?"#B7A5FF":"#8FB8D9"} as React.CSSProperties}>
      <style>{`.faction-shell-sentinel,.faction-shell-phantom,.faction-shell-rogue{--faction-shell-accent:var(--shell-accent)}.faction-shell-sentinel .brand-mark,.faction-shell-phantom .brand-mark,.faction-shell-rogue .brand-mark{color:var(--faction-shell-accent);box-shadow:0 0 18px color-mix(in srgb,var(--faction-shell-accent) 25%,transparent)}.faction-shell-sentinel .nav-link.active,.faction-shell-phantom .nav-link.active,.faction-shell-rogue .nav-link.active{border-left-color:var(--faction-shell-accent)}.faction-shell-sentinel .player-level-mark,.faction-shell-phantom .player-level-mark,.faction-shell-rogue .player-level-mark{border-color:var(--faction-shell-accent);color:var(--faction-shell-accent)}.faction-shell-sentinel .topbar,.faction-shell-phantom .topbar,.faction-shell-rogue .topbar{box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--faction-shell-accent) 18%,transparent)}`}</style>
      <aside className={"sidebar " + (open ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-mark"><Shield size={21} /></div>
          <div><strong>CYBERBREACH</strong><span>SECURITY TECHNOLOGY</span></div>
        </div>
        <div className="nav-caption">CYBERBREACH PLATFORM</div>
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
        <main className="page-content"><Outlet /></main>
        <footer className="site-footer">CYBERBREACH <span>·</span> LEARN WITH PURPOSE. PRACTICE WITH PERMISSION.</footer>
        {user && <CyroAssistant />}
      </div>
    </div>
  );
}
