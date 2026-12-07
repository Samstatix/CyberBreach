import { useEffect, useMemo, useState } from "react";
import { ClipboardCopy, FileText } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { buildGuardianScenarioDebrief } from "./guardianScenarioDebrief";

type Props = { scenario: GuardianPerspectiveScenario };
type CopyStatus = "idle" | "copied" | "unavailable" | "failed";

export default function ScenarioDebriefExport({ scenario }: Props) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const report = useMemo(() => buildGuardianScenarioDebrief(scenario), [scenario]);

  useEffect(() => {
    setCopyStatus("idle");
  }, [scenario.id]);

  async function copyDebrief() {
    if (!navigator.clipboard?.writeText) {
      setCopyStatus("unavailable");
      return;
    }
    try {
      await navigator.clipboard.writeText(report);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section className="scenario-debrief-export" aria-labelledby="scenario-debrief-title">
      <div className="scenario-debrief-heading">
        <div><span className="eyebrow"><FileText size={13}/> 08 / CASE DEBRIEF</span><h3 id="scenario-debrief-title">Take the learning with you.</h3></div>
        <button type="button" onClick={() => void copyDebrief()}><ClipboardCopy size={13}/> COPY DEBRIEF</button>
      </div>
      <p>Generate a structured Markdown summary of this hypothetical scenario, its known facts, three Guardian perspectives, evidence boundaries and response trade-offs.</p>
      {copyStatus === "copied" && <p className="scenario-debrief-status success" role="status">Debrief copied. You can paste it into your own study notes.</p>}
      {copyStatus === "unavailable" && <p className="scenario-debrief-status" role="status">Clipboard access is unavailable in this browser. Open the preview below and copy the text manually.</p>}
      {copyStatus === "failed" && <p className="scenario-debrief-status" role="status">The browser did not allow clipboard access. Open the preview below and copy the text manually.</p>}
      <details className="scenario-debrief-preview">
        <summary>PREVIEW DEBRIEF</summary>
        <pre>{report}</pre>
      </details>
      <small>Generated in your browser. No learner answers, free-text notes or personal information are added to the report or sent to the server.</small>
    </section>
  );
}
