import type { CSSProperties } from "react";
import { Compass, Crosshair, ShieldCheck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { guardianOrder, type CyberBreachFactionId } from "../story/cyberBreachLore";
import { getGuardianMentorLens, isGuardianMentorPath } from "./guardianMentorLenses";

const icons = {
  sentinel: ShieldCheck,
  phantom: Crosshair,
  rogue: Compass,
};

type Props = { preferredPath: CyberBreachFactionId | null };

export default function GuardianMentorSection({ preferredPath }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPath = searchParams.get("mentor");
  const activePath = isGuardianMentorPath(requestedPath) ? requestedPath : preferredPath ?? "sentinel";
  const lens = getGuardianMentorLens(activePath);
  const isSavedPath = preferredPath === activePath;

  function chooseLens(path: CyberBreachFactionId) {
    const next = new URLSearchParams(searchParams);
    next.set("mentor", path);
    setSearchParams(next, { replace: true });
  }

  function useSavedPath() {
    const next = new URLSearchParams(searchParams);
    next.delete("mentor");
    setSearchParams(next, { replace: true });
  }

  return (
    <section className="guardian-mentor-panel" aria-labelledby="guardian-mentor-title">
      <div className="adaptive-panel-heading">
        <div><span className="eyebrow">04 / GUARDIAN MENTOR LENSES</span><h2 id="guardian-mentor-title">Three ways to approach a problem.</h2></div>
        <span className="adaptive-account-state">{isSavedPath ? "YOUR SAVED PATH" : "TEMPORARY LENS"}</span>
      </div>
      <p className="adaptive-plan-summary">Each Guardian offers a different way to think through the same topic. Choose a lens for examples and reflection questions. This never changes your saved Guardian, seasonal membership or access to any learning area.</p>
      <div className="guardian-lens-picker" role="group" aria-label="Choose a Guardian teaching lens">
        {guardianOrder.map((guardian) => {
          const Icon = icons[guardian.id];
          return <button key={guardian.id} type="button" aria-pressed={activePath === guardian.id} className={activePath === guardian.id ? "active" : ""} style={{ "--guardian-accent": guardian.color } as CSSProperties} onClick={() => chooseLens(guardian.id)}>
            <Icon size={17}/><strong>{guardian.name}</strong><small>{guardian.title}</small>
          </button>;
        })}
      </div>
      <article className="guardian-lens-detail" style={{ "--guardian-accent": lens.color } as CSSProperties}>
        <div className="guardian-lens-kicker">{lens.faction} · {lens.role}</div>
        <h3>{lens.name} — {lens.title}</h3>
        <strong className="guardian-lens-motto">{lens.motto}</strong>
        <p>{lens.philosophy}</p>
        <p>{lens.learningApproach}</p>
        <div className="guardian-lens-questions">
          <span>REFLECTION QUESTIONS</span>
          <ol>{lens.reflectionQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
        </div>
        <div className="guardian-lens-practice">
          <span>PRACTICE PROMPT</span><p>{lens.practicePrompt}</p>
        </div>
        <div className="guardian-lens-boundary">
          <span>SAFETY BOUNDARY</span><p>{lens.boundary}</p>
        </div>
      </article>
      <div className="guardian-lens-footer">
        <p>{isSavedPath
          ? "This matches the Guardian you chose during onboarding."
          : preferredPath
            ? "This is a temporary teaching lens. Your saved Guardian remains " + getGuardianMentorLens(preferredPath).name + "."
            : "This is a temporary example lens. Choose a Guardian through onboarding to save a personal path."}
          {" "}CYRO's page suggestions now use the selected lens when you open the companion.</p>
        <div>{preferredPath && !isSavedPath && <button type="button" onClick={useSavedPath}>USE MY SAVED GUARDIAN</button>}<Link to="/factions">GUARDIAN HQ</Link></div>
      </div>
    </section>
  );
}
