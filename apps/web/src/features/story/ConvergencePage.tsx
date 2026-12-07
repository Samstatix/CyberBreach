import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle2, Compass, GitMerge, ShieldCheck, Signal, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { loadCampaignProgress } from "../campaigns/campaignProgress";
import { supabase } from "../../lib/supabase";
import { getEvidenceArchive } from "./evidenceArchive";
import { loadStoryReflections, type StoryReflectionRecord } from "./storyDecisionService";
import { getConvergenceState } from "./storyConvergence";
import type { CyberBreachFactionId } from "./cyberBreachLore";
import StoryReflectionPanel from "./StoryReflectionPanel";

export default function ConvergencePage() {
  const { user } = useAuth();
  const [preferredPath, setPreferredPath] = useState<CyberBreachFactionId | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [reflections, setReflections] = useState<StoryReflectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [progress, story] = await Promise.all([
        loadCampaignProgress(user?.id),
        loadStoryReflections(user?.id),
      ]);
      let path: CyberBreachFactionId | null = null;
      if (user && supabase) {
        try {
          const { data, error } = await supabase.rpc("get_my_onboarding_state");
          if (error) throw error;
          const raw = (data as { preferred_path?: unknown } | null)?.preferred_path;
          if (raw === "sentinel" || raw === "phantom" || raw === "rogue") path = raw;
        } catch {
          if (active) setWarning("Your saved personal path could not be loaded.");
        }
      }
      if (!active) return;
      setPreferredPath(path);
      setCompletedIds(progress.completedStepIds);
      setReflections(story.records);
      setWarning((current) => current || progress.warning || story.warning);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [user?.id]);

  const state = useMemo(() => getConvergenceState(preferredPath, completedIds, reflections), [preferredPath, completedIds, reflections]);
  const archive = useMemo(() => getEvidenceArchive(completedIds), [completedIds]);
  const routeCoverage = ["SENTINEL", "PHANTOM", "ROGUE"].map((path) => ({
    path,
    chapters: archive.collected.filter((chapter) => chapter.path === path).length,
    total: archive.chapters.filter((chapter) => chapter.path === path).length,
  }));

  function handleSaved(record: StoryReflectionRecord) {
    setReflections((current) => [...current.filter((item) => item.decisionId !== record.decisionId), record]);
  }

  return (
    <section className="section-page convergence-page">
      <div className="eyebrow convergence-eyebrow"><GitMerge size={14}/> THE BREACH ARCHIVE / CONVERGENCE</div>
      <h1>Three perspectives. One unresolved history.</h1>
      <p className="section-description">The convergence begins after you complete the campaign recommended by your saved Guardian path. It does not close the other routes. Each stage asks how the investigation should proceed; there are no correct answers and no faction is declared guilty.</p>

      {warning && <p className="chronicle-sync-warning" role="status">{warning}</p>}
      {loading ? <div className="convergence-gate"><Signal size={22}/><p>CYRO is checking your campaign record…</p></div> : !preferredPath ? (
        <div className="convergence-gate"><Compass size={28}/><h2>Choose your first Guardian path</h2><p>Your personal path recommends the first campaign. It is separate from seasonal membership and never restricts what you can learn.</p><Link to="/factions">EXPLORE THE THREE PATHS <ArrowUpRight size={14}/></Link></div>
      ) : !state.routeCompleted ? (
        <div className="convergence-gate" data-path={preferredPath}>
          <ShieldCheck size={26}/><span>YOUR FIRST ROUTE / {state.campaign?.path}</span><h2>{state.campaign?.title}</h2>
          <p>Complete all three chapters of your chosen route before the shared investigation opens. Other campaigns remain available at any time.</p>
          <div className="convergence-gate-progress"><span style={{width:((state.campaign?.chapters.filter((chapter)=>completedIds.includes(chapter.id)).length ?? 0)/3*100)+"%"}}/></div>
          <strong>{state.campaign?.chapters.filter((chapter)=>completedIds.includes(chapter.id)).length ?? 0}/3 CHAPTERS COMPLETE</strong>
          <Link to={"/campaigns?campaign="+state.campaign?.id}>CONTINUE YOUR FIRST ROUTE <ArrowUpRight size={14}/></Link>
        </div>
      ) : (
        <>
          <section className="convergence-status">
            <div><span>YOUR FIRST ROUTE</span><strong>{state.campaign?.title}</strong><small>COMPLETE · {state.completedDecisionCount}/{state.totalDecisions} CONVERGENCE REFLECTIONS</small></div>
            <div className="convergence-status-icon"><Users size={24}/></div>
          </section>

          <section className="convergence-perspectives">
            <div className="chronicle-section-heading"><div><span className="eyebrow">THE THREE ACCOUNTS</span><h2>What each route contributes</h2></div><Link to="/campaigns">EXPLORE ALL CAMPAIGNS <ArrowUpRight size={13}/></Link></div>
            <div className="convergence-perspective-grid">
              {routeCoverage.map((item) => <article key={item.path} data-path={item.path.toLowerCase()}><span>{item.path}</span><strong>{item.chapters}/{item.total}</strong><small>CHAPTERS COLLECTED</small></article>)}
            </div>
            <p>Uncompleted routes remain open for further study. A missing route is not treated as evidence for or against its Guardian.</p>
          </section>

          <section className="convergence-stages">
            <div className="chronicle-section-heading"><div><span className="eyebrow">THE JOINT INVESTIGATION</span><h2>Three decisions, no easy verdict</h2></div><span className="chronicle-section-note">STAGE {Math.min(state.completedDecisionCount+1,3)} / 3</span></div>
            {state.decisions.map((decision,index) => (
              <StoryReflectionPanel
                key={decision.id}
                campaignId="convergence"
                decisionId={decision.id}
                userId={user?.id}
                preferredPath={preferredPath}
                locked={!state.unlockedDecisionIds.includes(decision.id)}
                lockedMessage={index===1 ? "Record your approach to the shared timeline before reviewing the Sentinel archive." : "Record the archive-review conditions before deciding how to approach Cloudfall."}
                onSaved={handleSaved}
              />
            ))}
          </section>

          {state.complete && <section className="convergence-complete"><CheckCircle2 size={20}/><div><strong>The convergence record is complete.</strong><p>You have recorded three personal investigation choices. The cause of The Breach and Cloudfall's origin remain unresolved. The next step is the final protocol decision.</p><Link to="/finale">CONTINUE TO THE FINAL PROTOCOL <ArrowUpRight size={14}/></Link></div></section>}
        </>
      )}
    </section>
  );
}
