import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Award, BookOpen, BrainCircuit, Compass, Crosshair, Flag, FlaskConical, Radio, ScanEye, Shield, ShieldCheck, Swords, Target, Trophy, Users, Workflow } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { supabase } from "../../lib/supabase";

type Faction = "sentinel" | "phantom" | "rogue";
type FactionRow = { faction: Faction; members: number; score: number; multiplier: number };
type FactionStatus = { season: { number: number; title: string; starts_at: string; enrollment_closes_at: string; ends_at: string } | null; membership: { faction: Faction; joined_at: string } | null; factions: FactionRow[] };
type FactionRank = { position: number; faction: "sentinel" | "phantom"; members: number; base_score: number; bonus_score: number; total_score: number };
type LearnerRank = { position: number; username: string; display_name: string; faction: Faction; base_points: number; bonus_points: number; seasonal_points: number };
type Operation = { code: string; title: string; description: string; to: string; label: string; icon: typeof ShieldCheck };
type FactionConfig = { name: string; motto: string; color: string; accent: string; guardian: string; role: string; intro: string; operations: Operation[] };

const configs: Record<Faction, FactionConfig> = {
 sentinel: {
  name: "SENTINEL", motto: "HOLD THE LINE. PROTECT THE SIGNAL.", color: "#55A8FF", accent: "#173858", guardian: "AEGIS", role: "DEFENCE & INTELLIGENCE COMMAND",
  intro: "Your command centre for defensive security. Investigate signals, understand incidents, strengthen systems and help your division stay one step ahead.",
  operations: [
   { code: "S-01 / INCIDENT RESPONSE", title: "Incident response", description: "Triage a simulated incident, build a timeline and decide what should happen next.", to: "/labs/incident-response", label: "OPEN RESPONSE CENTRE", icon: ShieldCheck },
   { code: "S-02 / THREAT HUNTING", title: "Threat hunting", description: "Follow indicators, test hypotheses and investigate suspicious activity in controlled datasets.", to: "/labs/threat-hunting", label: "START HUNTING", icon: ScanEye },
   { code: "S-03 / DIGITAL FORENSICS", title: "Digital forensics", description: "Examine fictional evidence and practise a defensible investigation workflow.", to: "/labs/digital-forensics", label: "EXAMINE EVIDENCE", icon: SearchIcon },
   { code: "S-04 / RESILIENCE", title: "Security foundations", description: "Build the network, operating-system and identity knowledge behind strong defence.", to: "/academy", label: "OPEN ACADEMY", icon: BookOpen },
  ],
 },
 phantom: {
  name: "PHANTOM", motto: "QUESTION THE SYSTEM. PROVE IT SAFELY.", color: "#FF667D", accent: "#451D2C", guardian: "VEX", role: "AUTHORISED TESTING & RESEARCH COMMAND",
  intro: "Your operations centre for ethical offensive security. Form a hypothesis, test it only in authorised environments, preserve evidence and explain the impact.",
  operations: [
   { code: "P-01 / PURPLE TEAM", title: "Adversary simulation", description: "Explore fictional attack paths alongside defensive detection and response.", to: "/labs/purple-team", label: "ENTER SIMULATION", icon: Crosshair },
   { code: "P-02 / CTF ARENA", title: "Challenge operations", description: "Solve published challenges, learn from hints and submit verified flags.", to: "/ctf", label: "SELECT CHALLENGE", icon: Flag },
   { code: "P-03 / CONTROLLED LABS", title: "Practice workbench", description: "Use guided browser-based labs and isolated training scenarios.", to: "/labs/workbench", label: "OPEN WORKBENCH", icon: FlaskConical },
   { code: "P-04 / LIVE MATCHES", title: "Battle preparation", description: "Review the battle rules, prepare your strategy and challenge another learner.", to: "/battles", label: "ENTER BATTLE ARENA", icon: Swords },
  ],
 },
 rogue: {
  name: "ROGUE", motto: "NO FIXED ROUTE. YOUR CURIOSITY LEADS.", color: "#B7A5FF", accent: "#282044", guardian: "NULL", role: "INDEPENDENT LEARNING WORKSPACE",
  intro: "A workspace for independent learners. Follow your curiosity, build a personal learning rhythm and explore different areas without joining the Sentinel–Phantom contest.",
  operations: [
   { code: "R-01 / FIND YOUR PATH", title: "Learning path finder", description: "Choose a starting point and discover a structured route through the Academy.", to: "/academy/starting-point", label: "FIND MY PATH", icon: Compass },
   { code: "R-02 / OPEN PRACTICE", title: "Lab workbench", description: "Browse practical exercises and build confidence through guided experimentation.", to: "/labs/workbench", label: "EXPLORE LABS", icon: FlaskConical },
   { code: "R-03 / FRONTIER", title: "AI security research", description: "Explore prompt injection, agent security and emerging security research.", to: "/research", label: "EXPLORE RESEARCH", icon: BrainCircuit },
   { code: "R-04 / YOUR PROGRESS", title: "Personal progression", description: "Review your XP, learning milestones and achievements in one place.", to: "/progression", label: "VIEW MY PROGRESS", icon: Trophy },
  ],
 },
};

