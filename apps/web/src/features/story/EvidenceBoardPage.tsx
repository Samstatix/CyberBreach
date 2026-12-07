import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, ClipboardList, FileSearch, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { loadCampaignProgress } from "../campaigns/campaignProgress";
import { campaignCatalog } from "../campaigns/campaignCatalog";
import { getEvidenceArchive, getEvidenceTimestamp } from "./evidenceArchive";
import { loadHypothesisAssessments, saveHypothesisAssessment, storyHypotheses, type HypothesisStatus } from "./evidenceAssessments";

type CampaignFilter = "all" | "SENTINEL" | "PHANTOM" | "ROGUE";

export default function EvidenceBoardPage() {
  const { user } = useAuth();
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");
  const [filter, setFilter] = useState<CampaignFilter>("all");
  const [assessments, setAssessments] = useState<Record<string, HypothesisStatus>>({});

  useEffect(() => {
    let active = true;
    void loadCampaignProgress(user?.id).then((snapshot) => {
      if (!active) return;
      setCompletedIds(snapshot.completedStepIds);
      setWarning(snapshot.warning);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    setAssessments(loadHypothesisAssessments(user?.id));
  }, [user?.id]);

  const archive = useMemo(() => getEvidenceArchive(completedIds), [completedIds]);
  const visibleChapters = filter === "all" ? archive.chapters : archive.chapters.filter((chapter) => chapter.path === filter);
  const visibleCollected = visibleChapters.filter((chapter) => chapter.completed);
  const visibleLocked = visibleChapters.filter((chapter) => !chapter.completed);

  function updateAssessment(id: string, status: HypothesisStatus) {
    setAssessments((current) => ({ ...current, [id]: status }));
    saveHypothesisAssessment(user?.id, id, status);
  }

  return (
    <section className="section-page evidence-board-page">
      <div className="eyebrow evidence-eyebrow"><FileSearch size={13}/> THE BREACH ARCHIVE / EVIDENCE BOARD</div>
      <h1>Separate what happened from what you think happened.</h1>
      <p className="section-description">This board collects synthetic evidence from campaign chapters you have completed. Each route keeps its own timeline; timestamps from different fictional organisations are not treated as one shared clock.</p>

      <section className="evidence-board-hero">
        <div><span>COLLECTED CASE MATERIAL</span><strong>{archive.collected.length}/{archive.chapters.length} CHAPTERS</strong><p>{archive.collectedEvidenceLines} of {archive.totalEvidenceLines} evidence lines available from completed chapters</p></div>
        <div className="evidence-board-hero-stat"><strong>{archive.completedCampaigns.length}/3</strong><span>CAMPAIGNS COMPLETE</span></div>
      </section>

      <div className="evidence-filter-row" role="group" aria-label="Filter evidence by Guardian route">
        {(["all", "SENTINEL", "PHANTOM", "ROGUE"] as CampaignFilter[]).map((item) => (
          <button type="button" key={item} className={filter === item ? "active" : ""} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item === "all" ? "ALL ROUTES" : item}</button>
        ))}
      </div>

      {warning && <p className="chronicle-sync-warning" role="status">{warning}</p>}
      {loading && <p className="evidence-loading">Synchronising completed campaign evidence…</p>}

      <section className="evidence-timeline" aria-label="Campaign evidence timeline">
        <div className="chronicle-section-heading"><div><span className="eyebrow">COLLECTED EVIDENCE</span><h2>Investigation records</h2></div><span className="chronicle-section-note">{visibleCollected.length} CHAPTERS AVAILABLE</span></div>
        {visibleCollected.length ? visibleCollected.map((chapter) => (
          <article className="evidence-chapter" key={chapter.id} data-path={chapter.path.toLowerCase()}>
            <div className="evidence-chapter-header"><div><span>{chapter.path} / {chapter.campaignTitle.toUpperCase()} / CHAPTER {String(chapter.chapterOrder).padStart(2,"0")}</span><h3>{chapter.chapterTitle}</h3><p>{chapter.objective}</p></div><CheckCircle2 size={18}/></div>
            <div className="evidence-chapter-body"><span>{chapter.evidenceTitle}</span><ol>{chapter.evidence.map((line,index) => <li key={chapter.id+"-"+index}>{getEvidenceTimestamp(line) && <time>{getEvidenceTimestamp(line)}</time>}<code>{line}</code></li>)}</ol></div>
            <Link to={"/campaigns?campaign="+chapter.campaignId+"&chapter="+chapter.id}>REVISIT CHAPTER <ArrowUpRight size={13}/></Link>
          </article>
        )) : <div className="evidence-empty"><BookOpen size={23}/><h3>No campaign evidence collected yet</h3><p>Complete your first story campaign chapter to add its synthetic evidence to this board. Your saved Guardian path recommends where to begin, but every route is available.</p><Link to="/campaigns">OPEN STORY CAMPAIGNS <ArrowUpRight size={14}/></Link></div>}
      </section>

      <section className="evidence-hypotheses">
        <div className="chronicle-section-heading"><div><span className="eyebrow">ANALYST WORKSPACE</span><h2>Challenge the hypotheses</h2></div><span className="chronicle-section-note">YOUR PRIVATE WORKING VIEW</span></div>
        <p>These are questions to test, not conclusions to accept. Mark your current assessment and revise it as new evidence becomes available.</p>
        <div className="evidence-hypothesis-grid">
          {storyHypotheses.map((hypothesis) => (
            <article className="evidence-hypothesis" key={hypothesis.id}>
              <h3>{hypothesis.title}</h3><p>{hypothesis.question}</p><small>EVIDENCE BOUNDARY: {hypothesis.evidenceBoundary}</small>
              <label htmlFor={"hypothesis-"+hypothesis.id}>YOUR CURRENT ASSESSMENT</label>
              <select id={"hypothesis-"+hypothesis.id} value={assessments[hypothesis.id] ?? "unresolved"} onChange={(event) => updateAssessment(hypothesis.id,event.target.value as HypothesisStatus)}>
                <option value="unresolved">Unresolved / need more evidence</option><option value="supported">Evidence supports this hypothesis</option><option value="challenged">Evidence challenges this hypothesis</option>
              </select>
            </article>
          ))}
        </div>
        <div className="evidence-private-note"><ClipboardList size={15}/><span>Your hypothesis assessments are saved in this browser only. They do not change shared story facts or other learners' records.</span></div>
      </section>

      <section className="evidence-board-boundary"><ShieldCheck size={18}/><div><strong>Evidence is not attribution.</strong><p>All material is synthetic training content. A timestamp is meaningful only within its original campaign. Do not infer that a fictional event proves a real-world incident, or that any faction caused The Breach.</p></div></section>
    </section>
  );
}
