import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Crosshair, Orbit, ShieldCheck, SkipForward, Sparkles } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";
import CyroOrb from "../../components/cyro/CyroOrb";

type Faction = "sentinel" | "phantom" | "rogue";
type Stage = "boot" | "transmission" | "selection" | "confirmation" | "arrival";
type GateStatus = "checking" | "required" | "complete" | "error";
type OnboardingState = {
  preferred_path: Faction | null;
  onboarding_version: number;
  onboarding_completed_at: string | null;
};

const guardians = [
  {
    id: "sentinel" as const, name: "AEGIS", faction: "SENTINEL", title: "THE SHIELDBEARER",
    motto: "PROTECT WHAT MATTERS.", description: "Defend systems. Read the evidence. Build resilience.",
    detail: "For disciplined minds drawn to defensive security, threat hunting, incident response and digital forensics.",
    quote: "If you believe strength is measured by what you protect, stand with Sentinel.",
    color: "#55A8FF", icon: ShieldCheck,
  },
  {
    id: "phantom" as const, name: "VEX", faction: "PHANTOM", title: "THE INFILTRATOR",
    motto: "QUESTION WHAT EXISTS.", description: "Challenge assumptions. Find weaknesses. Prove it safely.",
    detail: "For curious minds interested in ethical hacking, authorised testing, vulnerability research and CTF challenges.",
    quote: "If you dare to question what others blindly trust, walk with Phantom.",
    color: "#FF667D", icon: Crosshair,
  },
  {
    id: "rogue" as const, name: "NOVA", faction: "ROGUE", title: "THE WAYFINDER",
    motto: "EXPLORE THE UNKNOWN.", description: "Follow curiosity. Cross disciplines. Find your own route.",
    detail: "For independent thinkers who want to explore AI security, emerging technologies and their own learning paths.",
    quote: "If curiosity takes you beyond the known, find your path with Rogue.",
    color: "#B7A5FF", icon: Orbit,
  },
];

const transmission = [
  "Greetings, Operator.",
  "I am CYRO. I will be your guide throughout this journey.",
  "The digital world connects almost everything around us. People, businesses and entire nations depend on systems that must remain secure.",
  "But every system has weaknesses. Every connection creates possibilities. And every overlooked vulnerability can become an opportunity for someone with the wrong intentions.",
  "In our world, an event known as The Breach exposed the consequences of treating security as an afterthought.",
  "Trust was questioned. Systems were compromised. The need for a different approach became impossible to ignore.",
  "From the aftermath emerged three Guardians. Three different philosophies. Three approaches to the same challenge.",
  "AEGIS believes in protection. VEX believes in questioning everything. NOVA believes in exploring beyond the known.",
  "They represent different ways of understanding cybersecurity. But none of them can decide your future for you.",
  "Here, you will learn, experiment, solve challenges and develop your understanding of the digital world. I will be here whenever you need guidance.",
  "So, Operator... are you ready to discover your path?",
].join("\n\n");

