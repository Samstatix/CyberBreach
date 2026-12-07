import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Crosshair, Flag,
  FlaskConical, Github, Menu, Orbit, ShieldCheck, Sparkles, Terminal, Users, X,
} from "lucide-react";
import CyroOrb from "../../components/cyro/CyroOrb";
import { cyberBreachWorld, guardianOrder } from "../story/cyberBreachLore";

const pillars = [
  { number: "01", title: "Cyber Academy", copy: "Build strong foundations with structured lessons, clear explanations and guided learning paths.", icon: BookOpen, tag: "LEARN" },
  { number: "02", title: "CTF Arena", copy: "Put your reasoning to work with original challenges, verified flags and competitive events.", icon: Flag, tag: "CHALLENGE" },
  { number: "03", title: "Cyber Labs", copy: "Practise in controlled browser-based environments, guided simulations and safe workbenches.", icon: FlaskConical, tag: "PRACTISE" },
  { number: "04", title: "Operations", copy: "Investigate scenarios, respond to incidents and make decisions with evidence.", icon: Crosshair, tag: "OPERATE" },
  { number: "05", title: "Community", copy: "Learn alongside other curious minds, share knowledge and take part in competitions.", icon: Users, tag: "CONNECT" },
  { number: "06", title: "AI Security Research", copy: "Explore prompt injection, agent security and the evolving frontier of digital safety.", icon: Terminal, tag: "DISCOVER" },
];

const guardians = guardianOrder;

type CyroBriefing = "platform" | "breach" | "beginner" | "guardians";

const cyroBriefings: { id: CyroBriefing; question: string; response: string; label: string }[] = [
  {
    id: "platform",
    question: "What can I do inside CyberBreach?",
    label: "THE PLATFORM",
    response: "Learn the foundations in Cyber Academy, test your reasoning in the CTF Arena, practise in guided cyber labs, and work through investigation and incident-response scenarios. You can start with no experience and build at your own pace.",
  },
  {
    id: "breach",
    question: "What happened to the network?",
    label: "THE BREACH",
    response: "The Protocol once kept the connected world coordinated and trusted. Then The Breach fractured it. Systems and identities were compromised, and Cloudfall appeared in the aftermath. Sentinel leadership also holds a sealed pre-Breach archive record, but its contents and reason for being withheld remain unknown. Sentinel, Phantom and Rogue each have a different explanation for what should happen next. None has the complete truth.",
  },
  {
    id: "guardians",
    question: "Who are the three Guardians, and how do I choose?",
    label: "THE THREE PATHS",
    response: "AEGIS guides Sentinel, which protects the Protocol and believes the Phantoms helped cause The Breach. VEX guides Phantom, which challenges assumptions and searches for evidence rather than destruction. NULL guides Rogue, which follows curiosity toward Cloudfall. Sentinel's sealed pre-Breach archive is one of the questions still waiting to be examined. No Guardian has the complete truth. Your chosen path shapes your story and guidance, never the subjects you can learn.",
  },
  {
    id: "beginner",
    question: "Can I start if I know nothing about cybersecurity?",
    label: "YOUR FIRST STEP",
    response: "Yes. You do not need to arrive with technical experience. Start with the basics, ask questions, follow guided lessons and practise in controlled environments. Your Guardian can shape the guidance you receive, but every learning area stays open to you.",
  },
];

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={"cb-reveal " + className}>{children}</div>;
}

