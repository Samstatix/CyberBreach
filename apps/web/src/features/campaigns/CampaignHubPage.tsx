import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock3, Crosshair, Lightbulb, Lock, ShieldCheck, Sparkles, Target, Trophy } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { campaignCatalog, findCampaign } from "./campaignCatalog";
import { loadCampaignProgress, submitCampaignDecision } from "./campaignProgress";
import { supabase } from "../../lib/supabase";
import { StoryReflectionPanel } from "../story/StoryReflectionPanel";
import type { CyberBreachFactionId } from "../story/cyberBreachLore";

export default function CampaignHubPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const campaignId = params.get("campaign");
  const campaign = findCampaign(campaignId ?? undefined);
  const chapterId = params.get("chapter");
  const [completed, setCompleted] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [choice, setChoice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [syncWarning, setSyncWarning] = useState("");
  const [preferredPath, setPreferredPath] = useState<CyberBreachFactionId | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([
      loadCampaignProgress(user?.id),
      user && supabase ? supabase.rpc("get_my_onboarding_state") : Promise.resolve({ data: null, error: null }),
    ]).then(([snapshot, onboarding]) => {
      if (!active) return;
      setCompleted(snapshot.completedStepIds);
      setSyncWarning(snapshot.warning);
      const path = (onboarding.data as { preferred_path?: unknown } | null)?.preferred_path;
      setPreferredPath(path === "sentinel" || path === "phantom" || path === "rogue" ? path : null);
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setPreferredPath(null);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user?.id]);

  const activeChapter = useMemo(() => campaign?.chapters.find((item) => item.id === chapterId) ?? null, [campaign, chapterId]);
  const campaignCompleted = campaign ? campaign.chapters.every((chapter) => completed.includes(chapter.id)) : false;
  const completedCount = campaign ? campaign.chapters.filter((chapter) => completed.includes(chapter.id)).length : 0;
  const activeIndex = activeChapter && campaign ? campaign.chapters.findIndex((chapter) => chapter.id === activeChapter.id) : -1;
  const previousComplete = Boolean(campaign && activeIndex > 0 && completed.includes(campaign.chapters[activeIndex - 1].id));
  const unlocked = Boolean(activeChapter && (activeIndex === 0 || previousComplete || completed.includes(activeChapter.id)));
  const activeComplete = Boolean(activeChapter && completed.includes(activeChapter.id));

  useEffect(() => {
    setChoice("");
    setSubmitted(false);
    setCorrect(false);
    setFeedback("");
    setShowHint(false);
  }, [chapterId]);

  function openCampaign(id: string) { setParams({ campaign: id }); }
  function openChapter(id: string) { setParams({ campaign: campaign?.id ?? "", chapter: id }); }
  function backToCampaign() { if (campaign) setParams({ campaign: campaign.id }); }
  function nextChapter() {
    if (!campaign || activeIndex < 0 || activeIndex >= campaign.chapters.length - 1) return;
    setParams({ campaign: campaign.id, chapter: campaign.chapters[activeIndex + 1].id });
  }
  async function submit() {
    if (!user) { setFeedback("Create a free account or sign in to submit this decision and save your campaign progress."); return; }
    if (!activeChapter || !choice || busy || activeComplete) return;
    setBusy(true);
    setFeedback("");
    try {
      const result = await submitCampaignDecision(user.id, activeChapter.id, choice);
      setSubmitted(result.correct);
      setCorrect(result.correct);
      setFeedback(result.message);
      if (result.correct) {
        const snapshot = await loadCampaignProgress(user.id);
        setCompleted(snapshot.completedStepIds);
        setSyncWarning(snapshot.warning);
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The campaign service could not submit your decision.");
    } finally {
      setBusy(false);
    }
  }

  const styles = `
  .cb-campaigns{--campaign-accent:#55a8ff;color:#e6eef7}
  .cb-campaigns .campaign-hero{position:relative;overflow:hidden;padding:clamp(24px,4vw,42px);border:1px solid #29435a;background:radial-gradient(ellipse at 88% 20%,color-mix(in srgb,var(--campaign-accent) 22%,transparent),transparent 42%),linear-gradient(135deg,#101e2d,#0b111b 72%);border-radius:16px}
  .cb-campaigns .campaign-hero:after{content:"";position:absolute;right:-70px;top:-120px;width:300px;height:300px;border:1px solid color-mix(in srgb,var(--campaign-accent) 28%,transparent);border-radius:50%;box-shadow:0 0 0 30px color-mix(in srgb,var(--campaign-accent) 5%,transparent),0 0 0 70px color-mix(in srgb,var(--campaign-accent) 4%,transparent);pointer-events:none}
  .cb-campaigns .campaign-kicker{display:flex;align-items:center;gap:8px;color:var(--campaign-accent);font:10px var(--font-mono,monospace);letter-spacing:2px;text-transform:uppercase}
  .cb-campaigns .campaign-hero h1{max-width:760px;margin:18px 0 10px;font-size:clamp(34px,5vw,58px);letter-spacing:-.045em;line-height:1.05}
  .cb-campaigns .campaign-hero p{max-width:650px;color:#aabacc;line-height:1.8;font-size:13px}
  .cb-campaigns .campaign-safety{display:flex;gap:10px;align-items:flex-start;margin-top:22px;padding:13px 15px;border:1px solid #284052;background:#0b1722;border-radius:9px;color:#9db6c9;font-size:11px;line-height:1.7}
  .cb-campaigns .campaign-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:22px}
  .cb-campaigns .campaign-card{position:relative;display:flex;flex-direction:column;min-height:300px;padding:21px;border:1px solid #26394b;border-radius:13px;background:linear-gradient(155deg,#131e2b,#0d131d);transition:transform .22s,border-color .22s,box-shadow .22s}
  .cb-campaigns .campaign-card:hover{transform:translateY(-4px);border-color:var(--campaign-accent);box-shadow:0 15px 45px #0005}
  .cb-campaigns .campaign-card-top{display:flex;justify-content:space-between;align-items:center;color:var(--campaign-accent);font:9px var(--font-mono,monospace);letter-spacing:1.5px}
  .cb-campaigns .campaign-card h2{margin:27px 0 8px;font-size:23px;line-height:1.15}
  .cb-campaigns .campaign-card .campaign-subtitle{color:#9cb0c2;font-size:12px;line-height:1.7}
  .cb-campaigns .campaign-card .campaign-meta{display:flex;gap:13px;flex-wrap:wrap;margin:17px 0;color:#8298aa;font:9px var(--font-mono,monospace)}
  .cb-campaigns .campaign-card .campaign-card-bottom{margin-top:auto;padding-top:16px;border-top:1px solid #26394b}
  .cb-campaigns .campaign-progress-track{height:4px;overflow:hidden;border-radius:5px;background:#263646}
  .cb-campaigns .campaign-progress-track span{display:block;height:100%;background:var(--campaign-accent);transition:width .4s}
  .cb-campaigns .campaign-card-bottom small{display:block;margin-top:9px;color:#90a4b6;font:9px var(--font-mono,monospace)}
  .cb-campaigns .campaign-open{display:inline-flex;align-items:center;gap:8px;margin-top:16px;color:var(--campaign-accent);font-size:10px;font-weight:700;letter-spacing:1px}
  .cb-campaigns .campaign-back{display:inline-flex;align-items:center;gap:7px;margin-bottom:22px;color:#8fa6b8;font-size:11px}
  .cb-campaigns .campaign-panel{margin-top:22px;padding:clamp(18px,3vw,30px);border:1px solid #26394b;border-radius:13px;background:#0e1722}
  .cb-campaigns .campaign-chapter-list{display:grid;gap:10px;margin-top:20px}
  .cb-campaigns .campaign-chapter-row{display:flex;align-items:center;gap:14px;padding:15px;border:1px solid #26394b;border-radius:9px;background:#111d2a;color:#dce8f3;text-align:left;width:100%;transition:border-color .2s,background .2s}
  .cb-campaigns .campaign-chapter-row:not(:disabled){cursor:pointer}
  .cb-campaigns .campaign-chapter-row:not(:disabled):hover{border-color:var(--campaign-accent);background:#162536}
  .cb-campaigns .campaign-chapter-number{display:grid;place-items:center;width:34px;height:34px;flex:none;border:1px solid #40566a;border-radius:50%;color:var(--campaign-accent);font:11px var(--font-mono,monospace)}
  .cb-campaigns .campaign-chapter-row:disabled{opacity:.48;cursor:not-allowed}
  .cb-campaigns .campaign-chapter-copy{flex:1;min-width:0}
  .cb-campaigns .campaign-chapter-copy strong{display:block;font-size:13px}
  .cb-campaigns .campaign-chapter-copy small{display:block;margin-top:5px;color:#8fa4b7;font-size:10px}
  .cb-campaigns .campaign-evidence{margin:18px 0;padding:18px;border:1px solid #2b4257;border-radius:10px;background:#08111a}
  .cb-campaigns .campaign-evidence pre{white-space:pre-wrap;overflow-wrap:anywhere;color:#c4d7e7;font:11px/2 var(--font-mono,monospace)}
  .cb-campaigns .campaign-choice{display:flex;align-items:flex-start;gap:12px;width:100%;padding:14px;margin-top:9px;text-align:left;border:1px solid #2c4053;border-radius:9px;background:#111d2a;color:#dbe7f2;cursor:pointer;line-height:1.65;font-size:12px;transition:border-color .2s,background .2s}
  .cb-campaigns .campaign-choice.selected{border-color:var(--campaign-accent);background:color-mix(in srgb,var(--campaign-accent) 12%,#111d2a)}
  .cb-campaigns .campaign-choice:disabled{cursor:default}
  .cb-campaigns .campaign-choice-mark{display:grid;place-items:center;width:24px;height:24px;flex:none;border:1px solid #53697c;border-radius:50%;font:10px var(--font-mono,monospace);color:var(--campaign-accent)}
  .cb-campaigns .campaign-action{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:18px;padding:12px 18px;border:1px solid var(--campaign-accent);border-radius:7px;background:color-mix(in srgb,var(--campaign-accent) 16%,#101a25);color:#f1f7ff;font-size:10px;font-weight:700;letter-spacing:1px;cursor:pointer}
  .cb-campaigns .campaign-action:disabled{opacity:.45;cursor:not-allowed}
  .cb-campaigns .campaign-feedback{margin-top:14px;padding:12px 14px;border:1px solid #3a5266;border-radius:8px;color:#a9c2d7;background:#101f2d;font-size:11px;line-height:1.7}
  .cb-campaigns .campaign-debrief{margin-top:18px;padding:19px;border:1px solid color-mix(in srgb,var(--campaign-accent) 45%,#26394b);border-radius:10px;background:color-mix(in srgb,var(--campaign-accent) 7%,#0c1722)}
  .cb-campaigns .campaign-debrief h3{margin:0 0 8px;font-size:17px}
  .cb-campaigns .campaign-debrief p{color:#b6c8d8;font-size:12px;line-height:1.8}
  .cb-campaigns .campaign-hint{display:inline-flex;align-items:center;gap:7px;margin-top:15px;color:#a8c3d9;background:none;border:0;cursor:pointer;font-size:11px}
  .cb-campaigns .campaign-footer-nav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:22px}
  .cb-campaigns .story-reflection-panel{margin-top:20px;padding:20px;border:1px solid color-mix(in srgb,var(--campaign-accent) 38%,#26394b);border-radius:12px;background:linear-gradient(145deg,color-mix(in srgb,var(--campaign-accent) 9%,#0e1722),#0b121c)}
  .cb-campaigns .story-reflection-heading{display:flex;align-items:center;gap:12px}
  .cb-campaigns .story-reflection-icon{display:grid;place-items:center;width:42px;height:42px;border:1px solid color-mix(in srgb,var(--campaign-accent) 42%,#26394b);border-radius:11px;color:var(--campaign-accent)}
  .cb-campaigns .story-reflection-heading span,.cb-campaigns .story-reflection-rule,.cb-campaigns .story-reflection-saved small{font:9px var(--font-mono,monospace);letter-spacing:.6px;color:#90a8bc}
  .cb-campaigns .story-reflection-heading h2{margin:5px 0 0;font-size:20px}
  .cb-campaigns .story-reflection-context,.cb-campaigns .story-reflection-panel>h3{color:#d7e4ef;font-size:12px;line-height:1.8}
  .cb-campaigns .story-reflection-rule{padding:10px 12px;border-left:2px solid var(--campaign-accent);background:#09131d;line-height:1.7}
  .cb-campaigns .story-reflection-choices{display:grid;gap:8px}
  .cb-campaigns .story-reflection-choice{display:flex;gap:12px;width:100%;padding:13px;text-align:left;border:1px solid #2c4053;border-radius:9px;background:#111d2a;color:#dbe7f2;cursor:pointer}
  .cb-campaigns .story-reflection-choice.selected{border-color:var(--campaign-accent);background:color-mix(in srgb,var(--campaign-accent) 12%,#111d2a)}
  .cb-campaigns .story-reflection-choice>span{display:grid;place-items:center;flex:none;width:25px;height:25px;border:1px solid #53697c;border-radius:50%;color:var(--campaign-accent);font:10px var(--font-mono,monospace)}
  .cb-campaigns .story-reflection-choice strong{font-size:12px}
  .cb-campaigns .story-reflection-choice p,.cb-campaigns .story-reflection-saved p{margin:5px 0 0;color:#9db2c5;font-size:11px;line-height:1.7}
  .cb-campaigns .story-reflection-submit,.cb-campaigns .story-reflection-secondary{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:max-content;margin-top:10px;padding:11px 15px;border:1px solid var(--campaign-accent);border-radius:7px;background:color-mix(in srgb,var(--campaign-accent) 14%,#101a25);color:#f1f7ff;font-size:9px;font-weight:700;letter-spacing:.7px;cursor:pointer}
  .cb-campaigns .story-reflection-submit:disabled{opacity:.45;cursor:not-allowed}
  .cb-campaigns .story-reflection-saved{padding:13px;border:1px solid #30465b;border-radius:9px;background:#0a1520}
  .cb-campaigns .story-reflection-saved>div{display:flex;align-items:center;gap:7px;color:var(--campaign-accent);font:8px var(--font-mono,monospace);letter-spacing:.8px}
  .cb-campaigns .story-reflection-saved>strong{display:block;margin-top:10px;color:#eef6ff}
  .cb-campaigns .story-reflection-warning{color:#e7bb72;font-size:10px}
  .cb-campaigns .story-reflection-signin a{display:inline-flex;align-items:center;gap:7px;color:var(--campaign-accent);font:9px var(--font-mono,monospace)}
  .cb-campaigns .story-reflection-feedback{color:#9ed8b8;font-size:10px;line-height:1.6}

  @media(max-width:900px){.cb-campaigns .campaign-grid{grid-template-columns:1fr 1fr}}
  @media(max-width:600px){.cb-campaigns .campaign-grid{grid-template-columns:1fr}.cb-campaigns .campaign-card{min-height:250px}.cb-campaigns .campaign-hero h1{font-size:36px}}
  @media(prefers-reduced-motion:reduce){.cb-campaigns *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  `;

  if (!campaign) return <section className="section-page cb-campaigns">
    <style>{styles}</style>
    <div className="campaign-hero">
      <div className="campaign-kicker"><Sparkles size={14}/> CYBERBREACH / STORY CAMPAIGNS</div>
      <h1>Every signal leads somewhere.</h1>
      <p>Step into longer investigations, follow the evidence and make decisions that shape each operation. Three original campaigns. Three different perspectives. One shared world.</p>
      <div className="campaign-safety"><ShieldCheck size={17}/> All campaigns use fictional organisations, synthetic evidence and offline simulations. No real systems are accessed.</div>
    </div>
    {loading && <p className="campaign-feedback">Loading your saved campaign progress...</p>}
    {syncWarning && <div className="campaign-feedback" role="status">{syncWarning}</div>}
    <div className="campaign-grid">{campaignCatalog.map((item) => {
      const done = item.chapters.filter((chapter) => completed.includes(chapter.id)).length;
      return <article className="campaign-card" key={item.id} style={{"--campaign-accent":item.accent} as React.CSSProperties}>
        <div className="campaign-card-top"><span>{item.path} / CAMPAIGN 0{campaignCatalog.indexOf(item)+1}</span><Crosshair size={19}/></div>
        <h2>{item.title}</h2><p className="campaign-subtitle">{item.subtitle}</p>
        <div className="campaign-meta"><span><Clock3 size={12}/> {item.estimatedTime}</span><span><BookOpen size={12}/> {item.chapters.length} CHAPTERS</span></div>
        <div className="campaign-card-bottom"><div className="campaign-progress-track"><span style={{width:(done/item.chapters.length*100)+"%"}}/></div><small>{done} / {item.chapters.length} CHAPTERS COMPLETE</small><button type="button" className="campaign-open" onClick={()=>openCampaign(item.id)}>OPEN CAMPAIGN <ArrowRight size={14}/></button></div>
      </article>;
    })}</div>
  </section>;

  return <section className="section-page cb-campaigns" style={{"--campaign-accent":campaign.accent} as React.CSSProperties}>
    <style>{styles}</style>
    <button type="button" className="campaign-back" onClick={activeChapter ? backToCampaign : ()=>setParams({})}><ArrowLeft size={14}/> {activeChapter ? "CAMPAIGN OVERVIEW" : "ALL CAMPAIGNS"}</button>
    {!activeChapter ? <>
      <div className="campaign-hero">
        <div className="campaign-kicker">{campaign.path} / {campaign.discipline}</div>
        <h1>{campaign.title}</h1><p>{campaign.description}</p>
        <div className="campaign-safety"><ShieldCheck size={17}/>{campaign.authorisation}</div>
      </div>
      <div className="campaign-panel">
        <div className="campaign-kicker"><Target size={14}/> CAMPAIGN OBJECTIVES</div>
        <ul>{campaign.objectives.map((item)=><li key={item}>{item}</li>)}</ul>
        <div className="campaign-progress-track"><span style={{width:(completedCount/campaign.chapters.length*100)+"%"}}/></div>
        <p>{completedCount} of {campaign.chapters.length} chapters completed</p>
        {campaignCompleted && <><p><Trophy size={15}/> Campaign complete. You have finished every chapter.</p><StoryReflectionPanel campaignId={campaign.id} userId={user?.id} preferredPath={preferredPath}/></>}
      </div>
      <div className="campaign-chapter-list">{campaign.chapters.map((chapter,index)=>{
        const done=completed.includes(chapter.id);
        const canOpen=index===0||completed.includes(campaign.chapters[index-1].id)||done;
        return <button type="button" key={chapter.id} className="campaign-chapter-row" disabled={!canOpen} onClick={()=>openChapter(chapter.id)}>
          <span className="campaign-chapter-number">{done?<CheckCircle2 size={17}/>:String(index+1).padStart(2,"0")}</span>
          <span className="campaign-chapter-copy"><strong>{chapter.title}</strong><small>{chapter.objective}</small></span>
          {done?<CheckCircle2 size={16}/>:canOpen?<ChevronRight size={17}/>:<Lock size={16}/>}
        </button>;
      })}</div>
    </> : !unlocked ? <div className="campaign-panel"><h2>Chapter locked</h2><p>Complete the previous chapter to unlock this investigation.</p></div> : <>
      <div className="campaign-kicker">{campaign.path} / CHAPTER {String(activeIndex+1).padStart(2,"0")} OF {campaign.chapters.length}</div>
      <h1>{activeChapter.title}</h1><p className="section-description">{activeChapter.objective}</p>
      <div className="campaign-panel"><h2>CYRO / MISSION BRIEFING</h2><p>{activeChapter.briefing}</p></div>
      <div className="campaign-evidence"><div className="campaign-kicker">{activeChapter.evidenceTitle}</div><pre>{activeChapter.evidence.join("\n")}</pre></div>
      <div className="campaign-panel"><div className="campaign-kicker">DECISION POINT</div><h2>{activeChapter.question}</h2>
        {activeChapter.choices.map((item,index)=><button type="button" className={"campaign-choice"+(choice===item.id?" selected":"")} key={item.id} disabled={activeComplete||submitted} aria-pressed={choice===item.id} onClick={()=>{setChoice(item.id);setFeedback("");}}><span className="campaign-choice-mark">{String.fromCharCode(65+index)}</span><span>{item.label}</span></button>)}
        {!activeComplete && !submitted && <button type="button" className="campaign-hint" aria-expanded={showHint} onClick={()=>setShowHint(!showHint)}><Lightbulb size={14}/> {showHint?"HIDE HINT":"REQUEST CYRO HINT"}</button>}
        {showHint && <div className="campaign-feedback">{activeChapter.hint}</div>}
        {!activeComplete && <button type="button" className="campaign-action" disabled={!choice||busy} onClick={()=>void submit()}>{busy?"SUBMITTING...":user?"SUBMIT DECISION":"SIGN IN TO SUBMIT"} <ArrowRight size={14}/></button>}
        {feedback && <div className="campaign-feedback" role="status">{feedback}</div>}
        {(activeComplete||correct) && <div className="campaign-debrief"><div className="campaign-kicker"><CheckCircle2 size={14}/> {activeComplete?"COMPLETED CHAPTER":"DECISION ACCEPTED"} · +{activeChapter.xpReward} XP</div><h3>{activeChapter.debriefTitle}</h3><p>{activeChapter.debrief}</p><p><strong>Learning point:</strong> {activeChapter.learningPoint}</p></div>}
      </div>
      <div className="campaign-footer-nav"><button type="button" className="campaign-action" onClick={backToCampaign}>CHAPTER LIST</button>{(activeComplete||correct)&&activeIndex<campaign.chapters.length-1&&<button type="button" className="campaign-action" onClick={nextChapter}>NEXT CHAPTER <ArrowRight size={14}/></button>}{(activeComplete||correct)&&activeIndex===campaign.chapters.length-1&&<button type="button" className="campaign-action" onClick={backToCampaign}>CAMPAIGN COMPLETE <Trophy size={14}/></button>}</div>
    </>}
  </section>;
}