export default function OnboardingGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [gate, setGate] = useState<GateStatus>("checking");
  const [stage, setStage] = useState<Stage>("boot");
  const [selected, setSelected] = useState<Faction | null>(null);
  const [visibleChars, setVisibleChars] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!user) { setGate("complete"); return; }
    const client = supabase;
    if (!client) { setLoadError("Account services are unavailable. Please refresh and try again."); setGate("error"); return; }
    let active = true;
    setGate("checking");
    const loadOnboardingState = async () => {
      try {
        const { data, error } = await client.rpc("get_my_onboarding_state");
        if (!active) return;
        if (error) {
          setLoadError(error.message);
          setGate("error");
          return;
        }
        const state = data as OnboardingState | null;
        if (state && state.onboarding_version >= 1 && state.onboarding_completed_at) {
          setGate("complete");
        } else {
          setGate("required");
        }
      } catch (error: unknown) {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "Could not load your onboarding status.");
        setGate("error");
      }
    };
    void loadOnboardingState();
    return () => { active = false; };
  }, [user?.id, retryCount]);

  useEffect(() => {
    if (gate !== "required" || stage !== "boot") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStage("transmission"), reduced ? 120 : 2850);
    return () => window.clearTimeout(timer);
  }, [gate, stage]);

  useEffect(() => {
    if (gate !== "required" || stage !== "transmission") return;
    let cursor = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      cursor = Math.min(transmission.length, cursor + (reduced ? 18 : 2));
      setVisibleChars(cursor);
      if (cursor >= transmission.length) window.clearInterval(timer);
    }, reduced ? 12 : 18);
    return () => window.clearInterval(timer);
  }, [gate, stage]);

  useEffect(() => {
    if (gate !== "required" || stage !== "arrival") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setGate("complete"), reduced ? 100 : 2450);
    return () => window.clearTimeout(timer);
  }, [gate, stage]);

  const isTransmissionComplete = visibleChars >= transmission.length;
  const selectedGuardian = useMemo(() => guardians.find((guardian) => guardian.id === selected) ?? null, [selected]);

  async function confirmPath() {
    if (!selected || !supabase || saving) return;
    setSaving(true);
    setSaveError("");
    const { error } = await supabase.rpc("complete_my_onboarding", { p_preferred_path: selected });
    setSaving(false);
    if (error) {
      setSaveError(error.message);
      return;
    }
    setStage("arrival");
  }

  if (!user || gate === "complete") return <>{children}</>;

  if (gate === "checking") {
    return <div className="cb-onboarding cb-onboarding-loading"><div className="cb-onboarding-grid" /><CyroOrb /><p>VERIFYING OPERATOR IDENTITY...</p></div>;
  }

  if (gate === "error") {
    return (
      <div className="cb-onboarding cb-onboarding-error">
        <div className="cb-onboarding-grid" /><CyroOrb />
        <span className="cb-onboarding-kicker">CYBERBREACH / IDENTITY SERVICES</span>
        <h1>CONNECTION INTERRUPTED.</h1>
        <p>CYRO could not verify your onboarding status. Your account has not been changed.</p>
        <p className="cb-onboarding-error-text">{loadError}</p>
        <button className="cb-onboarding-button" onClick={() => setRetryCount((value) => value + 1)}>RETRY CONNECTION <ArrowRight size={15} /></button>
      </div>
    );
  }

  return (
    <div className={"cb-onboarding stage-" + stage + (selected ? " selected-" + selected : "")}>
      <div className="cb-onboarding-grid" aria-hidden="true" />
      <div className="cb-onboarding-vignette" aria-hidden="true" />
      <div className="cb-onboarding-noise" aria-hidden="true" />
      <div className="cb-onboarding-topline"><span><i /> CYBERBREACH / SECURE CHANNEL</span><span>OPERATOR ONBOARDING <b>01—03</b></span></div>

      {stage === "boot" && (
        <section className="cb-boot-screen" aria-live="polite">
          <div className="cb-boot-scan" />
          <CyroOrb className="cb-boot-orb" />
          <span className="cb-onboarding-kicker">CYBERBREACH SYSTEM / INITIALIZATION</span>
          <h1 className="cb-boot-title">ESTABLISHING<br /><em>CONNECTION.</em></h1>
          <div className="cb-boot-log">
            <p><i /> SECURE CHANNEL OPENED <b>OK</b></p>
            <p><i /> OPERATOR IDENTITY VERIFIED <b>OK</b></p>
            <p><i /> CYRO CORE SYNCHRONIZED <b>OK</b></p>
            <p className="boot-pending"><i /> PREPARING YOUR FIRST TRANSMISSION <b>...</b></p>
          </div>
          <button className="cb-onboarding-skip" onClick={() => setStage("selection")}><SkipForward size={13} /> SKIP INTRODUCTION</button>
        </section>
      )}

      {stage === "transmission" && (
        <section className="cb-transmission-screen" aria-live="polite">
          <div className="cb-transmission-visual"><CyroOrb className="cb-transmission-orb" /><span>INCOMING TRANSMISSION</span></div>
          <div className="cb-transmission-copy">
            <span className="cb-onboarding-kicker">CYRO / PERSONAL GUIDE / CHANNEL 001</span>
            <h1>WELCOME, <em>OPERATOR.</em></h1>
            <div className="cb-transmission-text"><p>{transmission.slice(0, visibleChars)}<span className="cb-type-cursor" /></p></div>
            <div className="cb-transmission-progress"><span style={{ width: (visibleChars / transmission.length * 100) + "%" }} /></div>
            <div className="cb-transmission-controls">
              <button className="cb-onboarding-skip" onClick={() => setStage("selection")}><SkipForward size={13} /> SKIP TO GUARDIANS</button>
              <button className="cb-onboarding-button" onClick={() => setStage("selection")} disabled={!isTransmissionComplete}>CONTINUE <ArrowRight size={15} /></button>
            </div>
          </div>
        </section>
      )}

      {stage === "selection" && (
        <section className="cb-selection-screen">
          <div className="cb-selection-intro">
            <span className="cb-onboarding-kicker">CYRO / PATH DISCOVERY / 02—03</span>
            <h1>THREE GUARDIANS.<br /><em>ONE DECISION.</em></h1>
            <p>Each Guardian represents a different way to approach cybersecurity. Choose the philosophy that feels closest to yours. You can still explore every learning area.</p>
          </div>
          <div className="cb-onboarding-guardian-grid">
            {guardians.map((guardian, index) => {
              const Icon = guardian.icon;
              return (
                <button type="button" key={guardian.id} className={"cb-onboarding-guardian cb-" + guardian.id + (selected === guardian.id ? " is-selected" : "")} onClick={() => { setSelected(guardian.id); setSaveError(""); }} aria-pressed={selected === guardian.id}>
                  <div className="cb-onboarding-guardian-top"><span>0{index + 1} / {guardian.faction}</span><span className="cb-guardian-check">{selected === guardian.id ? <Check size={14} /> : "SELECT"}</span></div>
                  <div className="cb-onboarding-guardian-art"><div className="cb-onboarding-guardian-aura" /><div className="cb-onboarding-guardian-emblem"><Icon size={42} strokeWidth={1.2} /></div><i className="guardian-spark spark-1" /><i className="guardian-spark spark-2" /></div>
                  <span className="cb-onboarding-guardian-title">{guardian.title}</span>
                  <strong className="cb-onboarding-guardian-name">{guardian.name}</strong>
                  <span className="cb-onboarding-guardian-motto">{guardian.motto}</span>
                  <p>{guardian.description}</p>
                  <small>{guardian.detail}</small>
                  <span className="cb-onboarding-guardian-footer">CHOOSE {guardian.faction} <ArrowRight size={14} /></span>
                </button>
              );
            })}
          </div>
          <div className="cb-selection-footer">
            <span>{selected ? "PATH SELECTED / " + selected.toUpperCase() : "SELECT A GUARDIAN TO CONTINUE"}</span>
            <button className="cb-onboarding-button" disabled={!selected} onClick={() => setStage("confirmation")}>CONTINUE WITH {selected ? selected.toUpperCase() : "YOUR CHOICE"} <ArrowRight size={15} /></button>
          </div>
        </section>
      )}

      {stage === "confirmation" && selectedGuardian && (
        <section className={"cb-confirmation-screen cb-" + selectedGuardian.id}>
          <button className="cb-onboarding-back" onClick={() => setStage("selection")}><ArrowLeft size={14} /> BACK TO GUARDIANS</button>
          <div className="cb-confirmation-aura" />
          <div className="cb-confirmation-emblem"><selectedGuardian.icon size={58} strokeWidth={1.1} /></div>
          <span className="cb-onboarding-kicker">PATH CONFIRMATION / {selectedGuardian.faction}</span>
          <h1>STAND WITH<br /><em>{selectedGuardian.name}.</em></h1>
          <p className="cb-confirmation-quote">“{selectedGuardian.quote}”</p>
          <p className="cb-confirmation-message">{selectedGuardian.name} acknowledges your decision. Your personal workspace will be configured around the {selectedGuardian.faction.toLowerCase()} philosophy. Every learning area remains open to you.</p>
          {saveError && <p className="cb-onboarding-save-error" role="alert">{saveError}</p>}
          <button className="cb-onboarding-button cb-confirm-button" onClick={() => void confirmPath()} disabled={saving}>{saving ? "SYNCHRONIZING IDENTITY..." : "CONFIRM MY PATH"} <ArrowRight size={16} /></button>
        </section>
      )}

      {stage === "arrival" && selectedGuardian && (
        <section className={"cb-arrival-screen cb-" + selectedGuardian.id} aria-live="polite">
          <div className="cb-arrival-burst" />
          <div className="cb-arrival-emblem"><selectedGuardian.icon size={62} strokeWidth={1.1} /></div>
          <span className="cb-onboarding-kicker">IDENTITY ESTABLISHED / PERSONAL WORKSPACE READY</span>
          <h1>WELCOME TO<br /><em>{selectedGuardian.faction}.</em></h1>
          <p>{selectedGuardian.name}: “Your journey begins now, Operator.”</p>
          <div className="cb-arrival-loading"><span /> CONFIGURING YOUR ENVIRONMENT</div>
        </section>
      )}

      <div className="cb-onboarding-footer"><span>CYRO INTELLIGENCE / ONLINE</span><span>LEARN WITH PURPOSE. PRACTISE WITH PERMISSION.</span><span><Sparkles size={12} /> CYBERBREACH</span></div>
    </div>
  );
}