export default function PublicLandingPage() {
  const [cyroOpen, setCyroOpen] = useState(false);
  const [cyroBriefing, setCyroBriefing] = useState<CyroBriefing | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const contactPanelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!cyroOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = contactPanelRef.current;
    panel?.querySelector<HTMLElement>("button, a[href]")?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCyroOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cyroOpen]);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".cb-reveal"));
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="cb-public">
      <div className="cb-public-noise" aria-hidden="true" />
      <header className="cb-nav">
        <Link to="/" className="cb-brand" aria-label="CyberBreach home">
          <span className="cb-brand-mark"><ShieldCheck size={20} /></span>
          <span><strong>CYBERBREACH</strong><small>THINK · TEST · LEARN</small></span>
        </Link>
        <nav id="cb-mobile-navigation" className={"cb-nav-links" + (mobileMenuOpen ? " is-open" : "")} aria-label="Public navigation">
          <a href="#platform" onClick={() => setMobileMenuOpen(false)}>PLATFORM</a>
          <a href="#world" onClick={() => setMobileMenuOpen(false)}>THE WORLD</a>
          <a href="#cyro" onClick={() => setMobileMenuOpen(false)}>CYRO</a>
          <a href="#guardians" onClick={() => setMobileMenuOpen(false)}>GUARDIANS</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>ABOUT</a>
        </nav>
        <div className="cb-nav-actions">
          <Link to="/account?mode=sign-in" className="cb-login">LOG IN</Link>
          <Link to="/account?mode=sign-up" className="cb-nav-cta">CREATE ACCOUNT <ArrowUpRight size={14} /></Link>
          <button type="button" className="cb-mobile-menu" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenuOpen} aria-controls="cb-mobile-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </header>

      <section className="cb-hero">
        <div className="cb-hero-grid" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => <i key={index} className={"cb-particle particle-" + (index + 1)} />)}
        </div>
        <div className="cb-hero-scan" aria-hidden="true" />
        <div className="cb-hero-copy">
          <div className="cb-eyebrow"><span className="cb-live-dot" /> INCOMING SIGNAL / CYBERBREACH NETWORK</div>
          <h1>THE PROTOCOL<br />HAS <em>FRACTURED.</em><br />THE NETWORK<br />IS NOT.</h1>
          <p className="cb-hero-lede">A cybersecurity learning world built around discovery.</p>
          <p className="cb-hero-description">The Breach changed the digital world. Learn how it works, practise how to protect it, and discover what lies beyond the known network.</p>
          <div className="cb-hero-actions">
            <button type="button" className="cb-button cb-button-primary" onClick={() => { setCyroBriefing(null); setCyroOpen(true); }}>ESTABLISH CONNECTION <ArrowRight size={16} /></button>
            <a href="#world" className="cb-button cb-button-ghost">DISCOVER THE WORLD <ArrowDown size={15} /></a>
          </div>
          <div className="cb-hero-proof"><span><i /> FREE TO JOIN</span><span><i /> BEGINNER FRIENDLY</span><span><i /> PRACTISE WITH PERMISSION</span></div>
        </div>
        <div className="cb-hero-visual">
          <div className="cb-visual-orbit orbit-one" />
          <div className="cb-visual-orbit orbit-two" />
          <div className="cb-visual-cross cross-one" />
          <div className="cb-visual-cross cross-two" />
          <CyroOrb className="cb-hero-cyro" />
          <div className="cb-floating-label label-left"><span>NETWORK STATUS</span><strong>FRAGMENTED</strong></div>
          <div className="cb-floating-label label-right"><span>CYRO CORE</span><strong>ONLINE <i /></strong></div>
          <div className="cb-visual-coordinate">SIGNAL 001<br />ORIGIN / UNKNOWN</div>
        </div>
        <div className="cb-hero-bottom"><span>SCROLL TO EXPLORE</span><span>AFTERMATH / SIGNAL 001</span><span>CB / 001</span></div>
      </section>

      <section className="cb-manifesto" id="about">
        <Reveal className="cb-manifesto-inner">
          <span className="cb-section-kicker">01 / THE MISSION</span>
          <h2>SECURITY IS NOT A SPECTATOR SPORT.</h2>
          <p>The digital world needs people who understand how it works — and what it takes to keep it safe. CyberBreach brings learning, practical challenges and exploration into one place, so you can move from curiosity to capability.</p>
        </Reveal>
        <div className="cb-manifesto-side"><span className="cb-manifesto-line" /><span>LEARN THE SYSTEM.<br />UNDERSTAND THE RISK.<br /><b>MAKE A DIFFERENCE.</b></span></div>
      </section>

      <section className="cb-manifesto cb-world-section" id="world">
        <Reveal className="cb-manifesto-inner">
          <span className="cb-section-kicker">02 / THE WORLD</span>
          <h2>THE PROTOCOL FRACTURED.<br /><em>CLOUDFALL REMAINED.</em></h2>
          <p>{cyberBreachWorld.protocol.summary}</p>
          <p>{cyberBreachWorld.breach.summary}</p>
          <p>{cyberBreachWorld.cloudfall.summary}</p>
          <p>{cyberBreachWorld.conflict}</p>
        </Reveal>
        <div className="cb-manifesto-side"><span className="cb-manifesto-line" /><span>THE PROTOCOL / ORDER.<br />THE BREACH / FRACTURE.<br /><b>CLOUDFALL / UNKNOWN.</b></span></div>
      </section>

      <section className="cb-platform-section" id="platform">
        <div className="cb-section-heading">
          <Reveal><span className="cb-section-kicker">03 / YOUR TRAINING ENVIRONMENT</span><h2>ONE PLATFORM.<br /><em>ENDLESS POSSIBILITIES.</em></h2></Reveal>
          <Reveal><p>From your first security concept to advanced practical challenges, every part of CyberBreach is designed to help you learn by understanding and doing.</p></Reveal>
        </div>
        <div className="cb-pillar-grid">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.number} className={"cb-pillar-wrap pillar-wrap-" + (index + 1)}>
                <article className="cb-pillar-card">
                  <div className="cb-pillar-top"><span>{pillar.number} / {pillar.tag}</span><Icon size={20} /></div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.copy}</p>
                  <span className="cb-pillar-line" />
                  <span className="cb-pillar-index">{pillar.number}</span>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="cb-cyro-section" id="cyro">
        <div className="cb-cyro-visual">
          <div className="cb-cyro-radar radar-a" /><div className="cb-cyro-radar radar-b" /><div className="cb-cyro-radar radar-c" />
          <CyroOrb className="cb-section-cyro" />
          <span className="cb-cyro-coordinate">AI GUIDE / INSTANCE 001</span>
        </div>
        <Reveal className="cb-cyro-copy">
          <span className="cb-section-kicker">04 / YOUR COMPANION</span>
          <h2>MEET <em>CYRO.</em></h2>
          <p className="cb-cyro-lede">A guide through the unknown.</p>
          <p>CYRO is the neutral intelligence guide for CyberBreach. It explains the world, helps you learn and supports your next step without choosing a faction or deciding which belief is true.</p>
          <div className="cb-cyro-status"><span className="cb-live-dot" /> CYRO INTELLIGENCE / READY</div>
          <button type="button" className="cb-text-link cb-text-button" onClick={() => { setCyroBriefing(null); setCyroOpen(true); }}>OPEN A CHANNEL WITH CYRO <ArrowUpRight size={15} /></button>
        </Reveal>
      </section>

      <section className="cb-guardians-section" id="guardians">
        <div className="cb-section-heading cb-guardian-heading">
          <Reveal><span className="cb-section-kicker">05 / THE THREE PATHS</span><h2>THREE GUARDIANS.<br /><em>ONE DECISION.</em></h2></Reveal>
          <Reveal><p>Three philosophies offer different answers to the same history. Choose the perspective that feels right for you. Your path shapes your story and guidance, never your access: every learning area remains open.</p></Reveal>
        </div>
        <div className="cb-guardian-grid">
          {guardians.map((guardian) => (
            <Reveal key={guardian.id} className={"cb-guardian-wrap cb-" + guardian.id}>
              <article className="cb-guardian-card">
                <div className="cb-guardian-card-top"><span>{guardian.number} / {guardian.faction}</span><span className="cb-guardian-status">AVAILABLE</span></div>
                <div className="cb-guardian-art" aria-hidden="true">
                  <div className="cb-guardian-halo" /><div className="cb-guardian-sigil"><i /><i /><b /></div>
                  <span className="cb-guardian-orbit orbit-x" /><span className="cb-guardian-orbit orbit-y" />
                </div>
                <span className="cb-guardian-title">{guardian.title}</span>
                <h3>{guardian.name}</h3>
                <strong className="cb-guardian-motto">{guardian.motto}</strong>
                <p>{guardian.copy}</p>
                <p className="cb-guardian-detail">{guardian.detail}</p>
                <Link to="/account?mode=sign-up" className="cb-guardian-link">DISCOVER THIS PATH <ArrowUpRight size={14} /></Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="cb-how-section">
        <Reveal><span className="cb-section-kicker">06 / HOW IT WORKS</span><h2>YOUR JOURNEY STARTS<br /><em>WITH ONE CHOICE.</em></h2></Reveal>
        <div className="cb-steps">
          <Reveal className="cb-step"><span>01</span><div><h3>CREATE YOUR ACCOUNT</h3><p>Join for free and create your learning identity.</p></div><ArrowRight size={18} /></Reveal>
          <Reveal className="cb-step"><span>02</span><div><h3>MEET THE GUARDIANS</h3><p>Choose a philosophy that inspires your journey.</p></div><ArrowRight size={18} /></Reveal>
          <Reveal className="cb-step"><span>03</span><div><h3>LEARN. PRACTISE. PROGRESS.</h3><p>Explore lessons, labs, challenges and new skills.</p></div><Sparkles size={18} /></Reveal>
        </div>
      </section>

      <section className="cb-collabcircle">
        <div className="cb-collab-mark"><Orbit size={30} /></div>
        <div><span className="cb-section-kicker">PART OF A BIGGER ECOSYSTEM</span><h2>BUILT BY <em>COLLABCIRCLE.</em></h2><p>CyberBreach is developed by CollabCircle — bringing a dedicated cybersecurity learning experience into a wider ecosystem built around collaboration and ideas.</p></div>
        <a href="https://collabcircleofficial.vercel.app/" target="_blank" rel="noopener noreferrer" className="cb-button cb-button-ghost">EXPLORE COLLABCIRCLE <ArrowUpRight size={15} /></a>
      </section>

      <section className="cb-final-cta">
        <div className="cb-final-glow" />
        <Reveal><span className="cb-section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>THE DIGITAL WORLD<br />IS WAITING FOR <em>YOU.</em></h2><p>Build your understanding. Challenge your assumptions. Discover your path.</p><Link to="/account?mode=sign-up" className="cb-button cb-button-primary">CREATE YOUR FREE ACCOUNT <ArrowRight size={16} /></Link></Reveal>
      </section>

      {cyroOpen && (
        <div className="cb-contact-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCyroOpen(false); }}>
          <section ref={contactPanelRef} tabIndex={-1} className="cb-contact-panel" role="dialog" aria-modal="true" aria-labelledby="cb-contact-title" aria-describedby="cb-contact-description">
            <button type="button" className="cb-contact-close" onClick={() => setCyroOpen(false)} aria-label="Close CYRO connection"><X size={18} /></button>
            <div className="cb-contact-topline"><span><i /> PUBLIC CHANNEL / 001</span><span>NO ACCOUNT REQUIRED</span></div>
            <div className="cb-contact-main">
              <div className="cb-contact-orb"><CyroOrb className="cb-contact-cyro" /></div>
              <div className="cb-contact-copy">
                <span className="cb-section-kicker">CYRO / FIRST CONTACT</span>
                <h2 id="cb-contact-title">{cyroBriefing ? "I'M LISTENING." : "SIGNAL RECEIVED."}</h2>
                <p id="cb-contact-description">{cyroBriefing ? "You asked. Here is what I can tell you." : "Hello, curious mind. I am CYRO — your neutral guide to CyberBreach. I can explain this world, show you what you can learn, or help you find your first step. Where should we begin?"}</p>
                {cyroBriefing ? (
                  <div className="cb-contact-response" aria-live="polite">
                    <span>{cyroBriefings.find((item) => item.id === cyroBriefing)?.label} / CYRO RESPONSE</span>
                    <p>{cyroBriefings.find((item) => item.id === cyroBriefing)?.response}</p>
                    <button type="button" className="cb-contact-back" onClick={() => setCyroBriefing(null)}><ArrowLeft size={14} /> ASK ANOTHER QUESTION</button>
                  </div>
                ) : (
                  <div className="cb-contact-questions">
                    {cyroBriefings.map((item) => (
                      <button type="button" key={item.id} onClick={() => setCyroBriefing(item.id)}><span>{item.question}</span><ArrowRight size={15} /></button>
                    ))}
                  </div>
                )}
                <div className="cb-contact-actions">
                  <Link to="/account?mode=sign-up" className="cb-button cb-button-primary" onClick={() => setCyroOpen(false)}>{cyroBriefing === "guardians" ? "CHOOSE MY GUARDIAN" : "ENTER CYBERBREACH"} <ArrowRight size={15} /></Link>
                  <button type="button" className="cb-contact-dismiss" onClick={() => setCyroOpen(false)}>I'LL EXPLORE A LITTLE MORE</button>
                </div>
              </div>
            </div>
            <div className="cb-contact-footer"><span>CYRO IS NEUTRAL / THE CHOICE IS YOURS</span><span>CYBERBREACH NETWORK</span></div>
          </section>
        </div>
      )}

      <footer className="cb-footer">
        <Link to="/" className="cb-brand"><span className="cb-brand-mark"><ShieldCheck size={19} /></span><span><strong>CYBERBREACH</strong><small>THINK · TEST · LEARN</small></span></Link>
        <div className="cb-footer-note">LEARN WITH PURPOSE. PRACTISE WITH PERMISSION.</div>
        <div className="cb-footer-links"><a href="https://collabcircleofficial.vercel.app/" target="_blank" rel="noopener noreferrer">COLLABCIRCLE <ArrowUpRight size={12} /></a><a href="https://github.com/Samstatix/CyberBreach" target="_blank" rel="noopener noreferrer"><Github size={13} /> GITHUB</a><Link to="/account?mode=sign-in">LOG IN</Link><Link to="/account?mode=sign-up">CREATE ACCOUNT</Link></div>
        <small className="cb-footer-copy">© {new Date().getFullYear()} CYBERBREACH · DEVELOPED BY COLLABCIRCLE</small>
      </footer>
    </main>
  );
}
