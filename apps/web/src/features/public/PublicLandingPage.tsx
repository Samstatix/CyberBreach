import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Crosshair, Flag,
  FlaskConical, Github, Orbit, ShieldCheck, Sparkles, Terminal, Users,
} from "lucide-react";
import CyroOrb from "../../components/cyro/CyroOrb";

const pillars = [
  { number: "01", title: "Cyber Academy", copy: "Build strong foundations with structured lessons, clear explanations and guided learning paths.", icon: BookOpen, tag: "LEARN" },
  { number: "02", title: "CTF Arena", copy: "Put your reasoning to work with original challenges, verified flags and competitive events.", icon: Flag, tag: "CHALLENGE" },
  { number: "03", title: "Cyber Labs", copy: "Practise in controlled browser-based environments, guided simulations and safe workbenches.", icon: FlaskConical, tag: "PRACTISE" },
  { number: "04", title: "Operations", copy: "Investigate scenarios, respond to incidents and make decisions with evidence.", icon: Crosshair, tag: "OPERATE" },
  { number: "05", title: "Community", copy: "Learn alongside other curious minds, share knowledge and take part in competitions.", icon: Users, tag: "CONNECT" },
  { number: "06", title: "AI Security Research", copy: "Explore prompt injection, agent security and the evolving frontier of digital safety.", icon: Terminal, tag: "DISCOVER" },
];

const guardians = [
  {
    id: "sentinel", number: "01", faction: "SENTINEL", name: "AEGIS", title: "THE SHIELDBEARER",
    motto: "PROTECT WHAT MATTERS.", copy: "Defend systems. Read the evidence. Build resilience.",
    detail: "For disciplined minds drawn to defensive security, threat hunting, incident response and digital forensics.",
  },
  {
    id: "phantom", number: "02", faction: "PHANTOM", name: "VEX", title: "THE INFILTRATOR",
    motto: "QUESTION WHAT EXISTS.", copy: "Challenge assumptions. Find weaknesses. Prove it safely.",
    detail: "For curious minds interested in ethical hacking, authorised testing, vulnerability research and CTF challenges.",
  },
  {
    id: "rogue", number: "03", faction: "ROGUE", name: "NOVA", title: "THE WAYFINDER",
    motto: "EXPLORE THE UNKNOWN.", copy: "Follow curiosity. Cross disciplines. Find your own route.",
    detail: "For independent thinkers who want to explore AI security, emerging technologies and their own learning paths.",
  },
];

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={"cb-reveal " + className}>{children}</div>;
}

