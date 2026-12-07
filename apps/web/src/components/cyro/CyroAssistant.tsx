import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, Maximize2, MessageCircle, Minimize2, Send, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";
import { supabase } from "../../lib/supabase";
import { getCyroLessonContext } from "../../features/academy/academyContent";
import { getPracticalLabContext } from "../../features/labs/interactiveMissions";
import { getProfessionalMissionContext } from "../../features/labs/professionalMissionEngine";
import { diagnosticQuestions, scoreDiagnostic } from "../../features/cyro/diagnosticAssessment";
import { recordCyroSkillCheck } from "../../features/cyro/cyroLearningService";
import { buildRemediationSuggestions } from "../../features/cyro/remediationPlanner";
import { getCyroPageGuide } from "../../features/cyro/pageGuide";
import type { CyberBreachFactionId } from "../../features/story/cyberBreachLore";

type ChatMessage = { role: "user" | "assistant"; content: string };
type TeachingMode = "explain" | "hint" | "quiz" | "next-step";
type TeachingLevel = "beginner" | "intermediate" | "advanced";
type PreferredLanguage = "auto" | "en" | "bn";


export default function CyroAssistant() {
  const location = useLocation();
  const { user, loading: authLoading, configured } = useAuth();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);
  const [activeMode, setActiveMode] = useState<TeachingMode>("explain");
  const [hintLevel, setHintLevel] = useState(0);
  const [teachingLevel, setTeachingLevel] = useState<TeachingLevel>("beginner");
  const [preferredLanguage, setPreferredLanguage] = useState<PreferredLanguage>("auto");
  const [preferredPath, setPreferredPath] = useState<CyberBreachFactionId | null>(null);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<Record<string, string>>({});
  const [diagnosticIndex, setDiagnosticIndex] = useState(0);
  const [diagnosticActive, setDiagnosticActive] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hey, I'm CYRO. I'm here to help you make sense of what's in front of you, one step at a time. Pick a suggestion or ask me anything." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const previousUserIdRef = useRef<string | null>(null);
  const pageGuide = getCyroPageGuide(location.pathname, location.search, preferredPath);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, open]);
  useEffect(() => { if (open && user) inputRef.current?.focus(); }, [open, user?.id]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);
  useEffect(() => {
    if (previousUserIdRef.current !== user?.id) {
      if (previousUserIdRef.current !== null) {
        setMessages([{ role: "assistant", content: "Hey, I'm CYRO. I'm here to help you make sense of what's in front of you, one step at a time. Pick a suggestion or ask me anything." }]);
        setInput(""); setError(""); setDiagnosticActive(false); setDiagnosticAnswers({});
      }
      previousUserIdRef.current = user?.id ?? null;
    }
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    async function loadPreferredPath() {
      if (authLoading) { setPreferredPath(null); return; }
      if (!user || !supabase) { setPreferredPath(null); return; }
      setPreferredPath(null);
      try {
        const { data, error: pathError } = await supabase.rpc("get_my_onboarding_state");
        if (!active) return;
        if (pathError) { setPreferredPath(null); return; }
        const path = (data as { preferred_path?: unknown } | null)?.preferred_path;
        setPreferredPath(path === "sentinel" || path === "phantom" || path === "rogue" ? path : null);
      } catch {
        if (active) setPreferredPath(null);
      }
    }
    void loadPreferredPath();
    return () => { active = false; };
  }, [authLoading, user?.id]);

  useEffect(() => {
    let active = true;
    async function loadPreferences() {
      if (authLoading) return;
      if (!user || !supabase) { setTeachingLevel("beginner"); setPreferredLanguage("auto"); setPreferencesReady(true); return; }
      setPreferencesReady(false);
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) { setPreferencesReady(true); return; }
      const { data } = await supabase.from("cyro_learning_preferences").select("teaching_level, preferred_language").eq("user_id", auth.user.id).maybeSingle();
      if (active && data) {
        if (["beginner", "intermediate", "advanced"].includes(data.teaching_level)) setTeachingLevel(data.teaching_level as TeachingLevel);
        if (["auto", "en", "bn"].includes(data.preferred_language)) setPreferredLanguage(data.preferred_language as PreferredLanguage);
      }
      if (active) setPreferencesReady(true);
    }
    void loadPreferences();
    return () => { active = false; };
  }, [authLoading, user?.id]);

  async function savePreferences(level: TeachingLevel, language: PreferredLanguage) {
    setTeachingLevel(level);
    setPreferredLanguage(language);
    if (!user || !supabase) { setError("Sign in to save your CYRO learning preferences."); return; }
    setPreferencesSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Sign in to save your learning preferences.");
      const { error: saveError } = await supabase.from("cyro_learning_preferences").upsert({ user_id: auth.user.id, teaching_level: level, preferred_language: language, updated_at: new Date().toISOString() });
      if (saveError) throw saveError;
      setError("");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Your preferences could not be saved.");
    } finally { setPreferencesSaving(false); }
  }

  function runQuickAction(action: { mode: TeachingMode; prompt: string }) {
    const nextHint = action.mode === "hint" ? Math.min(hintLevel + 1, 3) : 0;
    setHintLevel(nextHint);
    setActiveMode(action.mode);
    void sendMessage(action.prompt, action.mode, nextHint);
  }

  function startDiagnostic() { setDiagnosticAnswers({}); setDiagnosticIndex(0); setDiagnosticActive(true); }

  async function submitDiagnosticAnswer(optionId: string) {
    const question = diagnosticQuestions[diagnosticIndex];
    const answers = { ...diagnosticAnswers, [question.id]: optionId };
    setDiagnosticAnswers(answers);
    if (diagnosticIndex + 1 < diagnosticQuestions.length) { setDiagnosticIndex((value) => value + 1); return; }
    const result = scoreDiagnostic(answers);
    setDiagnosticActive(false);
    const summary = result.byCategory.map((item) => `${item.category}: ${item.correct ? "sample answer correct" : "sample answer missed"}`).join("; ");
    const revision = buildRemediationSuggestions(result.byCategory).map((item) => `${item.category}: ${item.courseTitle} → ${item.lessonTitle} (${item.reason})`).join("\n");
    let persistenceWarning = "";
    if (user && supabase) {
      try {
        await recordCyroSkillCheck(answers);
      } catch {
        persistenceWarning = "Your self-check result is still available in this conversation, but its category history could not be saved to your account.";
      }
    }
    await sendMessage(`I completed an informal six-question self-check. My score was ${result.correct}/${result.total} (${result.percentage}%). Sample outcomes: ${summary}. Possible revision starting points (not diagnoses): ${revision || "No missed categories in this small sample."}. Please explain what this sample suggests, what it cannot prove, and recommend a beginner-friendly next step. Do not treat this as certification or a definitive measure of ability.`, "explain");
    if (persistenceWarning) setError(persistenceWarning);
  }

  async function sendMessage(text = input, mode: TeachingMode = activeMode, requestedHintLevel = hintLevel) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    if (authLoading) { setError("Checking your CyberBreach session. Please try again in a moment."); return; }
    if (!user) { setError("Sign in to start a personal conversation with CYRO. Your learning context and preferences are connected to your account."); return; }
    if (!configured || !supabase) { setError("CYRO's conversation service is not configured yet. Please try again later."); return; }
    const next: ChatMessage[] = [...messages, { role: "user" as const, content: prompt }].slice(-13);
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const lessonMatch = location.pathname.match(/^\/academy\/lessons\/([a-z0-9-]+)$/);
      const lessonContext = lessonMatch ? getCyroLessonContext(lessonMatch[1]) : undefined;
      const missionId = new URLSearchParams(location.search).get("mission");
      const stageIndex = Number(new URLSearchParams(location.search).get("stage") ?? 0);
      const practicalLabContext = location.pathname === "/labs/missions" ? getPracticalLabContext(missionId, stageIndex) : location.pathname === "/labs/professional-missions" ? getProfessionalMissionContext(new URLSearchParams(location.search).get("case"), stageIndex) : undefined;
      const { data, error: invokeError } = await supabase.functions.invoke("cyro-assistant", {
        body: { messages: next.slice(-12), page: location.pathname, mode, hintLevel: requestedHintLevel, lessonContext, practicalLabContext, challengeContext: pageGuide.challengeContext, guardianLens: pageGuide.guardianContext?.path ?? null },
      });
      if (invokeError) throw invokeError;
      if (typeof data?.reply !== "string" || !data.reply.trim()) throw new Error("CYRO did not return an answer. Please try again.");
      setMessages((current: ChatMessage[]): ChatMessage[] => [...current, { role: "assistant" as const, content: data.reply as string }].slice(-14));
    } catch (err) {
      setError(err instanceof Error ? err.message : "CYRO is temporarily unavailable.");
    } finally { setBusy(false); }
  }

  return (
    <div className="cyro-widget">
      {open && <section id="cyro-panel" className={"cyro-panel" + (expanded ? " is-expanded" : "")} role="dialog" aria-modal="false" aria-labelledby="cyro-panel-title">
        <header className="cyro-header">
          <div className="cyro-avatar">{!logoFailed ? <img src="/cyro-logo.png" alt="CYRO" onError={() => setLogoFailed(true)} /> : <Bot size={20}/>}</div>
          <div className="cyro-header-copy"><strong id="cyro-panel-title">CYRO</strong><small>CYBERBREACH LEARNING COMPANION</small></div>
          <div className="cyro-header-controls">
            <button type="button" className="cyro-icon-button" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? "Restore CYRO panel size" : "Expand CYRO panel"} title={expanded ? "Restore size" : "Expand"}>{expanded ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}</button>
            <button type="button" className="cyro-icon-button" onClick={() => setOpen(false)} aria-label="Minimize CYRO" title="Minimize"><ChevronDown size={18}/></button>
          </div>
        </header>
        <div className="cyro-trust"><ShieldCheck size={13}/> {user ? "Beginner-friendly guidance · Safe learning only" : "PUBLIC PREVIEW · SIGN IN TO START A PERSONAL CHAT"}</div>
        {user && <>
          <div className="cyro-preferences"><label>Teaching level<select aria-label="CYRO teaching level" value={teachingLevel} disabled={!preferencesReady || preferencesSaving} onChange={(event) => void savePreferences(event.target.value as TeachingLevel, preferredLanguage)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><label>Language<select aria-label="CYRO preferred language" value={preferredLanguage} disabled={!preferencesReady || preferencesSaving} onChange={(event) => void savePreferences(teachingLevel, event.target.value as PreferredLanguage)}><option value="auto">Auto detect</option><option value="en">English</option><option value="bn">বাংলা</option></select></label></div>
          <section className="cyro-page-guide" aria-label="CYRO suggestions for the current area">
            <div className="cyro-page-guide-heading"><div><span>CURRENT AREA</span><strong>{pageGuide.label}</strong></div><div className="cyro-guide-actions"><Link to="/learning-plan" className="cyro-plan-link">MY PLAN</Link><button type="button" className="cyro-skill-check" disabled={busy} onClick={startDiagnostic}>SKILL CHECK</button></div></div>
            <p>{pageGuide.detail}</p>
            {pageGuide.guardianContext && <div className="cyro-guardian-lens"><span>{pageGuide.guardianContext.isTemporary ? "TEMPORARY TEACHING LENS" : "YOUR PERSONAL PATH"}</span><strong>{pageGuide.guardianContext.name} · {pageGuide.guardianContext.title}</strong><small>{pageGuide.guardianContext.motto}</small></div>}
            <div className="cyro-page-actions" role="group" aria-label="Suggested questions for this page">
              {pageGuide.actions.map((action) => <button type="button" key={action.label} disabled={busy} onClick={() => runQuickAction(action)}>{action.label}</button>)}
            </div>
          </section>
          {activeMode === "hint" && <div className="cyro-hint-progress" aria-live="polite">HINT PROGRESSION · {hintLevel || 1} / 3 · Each hint reveals a little more</div>}
        </>}
        {user && diagnosticActive && <section className="cyro-diagnostic" aria-label="Cybersecurity self-check"><div className="cyro-diagnostic-heading"><strong>Quick skill check</strong><span>{diagnosticIndex + 1} / {diagnosticQuestions.length}</span></div><p>{diagnosticQuestions[diagnosticIndex].prompt}</p><div className="cyro-diagnostic-options">{diagnosticQuestions[diagnosticIndex].options.map((option) => <button type="button" key={option.id} onClick={() => submitDiagnosticAnswer(option.id)}>{option.label}</button>)}</div><button type="button" className="cyro-diagnostic-cancel" onClick={() => setDiagnosticActive(false)}>Close self-check</button></section> }
        <div className="cyro-messages" aria-live="polite">
          {messages.map((message, index) => <div className={`cyro-message ${message.role}`} key={index}>
            <span>{message.role === "assistant" ? "CYRO" : "YOU"}</span><p>{message.content}</p>
          </div>)}
          {busy && <div className="cyro-message assistant"><span>CYRO</span><p className="cyro-thinking">Thinking through it…</p></div>}
          <div ref={endRef}/>
        </div>
        {error && <p className="cyro-error" role="alert">{error}</p>}
        {authLoading && <div className="cyro-guest-gate"><p>Checking your CyberBreach session…</p></div>}
        {!authLoading && !user && configured && <div className="cyro-guest-gate"><p>I'm here whenever you're ready. Sign in to start a personal conversation, ask questions about your current lesson and keep your learning preferences connected to your account.</p><Link to="/account?mode=sign-in" className="cyro-sign-in-link">SIGN IN TO TALK WITH CYRO <MessageCircle size={14}/></Link></div>}
        {!configured && <div className="cyro-guest-gate"><p>CYRO's conversation service is not connected yet. You can still explore the learning areas and public CYRO briefing.</p></div>}
        {user && configured && <form className="cyro-compose" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
          <label className="sr-only" htmlFor="cyro-prompt">Ask CYRO a question</label>
          <textarea ref={inputRef} id="cyro-prompt" rows={2} maxLength={1500} placeholder="Ask anything, even the basics…" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send message"><Send size={17}/></button>
        </form>}
        <footer className="cyro-footer">CYRO can make mistakes. Never run commands or test systems unless you understand the risks and have permission.</footer>
      </section>}
      <button type="button" className={"cyro-launcher" + (open ? " is-open" : "")} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={open ? "cyro-panel" : undefined} aria-label={open ? "Minimize CYRO assistant" : "Open CYRO assistant"}>
        {open ? <ChevronDown size={20}/> : !logoFailed ? <img className="cyro-launcher-logo" src="/cyro-logo.png" alt="" onError={() => setLogoFailed(true)} /> : <MessageCircle size={21}/>}<span>{open ? "MINIMIZE" : "ASK CYRO"}</span>
      </button>
    </div>
  );
}
