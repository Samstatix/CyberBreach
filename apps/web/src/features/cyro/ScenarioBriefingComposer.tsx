import { useEffect, useMemo, useState } from "react";
import { ClipboardCopy, FileText } from "lucide-react";
import { buildScenarioBriefing, type BriefingAudience } from "./scenarioBriefing";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

type Props = { scenario: GuardianPerspectiveScenario };
type CopyStatus = "idle" | "copied" | "unavailable" | "failed";

export default function ScenarioBriefingComposer({ scenario }: Props) {
  const [audience, setAudience] = useState<BriefingAudience>("technical");
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const briefing = useMemo(() => buildScenarioBriefing(scenario, audience), [scenario, audience]);

  useEffect(() => {
    setCopyStatus("idle");
  }, [scenario.id, audience]);

  async function copyBriefing() {
    if (!navigator.clipboard?.writeText) {
      setCopyStatus("unavailable");
      return;
    }
    try {
      await navigator.clipboard.writeText(briefing);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section className="scenario-briefing-composer" aria-labelledby="scenario-briefing-title">
      <div className="scenario-briefing-heading">
        <div><span className="eyebrow"><FileText size={13}/> 09 / STAKEHOLDER BRIEFING</span><h3 id="scenario-briefing-title">Explain the situation to the right audience.</h3></div>
        <button type="button" onClick={() => void copyBriefing()}><ClipboardCopy size={13}/> COPY UPDATE</button>
      </div>
      <p>Generate a concise update from the scenario evidence. Choose a technical audience for investigation detail or leadership for a shorter status summary.</p>
      <div className="scenario-briefing-audience" role="group" aria-label="Choose briefing audience">
        <button type="button" aria-pressed={audience === "technical"} className={audience === "technical" ? "active" : ""} onClick={() => setAudience("technical")}>TECHNICAL TEAM</button>
        <button type="button" aria-pressed={audience === "leadership"} className={audience === "leadership" ? "active" : ""} onClick={() => setAudience("leadership")}>LEADERSHIP</button>
      </div>
      {copyStatus === "copied" && <p className="scenario-briefing-status success" role="status">Briefing copied. You can paste it into your own study notes.</p>}
      {copyStatus === "unavailable" && <p className="scenario-briefing-status" role="status">Clipboard access is unavailable. Open the preview below and copy the text manually.</p>}
      {copyStatus === "failed" && <p className="scenario-briefing-status" role="status">The browser did not allow clipboard access. Open the preview below and copy the text manually.</p>}
      <details className="scenario-briefing-preview">
        <summary>PREVIEW BRIEFING</summary>
        <pre>{briefing}</pre>
      </details>
      <small>Generated locally from fictional scenario data. No learner answers, free-text notes or personal information are included or sent to the server.</small>
    </section>
  );
}
