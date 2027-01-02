import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Award, BookOpen, BrainCircuit, Flag, FlaskConical, LayoutDashboard, Menu, Shield, Trophy, Users, UserRound, Building2, Swords, Orbit, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../features/auth/AuthProvider";
import { usePlayerProgress } from "../../features/progression/progressionService";
import { supabase } from "../../lib/supabase";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/academy", label: "Cyber Academy", icon: BookOpen },
  { to: "/ctf", label: "CTF Arena", icon: Flag },
  { to: "/labs", label: "Cyber Labs", icon: FlaskConical },
  { to: "/progression", label: "Progression", icon: Award },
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
  const drawer=useRef<HTMLDialogElement>(null);
  const main=useRef<HTMLElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const previous=useRef(location.pathname);
  function closeMenu(){
    if(drawer.current?.open)drawer.current.close();
    setOpen(false);
  }
  function showMenu(){
    if(!drawer.current || drawer.current.open)return;
    drawer.current.showModal();
    setOpen(true);
  }
  useEffect(()=>{
    const desktop=window.matchMedia("(min-width: 761px)");
    function resize(){
      if(desktop.matches && drawer.current?.open){
        closeMenu();
        main.current?.focus({preventScroll:true});
      }else if(!desktop.matches && document.activeElement?.closest(".cb-desktop-nav")){
        trigger.current?.focus();
      }
    }
    desktop.addEventListener("change",resize);
    return ()=>desktop.removeEventListener("change",resize);
  },[]);
  useEffect(()=>{
    if(previous.current===location.pathname)return;
    previous.current=location.pathname;
    closeMenu();
    if(!location.hash)main.current?.focus({preventScroll:true});
  },[location.pathname,location.hash]);
  const { user, loading } = useAuth();
  const { progress } = usePlayerProgress(user?.id);
  const [faction,setFaction] = useState<"sentinel"|"phantom"|"rogue"|null>(null);
  const factionTheme = faction === "phantom" ? { accent: "#FF667D", bright: "#FF91A1", dim: "#8F3447", label: "PHANTOM DIVISION", caption: "OFFENSIVE OPERATIONS", brand: "PHANTOM" } : faction === "rogue" ? { accent: "#B7A5FF", bright: "#D1C6FF", dim: "#6655A5", label: "ROGUE NETWORK", caption: "INDEPENDENT OPERATIONS", brand: "ROGUE" } : faction === "sentinel" ? { accent: "#55A8FF", bright: "#8BC5FF", dim: "#285F98", label: "SENTINEL DIVISION", caption: "DEFENCE OPERATIONS", brand: "SENTINEL" } : { accent: "#36B9ED", bright: "#64D0FA", dim: "#176B91", label: "SECURITY TECHNOLOGY", caption: "CYBERBREACH PLATFORM", brand: "CYBERBREACH" };
  const FactionIcon = faction === "phantom" ? Swords : faction === "rogue" ? Orbit : Shield;
  useEffect(()=>{let alive=true;const client=supabase;if(!user||!client){setFaction(null);return;}client.rpc("get_my_onboarding_state").then(({data,error})=>{if(!alive)return;if(!error){const path=(data as {preferred_path?:"sentinel"|"phantom"|"rogue"|null}|null)?.preferred_path;if(path){setFaction(path);return;}}client.rpc("get_faction_status").then(({data:status})=>{if(alive)setFaction((status as {membership?:{faction:"sentinel"|"phantom"|"rogue"}|null}|null)?.membership?.faction||null);});});return()=>{alive=false;};},[user?.id]);

  const navigation=<>
        <div className="brand">
          <div className="brand-mark"><FactionIcon size={21} /></div>
          <div><strong>CYBERBREACH</strong><span>{factionTheme.label}</span></div>
        </div>
        <div className="nav-caption">{factionTheme.caption}</div>
        <nav className="navigation" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => "nav-link " + (isActive ? "active" : "")}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot"> CYBERBREACH <small>LEARNING PLATFORM</small></div>
  </>;
  return (
    <div className={"app-shell faction-shell-"+(faction||"neutral")} style={{"--shell-accent":factionTheme.accent,"--accent":factionTheme.accent,"--accent-bright":factionTheme.bright,"--accent-dim":factionTheme.dim} as React.CSSProperties}>
      <style>{`.faction-shell-sentinel,.faction-shell-phantom,.faction-shell-rogue{--faction-shell-accent:var(--shell-accent)}.faction-shell-sentinel .brand-mark,.faction-shell-phantom .brand-mark,.faction-shell-rogue .brand-mark{color:var(--faction-shell-accent);box-shadow:0 0 18px color-mix(in srgb,var(--faction-shell-accent) 25%,transparent)}.faction-shell-sentinel .nav-link.active,.faction-shell-phantom .nav-link.active,.faction-shell-rogue .nav-link.active{border-left-color:var(--faction-shell-accent)}.faction-shell-sentinel .player-level-mark,.faction-shell-phantom .player-level-mark,.faction-shell-rogue .player-level-mark{border-color:var(--faction-shell-accent);color:var(--faction-shell-accent)}.faction-shell-sentinel .topbar,.faction-shell-phantom .topbar,.faction-shell-rogue .topbar{box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--faction-shell-accent) 18%,transparent)}
      /* PHANTOM: a sharper red operations console, with angular controls and high-contrast command surfaces. */
      .faction-shell-phantom{background:radial-gradient(ellipse at 85% 0%,rgba(255,70,104,.09),transparent 34%),#090a10}.faction-shell-phantom .sidebar{background:linear-gradient(180deg,#160d15,#0d0b11 72%);border-right:1px solid #512432;box-shadow:8px 0 32px rgba(0,0,0,.24)}.faction-shell-phantom .brand-mark{border-radius:4px;background:rgba(255,75,105,.12);border-color:#8b3449}.faction-shell-phantom .brand strong{letter-spacing:2.5px}.faction-shell-phantom .nav-caption{color:#b66a7b}.faction-shell-phantom .nav-link{border-radius:3px;text-transform:uppercase;letter-spacing:.55px;font-size:10px;min-height:41px}.faction-shell-phantom .nav-link.active{background:linear-gradient(90deg,rgba(255,80,112,.17),rgba(255,80,112,.035));border-color:rgba(255,102,125,.2);box-shadow:inset 3px 0 var(--accent)}.faction-shell-phantom .topbar{background:rgba(20,9,16,.92);border-bottom-color:#512432}.faction-shell-phantom .breadcrumb span{color:#ff91a1}.faction-shell-phantom .hero{background:radial-gradient(ellipse at 85% 50%,rgba(255,64,98,.18),transparent 43%),linear-gradient(120deg,#21101a,#100e17 72%);border-color:#512432;border-radius:5px}.faction-shell-phantom .area-card{background:linear-gradient(145deg,#21131c,#120f17);border-color:#46232f;border-radius:5px}.faction-shell-phantom .area-card:hover{border-color:#a7465d}.faction-shell-phantom .area-icon{border-radius:4px;background:rgba(255,80,112,.1);border-color:#713044}.faction-shell-phantom .learning-note{background:rgba(255,80,112,.055);border-color:#512432}.faction-shell-phantom .primary-button{background:linear-gradient(120deg,#b83250,#76243b);border-color:#d14b67;border-radius:3px}
      /* ROGUE: an open, independent workspace with a floating navigation rail and softer modular surfaces. */
      .faction-shell-rogue{background:radial-gradient(ellipse at 75% 0%,rgba(157,130,255,.12),transparent 36%),#0b0a13}.faction-shell-rogue .sidebar{inset:14px auto 14px 14px;width:224px;height:calc(100vh - 28px);border:1px solid #393052;border-radius:18px;background:linear-gradient(165deg,#19152a,#100e1b 75%);padding:24px 14px 16px;box-shadow:0 18px 55px rgba(0,0,0,.3)}.faction-shell-rogue .main-column{margin-left:252px}.faction-shell-rogue .brand-mark{border-radius:14px;background:rgba(183,165,255,.12);border-color:#6655a5}.faction-shell-rogue .brand strong{letter-spacing:2px}.faction-shell-rogue .nav-caption{color:#a99bd9}.faction-shell-rogue .nav-link{border-radius:11px;min-height:44px}.faction-shell-rogue .nav-link.active{background:rgba(183,165,255,.13);border-color:rgba(183,165,255,.22);box-shadow:inset 0 0 0 1px rgba(183,165,255,.05)}.faction-shell-rogue .topbar{background:rgba(11,10,19,.7);border-bottom-color:rgba(91,76,133,.35)}.faction-shell-rogue .hero{background:radial-gradient(ellipse at 85% 40%,rgba(183,165,255,.18),transparent 45%),linear-gradient(135deg,#211c35,#141221 75%);border-color:#393052;border-radius:22px}.faction-shell-rogue .area-card{background:linear-gradient(145deg,rgba(34,29,54,.96),rgba(19,17,32,.96));border-color:#393052;border-radius:16px}.faction-shell-rogue .area-card:hover{border-color:#8070c2}.faction-shell-rogue .area-icon{border-radius:13px;background:rgba(183,165,255,.1);border-color:#514477}.faction-shell-rogue .learning-note{background:rgba(183,165,255,.06);border-color:#393052;border-radius:15px}.faction-shell-rogue .primary-button{background:linear-gradient(120deg,#7761c2,#574493);border-color:#8e7bd2;border-radius:11px}
      @media(max-width:760px){.faction-shell-rogue .sidebar{inset:0 auto 0 0;width:252px;height:100vh;border-radius:0}.faction-shell-rogue .main-column{margin-left:0}}
      .app-shell .cb-skip{position:fixed;top:8px;left:8px;z-index:9999;transform:translateY(-200%);background:#fff;color:#081728;padding:12px 18px;border-radius:5px}
      .app-shell .cb-skip:focus{transform:none}
      .app-shell .sidebar{overflow-y:auto;overscroll-behavior:contain}
      .app-shell .cb-drawer:not([open]){display:none!important}
      .app-shell dialog.cb-drawer[open]{display:flex;margin:0;inset:0 auto 0 0;height:100dvh;max-height:100dvh;max-width:92vw;color:inherit;transform:none;animation:none;transition:none;border:0}
      .app-shell .cb-drawer::backdrop{background:rgba(2,6,14,.76)}
      .app-shell .cb-dismiss{color:inherit;background:transparent;padding:10px;border:1px solid currentColor;border-radius:6px;margin-bottom:16px;cursor:pointer}
      .app-shell .mobile-menu{min-height:44px;min-width:44px;align-items:center;justify-content:center}
      .app-shell :is(summary,input,select,textarea):focus-visible{outline:3px solid var(--accent-bright);outline-offset:3px}
      .app-shell #cb-content,.app-shell #cb-content :focus{scroll-margin-top:80px}
      @media(max-width:760px){.app-shell .cb-desktop-nav{display:none!important}}
      @media(prefers-reduced-motion:reduce){.app-shell .cb-skip{transition:none!important}}
      `}</style>
      <a className="cb-skip" href="#cb-content" onClick={event=>{
        event.preventDefault();
        main.current?.focus();
        main.current?.scrollIntoView({block:"start"});
      }}>Skip to main content</a>
      <aside className="sidebar cb-desktop-nav">{navigation}</aside>
      <dialog ref={drawer} id="cb-drawer" className="sidebar cb-drawer" aria-label="Site navigation"
        onClose={()=>setOpen(false)} onClick={event=>{
          if(event.target!==event.currentTarget)return;
          const rect=event.currentTarget.getBoundingClientRect();
          if(event.clientX>rect.right || event.clientX<rect.left)closeMenu();
        }}>
        <button type="button" className="cb-dismiss" onClick={closeMenu}>Close navigation</button>
        {navigation}
      </dialog>
      <div className="main-column">
        <header className="topbar">
          <button ref={trigger} type="button" className="mobile-menu" onClick={showMenu} aria-label="Open navigation" aria-haspopup="dialog" aria-controls="cb-drawer" aria-expanded={open}><Menu size={20} /></button>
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
        <main ref={main} id="cb-content" tabIndex={-1} aria-label="Main content" className="page-content"><div className="cb-route-scene" key={location.pathname} data-route={location.pathname}><Outlet /></div></main>
        <footer className="site-footer">CYBERBREACH <span>·</span> LEARN WITH PURPOSE. PRACTICE WITH PERMISSION.</footer>
      </div>
    </div>
  );
}
