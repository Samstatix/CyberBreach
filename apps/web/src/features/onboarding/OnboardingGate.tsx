import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Crosshair, Orbit, ShieldCheck, SkipForward, Sparkles } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";
import CyroOrb from "../../components/cyro/CyroOrb";
import { guardianOrder } from "../story/cyberBreachLore";

type Faction = "sentinel" | "phantom" | "rogue";
type Stage = "boot" | "transmission" | "selection" | "confirmation" | "arrival";
type GateStatus = "checking" | "required" | "complete" | "error";
type OnboardingState = {
  preferred_path: Faction | null;
  onboarding_version: number;
  onboarding_completed_at: string | null;
};

const guardianIcons = {
  sentinel: ShieldCheck,
  phantom: Crosshair,
  rogue: Orbit,
};

const guardians = guardianOrder.map((guardian) => ({
  ...guardian,
  icon: guardianIcons[guardian.id],
}));

const transmissions = [
  {
    title: "I AM CYRO.",
    body: "I am CYRO, your neutral guide to CyberBreach. I can explain this world, help you learn and point you towards your next step. I will never choose what you should believe.",
  },
  {
    title: "THE PROTOCOL.",
    body: "The Protocol was a shared framework of rules and safeguards. It helped keep the connected digital world coordinated and trusted.",
  },
  {
    title: "THE BREACH.",
    body: "Then The Breach fractured that world. Systems and identities were compromised. In its aftermath, Cloudfall appeared — an unknown domain shaped by technology no faction fully understands.",
  },
  {
    title: "THREE ANSWERS.",
    body: "Sentinel protects the Protocol. Phantom questions its rules and investigates what happened. Rogue follows curiosity into Cloudfall. Their conflict is ideological, and none has the complete truth. Your Guardian shapes your guidance, never your access: every learning area remains open.",
  },
] as const;