function SearchIcon({ size = 20 }: { size?: number }) { return <ScanEye size={size} />; }

function formatNumber(value: number | string | null | undefined) {
 return Number(value ?? 0).toLocaleString();
}

export default function FactionHQPage() {
 const { user } = useAuth();
 const { progress } = usePlayerProgress(user?.id);
 const [status, setStatus] = useState<FactionStatus | null>(null);
 const [warRanks, setWarRanks] = useState<FactionRank[]>([]);
 const [learnerRanks, setLearnerRanks] = useState<LearnerRank[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 const load = useCallback(async () => {
  if (!supabase) { setError("Connect Supabase to load your faction headquarters."); setLoading(false); return; }
  setLoading(true); setError("");
  const [statusResult, warResult, learnerResult] = await Promise.all([
   user ? supabase.rpc("get_faction_status") : Promise.resolve({ data: null, error: null }),
   supabase.rpc("get_faction_leaderboard", { p_limit: 2 }),
   supabase.rpc("get_faction_personal_leaderboard", { p_limit: 5 }),
  ]);
  if (statusResult.error) setError(statusResult.error.message);
  else setStatus(statusResult.data as FactionStatus | null);
  if (warResult.error) setError((current) => current || warResult.error.message);
  else setWarRanks((warResult.data ?? []) as FactionRank[]);
  if (!learnerResult.error) setLearnerRanks((learnerResult.data ?? []) as LearnerRank[]);
  setLoading(false);
 }, [user?.id]);

 useEffect(() => { void load(); }, [load]);

 const faction = status?.membership?.faction ?? null;
 const config = faction ? configs[faction] : null;
 const counts = useMemo(() => {
  const sentinel = status?.factions?.find((row) => row.faction === "sentinel");
  const phantom = status?.factions?.find((row) => row.faction === "phantom");
  const totalMembers = (sentinel?.members ?? 0) + (phantom?.members ?? 0);
  const totalScore = (sentinel?.score ?? 0) + (phantom?.score ?? 0);
  return { sentinel, phantom, totalMembers, totalScore, sentinelShare: totalScore ? Math.round((sentinel?.score ?? 0) / totalScore * 100) : 50 };
 }, [status]);

 if (loading) return <section className="section-page"><div className="eyebrow">CYBERBREACH / FACTION HQ</div><h1>Synchronizing command centre…</h1><p className="section-description">ECHO is checking your identity and loading the current season.</p></section>;

 if (!user) return <section className="section-page hq-page"><div className="eyebrow">CYBERBREACH / FACTION HQ</div><h1>Choose your place in the network.</h1><p className="section-description">Sign in to enter your faction headquarters, review seasonal standings and coordinate with your team.</p><div className="hq-empty"><Shield size={30}/><h2>Your command centre is waiting.</h2><p>Create a free account or sign in, then choose Sentinel, Phantom or Rogue.</p><Link className="hq-action" to="/account">SIGN IN / CREATE ACCOUNT <ArrowUpRight size={15}/></Link></div></section>;

 if (!faction || !config) return <section className="section-page hq-page"><div className="eyebrow">CYBERBREACH / ECHO NETWORK</div><h1>Your path begins with a choice.</h1><p className="section-description">ECHO has not found an active faction identity for this season. Choose a path to unlock your dedicated headquarters.</p><div className="hq-empty"><Compass size={30}/><h2>Three paths. One network.</h2><p>Sentinel protects. Phantom tests with permission. Rogue explores independently. Your choice shapes your command centre, not your access to learning.</p><Link className="hq-action" to="/factions">CHOOSE YOUR PATH <ArrowUpRight size={15}/></Link></div></section>;

 const isWarFaction = faction !== "rogue";
 const ownFactionRow = status?.factions?.find((row) => row.faction === faction);
 const ownWarRank = warRanks.find((row) => row.faction === faction);
 const personalLeaders = learnerRanks.filter((row) => row.faction === faction);
 const otherName = faction === "sentinel" ? "PHANTOM" : "SENTINEL";

 return <section className={"section-page hq-page hq-"+faction} style={{ "--hq-accent": config.color, "--hq-accent-dark": config.accent } as React.CSSProperties}>
  <style>{hqStyles}</style>
  <div className="hq-topline"><div className="eyebrow"><span className="hq-live-dot"/> {config.role} / ECHO LINK ESTABLISHED</div><Link to="/factions" className="hq-switch">FACTION INTELLIGENCE <ArrowUpRight size={13}/></Link></div>
  <header className="hq-hero">
   <div className="hq-hero-copy"><div className="hq-kicker">SEASON {status?.season?.number ?? "—"} / {config.guardian} GUIDANCE</div><h1>{config.name}<br/><em>HEADQUARTERS.</em></h1><p className="hq-motto">{config.motto}</p><p className="hq-intro">{config.intro}</p><div className="hq-hero-actions"><Link to="/battles" className="hq-action">BATTLE ARENA <Swords size={15}/></Link><Link to="/community" className="hq-quiet-action">TEAM WORKSPACE <Users size={15}/></Link></div></div>
   <div className="hq-emblem" aria-hidden="true"><div className="hq-emblem-orbit orbit-one"/><div className="hq-emblem-orbit orbit-two"/><div className="hq-emblem-core">{faction === "sentinel" ? <ShieldCheck size={54}/> : faction === "phantom" ? <Crosshair size={54}/> : <Compass size={54}/>}</div><span>{config.guardian} / ACTIVE</span></div>
   <div className="hq-hero-footer"><span>CYBERBREACH INTELLIGENCE / ECHO</span><span>{config.name} PROTOCOL</span></div>
  </header>

  {error && <div className="hq-error" role="status">{error} <button type="button" onClick={() => void load()}>RETRY</button></div>}

  {isWarFaction ? <section className="hq-war-panel">
   <div className="hq-section-heading"><div><span className="hq-kicker">WORLDWIDE SEASONAL CONTEST</span><h2>Blue vs Red / live standings</h2></div><span className="hq-season-label">{status?.season?.title ?? "SEASON NOT AVAILABLE"}</span></div>
   <div className="hq-war-cards">
    <article className="hq-war-card sentinel-war"><span>SENTINEL / BLUE</span><strong>{formatNumber(counts.sentinel?.score)}</strong><small>{formatNumber(counts.sentinel?.members)} OPERATIVES · {warRanks.find((row) => row.faction === "sentinel")?.position ? "#"+warRanks.find((row) => row.faction === "sentinel")?.position : "UNRANKED"}</small></article>
    <article className="hq-war-card phantom-war"><span>PHANTOM / RED</span><strong>{formatNumber(counts.phantom?.score)}</strong><small>{formatNumber(counts.phantom?.members)} OPERATIVES · {warRanks.find((row) => row.faction === "phantom")?.position ? "#"+warRanks.find((row) => row.faction === "phantom")?.position : "UNRANKED"}</small></article>
   </div>
   <div className="hq-war-track" role="img" aria-label={"Sentinel has "+counts.sentinelShare+" percent of combined faction contribution points"}><span style={{ width: counts.sentinelShare+"%" }}/></div>
   <div className="hq-war-foot"><span>{counts.sentinelShare}% SENTINEL</span><span>{100-counts.sentinelShare}% PHANTOM</span></div>
   <p className="hq-war-note">The smaller faction receives up to 1.25× seasonal contribution credit. This bonus affects seasonal faction standings only; permanent Academy XP is unchanged.</p>
   <div className="hq-personal-board"><div><span className="hq-kicker">YOUR DIVISION / TOP CONTRIBUTORS</span><h3>{config.name} seasonal leaderboard</h3></div>{personalLeaders.length ? personalLeaders.map((row) => <div className="hq-rank-row" key={row.username}><b>#{row.position}</b><span>{row.display_name}<small>@{row.username}</small></span><strong>{formatNumber(row.seasonal_points)} PTS</strong></div>) : <p className="hq-muted">No public seasonal contributors yet. Personal seasonal rankings respect each learner's profile visibility settings.</p>}</div>
  </section> : <section className="hq-independent-panel"><div className="hq-independent-icon"><Trophy size={24}/></div><div><span className="hq-kicker">INDEPENDENT PROGRESSION / NOT IN THE FACTION WAR</span><h2>Your progress belongs to you.</h2><p>Rogue is outside the Blue-versus-Red seasonal contest. You can still join a learning team, enter duels and team battles, and appear on public leaderboards when you opt in.</p></div><div className="hq-independent-stats"><strong>{formatNumber(progress.totalXp)}</strong><span>TOTAL XP</span><strong>{progress.level}</strong><span>LEVEL</span></div></section>}

  <div className="hq-section-heading hq-operations-heading"><div><span className="hq-kicker">YOUR NEXT OBJECTIVES / {config.guardian}</span><h2>{faction === "rogue" ? "Explore at your own pace" : faction === "sentinel" ? "Defensive operations board" : "Offensive operations board"}</h2></div><span className="hq-season-label">04 AVAILABLE ROUTES</span></div>
  <div className="hq-operation-grid">{config.operations.map((operation) => { const Icon = operation.icon; return <Link className="hq-operation-card" to={operation.to} key={operation.code}><div className="hq-operation-meta"><span>{operation.code}</span><Icon size={20}/></div><h3>{operation.title}</h3><p>{operation.description}</p><span className="hq-operation-link">{operation.label} <ArrowUpRight size={14}/></span></Link>; })}</div>

  <div className="hq-coordination">
   <div className="hq-coordination-icon"><Users size={22}/></div><div><span className="hq-kicker">COORDINATION / SMALL TEAMS</span><h2>Plan your next operation together.</h2><p>Find your team, manage invitations and prepare for 1v1 duels or 2–4 member team wars. Team chat is not enabled yet; the existing team workspace currently handles membership and invitations.</p></div><div className="hq-coordination-actions"><Link to="/community">OPEN TEAM WORKSPACE <ArrowUpRight size={14}/></Link><Link to="/battles">PREPARE A BATTLE <ArrowUpRight size={14}/></Link></div>
  </div>
  <footer className="hq-footer"><Radio size={14}/> {config.guardian} IS STANDING BY · PRACTISE ONLY IN AUTHORISED TRAINING ENVIRONMENTS.</footer>
 </section>;
}

const hqStyles = `
.hq-page{--hq-accent:#55a8ff;--hq-accent-dark:#173858;display:grid;gap:22px}.hq-topline{display:flex;justify-content:space-between;align-items:center;gap:12px}.hq-topline .eyebrow{display:flex;align-items:center;gap:8px}.hq-live-dot{width:7px;height:7px;border-radius:50%;background:var(--hq-accent);box-shadow:0 0 12px var(--hq-accent)}.hq-switch{display:flex;align-items:center;gap:6px;color:var(--hq-accent);font:9px var(--font-mono);letter-spacing:1px}.hq-hero{position:relative;min-height:330px;display:grid;grid-template-columns:1.3fr .7fr;align-items:center;gap:18px;padding:30px 34px 58px;overflow:hidden;background:radial-gradient(ellipse at 78% 40%,color-mix(in srgb,var(--hq-accent) 20%,transparent),transparent 43%),linear-gradient(125deg,color-mix(in srgb,var(--hq-accent-dark) 75%,#0d111a),#0d0f17 78%);border:1px solid color-mix(in srgb,var(--hq-accent) 35%,#242936);border-radius:13px}.hq-hero-copy{position:relative;z-index:1}.hq-kicker{font:9px var(--font-mono);letter-spacing:1.3px;color:var(--hq-accent)}.hq-hero h1{font-size:clamp(38px,5vw,62px);line-height:.98;letter-spacing:-2px;margin:17px 0}.hq-hero h1 em{font-style:normal;color:var(--hq-accent)}.hq-motto{font:10px var(--font-mono);letter-spacing:1.2px;color:var(--hq-accent)}.hq-intro{max-width:570px;color:#c5ceda;font-size:12px;line-height:1.85}.hq-hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:21px}.hq-action,.hq-quiet-action{display:inline-flex;align-items:center;gap:8px;padding:11px 14px;background:var(--hq-accent);color:#07111e;font:9px var(--font-mono);font-weight:800;letter-spacing:1px;border-radius:6px}.hq-quiet-action{background:transparent;color:var(--hq-accent);border:1px solid color-mix(in srgb,var(--hq-accent) 55%,transparent)}.hq-emblem{position:relative;display:grid;place-items:center;width:min(235px,100%);aspect-ratio:1;margin:auto;border:1px solid color-mix(in srgb,var(--hq-accent) 28%,transparent);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--hq-accent) 12%,transparent),transparent 67%)}.hq-emblem-orbit{position:absolute;inset:12%;border:1px dashed color-mix(in srgb,var(--hq-accent) 45%,transparent);border-radius:50%;transform:rotate(25deg)}.hq-emblem-orbit.orbit-two{inset:25%;border-style:solid;transform:rotate(-35deg)}.hq-emblem-core{width:92px;height:92px;display:grid;place-items:center;color:var(--hq-accent);border:1px solid var(--hq-accent);border-radius:25px;background:color-mix(in srgb,var(--hq-accent-dark) 80%,#10131c);box-shadow:0 0 35px color-mix(in srgb,var(--hq-accent) 22%,transparent)}.hq-emblem>span{position:absolute;bottom:12%;font:8px var(--font-mono);letter-spacing:1.4px;color:var(--hq-accent)}.hq-hero-footer{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;padding:13px 20px;border-top:1px solid color-mix(in srgb,var(--hq-accent) 25%,transparent);color:color-mix(in srgb,var(--hq-accent) 70%,#aab5c5);font:8px var(--font-mono);letter-spacing:1px}
.hq-section-heading{display:flex;justify-content:space-between;align-items:end;gap:14px}.hq-section-heading h2{font-size:21px;margin:7px 0 0}.hq-season-label{color:var(--text-2);font:8px var(--font-mono);letter-spacing:1px;text-align:right}.hq-war-panel,.hq-independent-panel{padding:19px;border:1px solid var(--border);border-radius:13px;background:var(--surface-1)}.hq-war-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:17px}.hq-war-card{display:grid;gap:7px;padding:15px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border)}.hq-war-card>span{font:9px var(--font-mono);letter-spacing:1px}.hq-war-card strong{font-size:27px;font-variant-numeric:tabular-nums}.hq-war-card small{font:8px var(--font-mono);color:var(--text-2)}.sentinel-war>span,.sentinel-war strong{color:#55a8ff}.phantom-war>span,.phantom-war strong{color:#ff667d}.hq-war-track{height:9px;display:flex;overflow:hidden;margin-top:17px;border-radius:20px;background:#ff667d}.hq-war-track span{background:#55a8ff;transition:width .4s}.hq-war-foot{display:flex;justify-content:space-between;margin-top:7px;color:var(--text-2);font:8px var(--font-mono)}.hq-war-note,.hq-muted{font-size:10px;color:var(--text-2);line-height:1.7}.hq-personal-board{margin-top:18px;padding-top:16px;border-top:1px solid var(--border)}.hq-personal-board h3{font-size:14px;margin:6px 0 12px}.hq-rank-row{display:grid;grid-template-columns:36px 1fr auto;gap:9px;align-items:center;padding:9px 2px;border-bottom:1px solid var(--border);font-size:11px}.hq-rank-row>b{color:var(--hq-accent)}.hq-rank-row span small{display:block;color:var(--text-2);font-size:9px}.hq-rank-row strong{font:9px var(--font-mono);color:var(--hq-accent)}.hq-independent-panel{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}.hq-independent-icon{width:48px;height:48px;display:grid;place-items:center;border:1px solid var(--hq-accent);border-radius:13px;color:var(--hq-accent);background:color-mix(in srgb,var(--hq-accent) 10%,transparent)}.hq-independent-panel h2{font-size:16px;margin:6px 0}.hq-independent-panel p{max-width:660px;margin:0;color:var(--text-2);font-size:10px;line-height:1.7}.hq-independent-stats{display:grid;grid-template-columns:auto auto;align-items:baseline;gap:4px 8px}.hq-independent-stats strong{font-size:20px;color:var(--hq-accent)}.hq-independent-stats span{font:8px var(--font-mono);color:var(--text-2)}
.hq-operations-heading{margin-top:2px}.hq-operation-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hq-operation-card{min-height:190px;display:flex;flex-direction:column;padding:17px;border:1px solid color-mix(in srgb,var(--hq-accent) 23%,var(--border));border-radius:11px;background:linear-gradient(145deg,color-mix(in srgb,var(--hq-accent-dark) 30%,var(--surface-1)),var(--surface-1));transition:transform .18s,border-color .18s}.hq-operation-card:hover{transform:translateY(-3px);border-color:var(--hq-accent)}.hq-operation-meta{display:flex;justify-content:space-between;color:var(--hq-accent);font:8px var(--font-mono);letter-spacing:1px}.hq-operation-card h3{font-size:15px;margin:20px 0 7px}.hq-operation-card p{font-size:10px;line-height:1.7;color:var(--text-2);margin:0 0 15px}.hq-operation-link{display:flex;align-items:center;gap:6px;margin-top:auto;color:var(--hq-accent);font:8px var(--font-mono);letter-spacing:1px}
.hq-coordination{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;padding:17px;border:1px solid var(--border);border-radius:12px;background:var(--surface-1)}.hq-coordination-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:12px;color:var(--hq-accent);background:color-mix(in srgb,var(--hq-accent) 12%,transparent)}.hq-coordination h2{font-size:14px;margin:5px 0}.hq-coordination p{margin:0;color:var(--text-2);font-size:10px;line-height:1.7}.hq-coordination-actions{display:grid;gap:10px}.hq-coordination-actions a{display:flex;align-items:center;gap:6px;color:var(--hq-accent);white-space:nowrap;font:8px var(--font-mono);letter-spacing:.5px}.hq-footer{display:flex;align-items:center;gap:8px;color:var(--text-2);font:8px var(--font-mono);letter-spacing:.7px}.hq-footer svg{color:var(--hq-accent)}.hq-empty{max-width:650px;margin-top:28px;padding:24px;border:1px solid var(--border);border-radius:14px;background:var(--surface-1)}.hq-empty>svg{color:var(--hq-accent);width:34px;height:34px}.hq-empty h2{font-size:19px}.hq-empty p{max-width:520px;color:var(--text-2);font-size:12px;line-height:1.7}.hq-error{padding:12px;border:1px solid var(--danger);border-radius:8px;color:var(--danger);font-size:11px}.hq-error button{margin-left:12px;color:var(--hq-accent);font:9px var(--font-mono)}
.hq-sentinel{--hq-accent:#55a8ff;--hq-accent-dark:#173858}.hq-phantom{--hq-accent:#ff667d;--hq-accent-dark:#451d2c}.hq-rogue{--hq-accent:#b7a5ff;--hq-accent-dark:#282044}.hq-phantom .hq-hero{border-radius:4px}.hq-phantom .hq-operation-card{border-radius:4px}.hq-rogue .hq-hero{border-radius:22px}.hq-rogue .hq-operation-card,.hq-rogue .hq-coordination{border-radius:17px}
@media(max-width:760px){.hq-hero{grid-template-columns:1fr;padding:25px 21px 55px}.hq-emblem{width:165px}.hq-operation-grid{grid-template-columns:1fr}.hq-independent-panel{grid-template-columns:auto 1fr}.hq-independent-stats{grid-column:2;display:flex;gap:8px;align-items:baseline}.hq-coordination{grid-template-columns:auto 1fr}.hq-coordination-actions{grid-column:2;display:flex;flex-wrap:wrap}.hq-war-cards{grid-template-columns:1fr}.hq-section-heading{align-items:flex-start;flex-direction:column}.hq-season-label{text-align:left}.hq-topline{align-items:flex-start;flex-direction:column}}
`;
