import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Compass, Radio, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { loadCampaignProgress } from "../campaigns/campaignProgress";
import { supabase } from "../../lib/supabase";
import { loadStoryReflections, type StoryReflectionRecord } from "./storyDecisionService";
import { getPersonalStoryBriefing } from "./storyBriefing";
import type { CyberBreachFactionId } from "./cyberBreachLore";

export default function StoryBriefingPanel() {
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

  const briefing = getPersonalStoryBriefing(preferredPath, completedIds, reflections);

  return (
    <section className="story-briefing-panel" data-path={preferredPath ?? "neutral"} aria-label="Personal story briefing">
      <div className="story-briefing-top">
        <div className="story-briefing-symbol">{briefing.guardian ? <ShieldCheck size={19}/> : <Compass size={19}/>}</div>
        <div><span>PERSONAL STORY INTELLIGENCE / SEPARATE FROM SEASONAL MEMBERSHIP</span><h2>{loading ? "Checking your personal path…" : briefing.guardian ? briefing.guardian.name + " / " + briefing.guardian.faction : "Your story path is waiting"}</h2></div>
      </div>
      {loading ? <p className="story-briefing-copy">CYRO is checking your saved story progress.</p> : !briefing.guardian ? (
        <><p className="story-briefing-copy">Choose a personal Guardian path to set your recommended first campaign. This is separate from optional seasonal competition membership, and all three routes remain available.</p><Link to="/factions">EXPLORE GUARDIAN PATHS <ArrowUpRight size={13}/></Link></>
      ) : (
        <>
          <div className="story-briefing-meta"><span>{briefing.campaign?.path} / {briefing.campaign?.title}</span><strong>{briefing.completedCount}/{briefing.totalCount} CHAPTERS</strong></div>
          <div className="story-briefing-track"><span style={{width:briefing.progressPercent+"%"}}/></div>
          {briefing.nextChapter ? (
            <div className="story-briefing-next"><BookOpen size={16}/><div><span>NEXT RECOMMENDED CHAPTER</span><strong>{briefing.nextChapter.title}</strong><small>{briefing.nextChapter.objective}</small></div></div>
          ) : (
            <div className="story-briefing-next"><Radio size={16}/><div><span>YOUR CAMPAIGN IS COMPLETE</span><strong>{briefing.reflection?.choiceTitle ?? "A reflective choice is waiting"}</strong><small>{briefing.reflection?.description ?? "Return to your campaign to record how you think the story should move forward."}</small></div></div>
          )}
          <div className="story-briefing-links">
            {briefing.nextChapter
              ? <Link to={"/campaigns?campaign="+briefing.campaign?.id+"&chapter="+briefing.nextChapter.id}>CONTINUE YOUR ROUTE <ArrowUpRight size={13}/></Link>
              : <Link to={"/campaigns?campaign="+briefing.campaign?.id}>REVISIT YOUR REFLECTION <ArrowUpRight size={13}/></Link>}
            <Link to="/chronicle">VIEW CHRONICLE <ArrowUpRight size={13}/></Link>
            <Link to="/evidence">OPEN EVIDENCE BOARD <ArrowUpRight size={13}/></Link>
          </div>
        </>
      )}
      {warning && <p className="story-briefing-warning" role="status">{warning}</p>}
    </section>
  );
}