export default function PublicLandingPage() {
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
        <nav className="cb-nav-links" aria-label="Public navigation">
          <a href="#platform">PLATFORM</a>
          <a href="#cyro">CYRO</a>
          <a href="#guardians">GUARDIANS</a>
          <a href="#about">ABOUT</a>
        </nav>
        <div className="cb-nav-actions">
          <Link to="/account?mode=sign-in" className="cb-login">LOG IN</Link>
          <Link to="/account?mode=sign-up" className="cb-nav-cta">CREATE ACCOUNT <ArrowUpRight size={14} /></Link>
        </div>
      </header>

      <section className="cb-hero">
        <div className="cb-hero-grid" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => <i key={index} className={"cb-particle particle-" + (index + 1)} />)}
        </div>
        <div className="cb-hero-scan" aria-hidden="true" />
        <div className="cb-hero-copy">
          <div className="cb-eyebrow"><span className="cb-live-dot" /> CYBERSECURITY LEARNING, BUILT FOR THE CURIOUS</div>
          <h1>THE DIGITAL WORLD<br />IS YOUR <em>PLAYGROUND.</em></h1>
          <p className="cb-hero-lede">Learn cybersecurity. Put your skills to the test.</p>
          <p className="cb-hero-description">Explore the systems behind our connected world. Learn how to protect them, investigate weaknesses and build the skills to make a difference.</p>
          <div className="cb-hero-actions">
            <Link to="/account?mode=sign-up" className="cb-button cb-button-primary">START YOUR JOURNEY <ArrowRight size={16} /></Link>
            <a href="#platform" className="cb-button cb-button-ghost">EXPLORE THE PLATFORM <ArrowDown size={15} /></a>
          </div>
          <div className="cb-hero-proof"><span><i /> FREE TO JOIN</span><span><i /> LEARN AT YOUR PACE</span><span><i /> PRACTISE WITH PERMISSION</span></div>
        </div>
        <div className="cb-hero-visual">
          <div className="cb-visual-orbit orbit-one" />
          <div className="cb-visual-orbit orbit-two" />
          <div className="cb-visual-cross cross-one" />
          <div className="cb-visual-cross cross-two" />
          <CyroOrb className="cb-hero-cyro" />
          <div className="cb-floating-label label-left"><span>01 / INTELLIGENCE</span><strong>ONLINE</strong></div>
          <div className="cb-floating-label label-right"><span>CYRO CORE</span><strong>STABLE <i /></strong></div>
          <div className="cb-visual-coordinate">23°48' N&nbsp;&nbsp; 90°24' E<br />CB / NETWORK NODE 001</div>
        </div>
        <div className="cb-hero-bottom"><span>SCROLL TO EXPLORE</span><span>EST. IN THE AFTERMATH OF THE BREACH</span><span>CB / 001</span></div>
      </section>

      <section className="cb-manifesto" id="about">
        <Reveal className="cb-manifesto-inner">
          <span className="cb-section-kicker">01 / THE MISSION</span>
          <h2>SECURITY IS NOT A SPECTATOR SPORT.</h2>
          <p>The digital world needs people who understand how it works — and what it takes to keep it safe. CyberBreach brings learning, practical challenges and exploration into one place, so you can move from curiosity to capability.</p>
        </Reveal>
        <div className="cb-manifesto-side"><span className="cb-manifesto-line" /><span>LEARN THE SYSTEM.<br />UNDERSTAND THE RISK.<br /><b>MAKE A DIFFERENCE.</b></span></div>
      </section>

      <section className="cb-platform-section" id="platform">
        <div className="cb-section-heading">
          <Reveal><span className="cb-section-kicker">02 / YOUR TRAINING ENVIRONMENT</span><h2>ONE PLATFORM.<br /><em>ENDLESS POSSIBILITIES.</em></h2></Reveal>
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
          <span className="cb-section-kicker">03 / YOUR COMPANION</span>
          <h2>MEET <em>CYRO.</em></h2>
          <p className="cb-cyro-lede">A guide through the unknown.</p>
          <p>Cybersecurity can feel overwhelming when you are starting out. CYRO helps you navigate the platform, understand difficult ideas and find a useful next step.</p>
          <div className="cb-cyro-status"><span className="cb-live-dot" /> CYRO INTELLIGENCE / READY</div>
          <Link to="/account?mode=sign-up" className="cb-text-link">MEET YOUR GUIDE <ArrowUpRight size={15} /></Link>
        </Reveal>
      </section>

      <section className="cb-guardians-section" id="guardians">
        <div className="cb-section-heading cb-guardian-heading">
          <Reveal><span className="cb-section-kicker">04 / THE THREE PATHS</span><h2>THREE GUARDIANS.<br /><em>ONE DECISION.</em></h2></Reveal>
          <Reveal><p>Three philosophies shape the CyberBreach universe. Discover the approach that feels right for you. Your choice guides your experience — it never limits what you can learn.</p></Reveal>
        </div>
        <div className="cb-guardian-grid">
          {guardians.map((guardian, index) => (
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
        <Reveal><span className="cb-section-kicker">05 / HOW IT WORKS</span><h2>YOUR JOURNEY STARTS<br /><em>WITH ONE CHOICE.</em></h2></Reveal>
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

      <footer className="cb-footer">
        <Link to="/" className="cb-brand"><span className="cb-brand-mark"><ShieldCheck size={19} /></span><span><strong>CYBERBREACH</strong><small>THINK · TEST · LEARN</small></span></Link>
        <div className="cb-footer-note">LEARN WITH PURPOSE. PRACTISE WITH PERMISSION.</div>
        <div className="cb-footer-links"><a href="https://collabcircleofficial.vercel.app/" target="_blank" rel="noopener noreferrer">COLLABCIRCLE <ArrowUpRight size={12} /></a><a href="https://github.com/Samstatix/CyberBreach" target="_blank" rel="noopener noreferrer"><Github size={13} /> GITHUB</a><Link to="/account?mode=sign-in">LOG IN</Link><Link to="/account?mode=sign-up">CREATE ACCOUNT</Link></div>
        <small className="cb-footer-copy">© {new Date().getFullYear()} CYBERBREACH · DEVELOPED BY COLLABCIRCLE</small>
      </footer>
    </main>
  );
}