export default function OnboardingGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [gate, setGate] = useState<GateStatus>("checking");
  const [verifiedUserId, setVerifiedUserId] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("boot");
  const [selected, setSelected] = useState<Faction | null>(null);
  const [visibleChars, setVisibleChars] = useState(0);
  const [transmissionIndex, setTransmissionIndex] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!user) { setVerifiedUserId(null); setGate("complete"); return; }
    const client = supabase;
    if (!client) {
      setLoadError("Account services are unavailable. Please refresh and try again.");
      setVerifiedUserId(user.id);
      setGate("error");
      return;
    }
    let active = true;
    setVerifiedUserId(null);
    setGate("checking");
    const loadOnboardingState = async () => {
      try {
        const { data, error } = await client.rpc("get_my_onboarding_state");
        if (!active) return;
        if (error) {
          setLoadError(error.message);
          setVerifiedUserId(user.id);
          setGate("error");
          return;
        }
        const state = data as OnboardingState | null;
        setVerifiedUserId(user.id);
        if (state && state.onboarding_version >= 1 && state.onboarding_completed_at) {
          setGate("complete");
        } else {
          setGate("required");
        }
      } catch (error: unknown) {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "Could not load your onboarding status.");
        setVerifiedUserId(user.id);
        setGate("error");
      }
    };
    void loadOnboardingState();
    return () => { active = false; };
  }, [user?.id, retryCount]);

  useEffect(() => {
    if (gate !== "required" || stage !== "boot") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStage("transmission"), reduced ? 80 : 1850);
    return () => window.clearTimeout(timer);
  }, [gate, stage]);

  useEffect(() => {
    if (gate !== "required" || stage !== "transmission") return;
    const current = transmissions[transmissionIndex];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisibleChars(current.body.length);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleChars((visible) => {
        if (visible >= current.body.length) {
          window.clearInterval(timer);
          return visible;
        }
        const nextVisible = Math.min(current.body.length, visible + 3);
        if (nextVisible >= current.body.length) window.clearInterval(timer);
        return nextVisible;
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [gate, stage, transmissionIndex]);

  const currentTransmission = transmissions[transmissionIndex];
  const isTransmissionComplete = visibleChars >= currentTransmission.body.length;

  function advanceTransmission() {
    if (!isTransmissionComplete) {
      setVisibleChars(currentTransmission.body.length);
      return;
    }
    if (transmissionIndex < transmissions.length - 1) {
      setVisibleChars(0);
      setTransmissionIndex((index) => index + 1);
      return;
    }
    setStage("selection");
  }
  const selectedGuardian = useMemo(() => guardians.find((guardian) => guardian.id === selected) ?? null, [selected]);
  const onboardingStep = stage === "boot" || stage === "transmission" ? "01 / ORIENTATION" : stage === "selection" ? "02 / GUARDIAN" : "03 / CONFIRMATION";

  async function confirmPath() {
    if (!selected || !supabase || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      const { error } = await supabase.rpc("complete_my_onboarding", { p_preferred_path: selected });
      if (error) {
        setSaveError(error.message);
        return;
      }
      setStage("arrival");
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : "Your path could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return <>{children}</>;
  if (gate === "complete" && verifiedUserId === user.id) return <>{children}</>;

  if (gate === "checking" || verifiedUserId !== user.id) {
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
      <div className="cb-onboarding-topline"><span><i /> CYBERBREACH / SECURE CHANNEL</span><span>OPERATOR ONBOARDING <b>{onboardingStep}</b></span></div>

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
          <button className="cb-onboarding-skip" onClick={() => setStage("selection")}><SkipForward size={13} /> SKIP TO GUARDIANS</button>
        </section>
      )}

      {stage === "transmission" && (
        <section className="cb-transmission-screen" aria-live="polite">
          <div className="cb-transmission-visual"><CyroOrb className="cb-transmission-orb" /><span>INCOMING TRANSMISSION</span></div>
          <div className="cb-transmission-copy">
            <span className="cb-onboarding-kicker">CYRO / PERSONAL GUIDE / CHANNEL 001</span>
            <h1>{currentTransmission.title}</h1>
            <div className="cb-transmission-text"><p>{currentTransmission.body.slice(0, visibleChars)}{!isTransmissionComplete && <span className="cb-type-cursor" />}</p></div>
            <div className="cb-transmission-meta"><span>TRANSMISSION 0{transmissionIndex + 1} / 0{transmissions.length}</span><span>{Math.round((transmissionIndex + visibleChars / currentTransmission.body.length) / transmissions.length * 100)}% RECEIVED</span></div>
            <div className="cb-transmission-progress"><span style={{ width: ((transmissionIndex + visibleChars / currentTransmission.body.length) / transmissions.length * 100) + "%" }} /></div>
            <div className="cb-transmission-controls">
              <button className="cb-onboarding-skip" onClick={() => setStage("selection")}><SkipForward size={13} /> SKIP TO GUARDIANS</button>
              <button className="cb-onboarding-button" onClick={advanceTransmission}>{!isTransmissionComplete ? "REVEAL MESSAGE" : transmissionIndex === transmissions.length - 1 ? "MEET THE GUARDIANS" : "CONTINUE"} <ArrowRight size={15} /></button>
            </div>
          </div>
        </section>
      )}

      {stage === "selection" && (
        <section className="cb-selection-screen">
          <div className="cb-selection-intro">
            <span className="cb-onboarding-kicker">CYRO / PATH DISCOVERY / 02—03</span>
            <h1>CHOOSE YOUR<br /><em>GUIDE.</em></h1>
            <p>Each Guardian offers a different perspective on the world you have just entered. Choose the philosophy that feels closest to yours. This shapes your story and guidance — never which subjects you can learn.</p>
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
                  <p>{guardian.copy}</p>
                  <small className="cb-onboarding-philosophy">{guardian.philosophy}</small>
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
          <span className="cb-onboarding-kicker">PERSONAL PATH / {selectedGuardian.faction}</span>
          <h1>CHOOSE YOUR<br /><em>PERSPECTIVE.</em></h1>
          <p className="cb-confirmation-quote">“{selectedGuardian.philosophy}”</p>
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
          <p className="cb-arrival-welcome">{selectedGuardian.name}: “{selectedGuardian.welcome}”</p>
          <div className="cb-arrival-objective"><strong>YOUR FIRST OBJECTIVE</strong><span>{selectedGuardian.objective}</span></div>
          <p className="cb-arrival-note">CYRO remains your neutral guide. Your Guardian helps shape the journey, while every learning area stays open.</p>
          <button className="cb-onboarding-button" onClick={() => setGate("complete")}>ENTER YOUR WORKSPACE <ArrowRight size={16} /></button>
        </section>
      )}

      <div className="cb-onboarding-footer"><span>CYRO INTELLIGENCE / ONLINE</span><span>LEARN WITH PURPOSE. PRACTISE WITH PERMISSION.</span><span><Sparkles size={12} /> CYBERBREACH</span></div>
    </div>
  );
}
