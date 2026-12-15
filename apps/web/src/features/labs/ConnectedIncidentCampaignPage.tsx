import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  assessCampaignDetections,
  assessCampaignEvidence,
  assessCampaignResponse,
  buildConnectedIncidentReport,
  campaignResponseOptions,
  connectedIncidentCampaign,
  getConnectedIncidentAlerts,
  getConnectedIncidentCorrelations,
  getConnectedIncidentEvents,
  getConnectedIncidentProgress,
  type CampaignResponseActionId,
} from "./connectedIncidentCampaign";
import { detectionRules } from "./securityAutomationEngine";
import "../../styles/connectedIncidentCampaign.css";

type CampaignStep = "briefing" | "evidence" | "detection" | "response" | "report";
const steps: Array<{ id: CampaignStep; label: string; description: string }> = [
  { id: "briefing", label: "BRIEFING", description: "Understand the incident and scope" },
  { id: "evidence", label: "EVIDENCE", description: "Reconstruct the primary incident" },
  { id: "detection", label: "DETECTION", description: "Select relevant detection coverage" },
  { id: "response", label: "RESPONSE", description: "Plan proportionate containment" },
  { id: "report", label: "REPORT", description: "Prepare an analyst handover" },
];

function toggleSelection<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export default function ConnectedIncidentCampaignPage() {
  const [activeStep, setActiveStep] = useState<CampaignStep>("briefing");
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);
  const [selectedActions, setSelectedActions] = useState<CampaignResponseActionId[]>([]);
  const [analystNotes, setAnalystNotes] = useState("");
  const [confidence, setConfidence] = useState<"low" | "medium" | "high">("medium");
  const [reportDownloaded, setReportDownloaded] = useState(false);

  const events = useMemo(() => getConnectedIncidentEvents(), []);
  const correlations = useMemo(() => getConnectedIncidentCorrelations(), []);
  const alerts = useMemo(() => getConnectedIncidentAlerts(), []);
  const evidenceReview = useMemo(() => assessCampaignEvidence(selectedEvidence), [selectedEvidence]);
  const detectionReview = useMemo(() => assessCampaignDetections(selectedRules), [selectedRules]);
  const responseReview = useMemo(() => assessCampaignResponse(selectedActions), [selectedActions]);
  const progress = useMemo(() => getConnectedIncidentProgress({
    evidenceIds: selectedEvidence,
    detectionRuleIds: selectedRules,
    responseActionIds: selectedActions,
    analystNotes,
  }), [selectedEvidence, selectedRules, selectedActions, analystNotes]);
  const report = useMemo(() => buildConnectedIncidentReport({
    evidenceIds: selectedEvidence,
    detectionRuleIds: selectedRules,
    responseActionIds: selectedActions,
    analystNotes,
    confidence,
  }), [selectedEvidence, selectedRules, selectedActions, analystNotes, confidence]);

  const currentIndex = steps.findIndex((step) => step.id === activeStep);
  const active = steps[currentIndex]!;

  function goToStep(step: CampaignStep) {
    setActiveStep(step);
  }

  function resetCampaign() {
    setActiveStep("briefing");
    setSelectedEvidence([]);
    setSelectedRules([]);
    setSelectedActions([]);
    setAnalystNotes("");
    setConfidence("medium");
    setReportDownloaded(false);
  }

  function handleDownload() {
    downloadText("cyberbreach-operation-silent-ledger-report.md", report);
    setReportDownloaded(true);
  }

  return (
    <section className="section-page labs-page connected-campaign-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14} /> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CAMPAIGN 01 / CONNECTED INCIDENT RESPONSE</div>
      <div className="campaign-title-row">
        <div>
          <h1>{connectedIncidentCampaign.title}</h1>
          <p className="section-description">{connectedIncidentCampaign.organisation} · Blue-team investigation</p>
        </div>
        <span className="campaign-label">PRACTICE CAMPAIGN</span>
      </div>

      <div className="campaign-safety">
        <ShieldCheck size={18} />
        <div>
          <strong>Controlled browser simulation</strong>
          <p>{connectedIncidentCampaign.safety}</p>
        </div>
      </div>

      <div className="campaign-progress-panel">
        <div className="campaign-progress-copy">
          <div>
            <strong>Campaign assessment</strong>
            <span>{progress.complete ? "All campaign objectives met" : "Complete the investigation, detection, response and report stages"}</span>
          </div>
          <strong>{progress.score}%</strong>
        </div>
        <div className="campaign-progress-track"><span style={{ width: progress.score + "%" }} /></div>
        <div className="campaign-score-grid">
          <div><span>EVIDENCE</span><strong>{progress.evidence.score}%</strong></div>
          <div><span>DETECTION</span><strong>{progress.detections.score}%</strong></div>
          <div><span>RESPONSE</span><strong>{progress.response.score}%</strong></div>
          <div><span>REPORT</span><strong>{progress.reportReady ? "READY" : "INCOMPLETE"}</strong></div>
        </div>
      </div>

      <nav className="campaign-step-nav" aria-label="Campaign stages">
        {steps.map((step, index) => {
          const selected = activeStep === step.id;
          const done = index === 0
            ? true
            : index === 1 ? evidenceReview.complete
            : index === 2 ? detectionReview.complete
            : index === 3 ? responseReview.complete
            : progress.reportReady;
          return (
            <button
              key={step.id}
              type="button"
              className={selected ? "active" : ""}
              aria-current={selected ? "step" : undefined}
              onClick={() => goToStep(step.id)}
            >
              <span className="campaign-step-number">{done ? <CheckCircle2 size={15} /> : String(index + 1).padStart(2, "0")}</span>
              <span><strong>{step.label}</strong><small>{step.description}</small></span>
            </button>
          );
        })}
      </nav>

      <div className="campaign-workspace">
        <div className="campaign-workspace-heading">
          <div>
            <div className="eyebrow">STAGE {String(currentIndex + 1).padStart(2, "0")} / 05</div>
            <h2>{active.label}</h2>
            <p>{active.description}</p>
          </div>
          <button className="campaign-reset-button" type="button" onClick={resetCampaign}><RotateCcw size={13} /> RESET</button>
        </div>

        {activeStep === "briefing" && (
          <div className="campaign-briefing">
            <article className="campaign-panel">
              <div className="eyebrow">INCIDENT BRIEF</div>
              <h3>Unusual identity activity followed by cloud data access</h3>
              <p>{connectedIncidentCampaign.brief}</p>
              <div className="campaign-facts">
                <div><span>ORGANISATION</span><strong>{connectedIncidentCampaign.organisation}</strong></div>
                <div><span>PRIMARY IDENTITY</span><strong>a.rahman · unconfirmed</strong></div>
                <div><span>INITIAL ALERT</span><strong>30 Nov 2026 · 08:02 UTC</strong></div>
                <div><span>SEVERITY</span><strong>Potentially critical · validate scope</strong></div>
              </div>
            </article>
            <article className="campaign-panel">
              <div className="eyebrow">YOUR OBJECTIVES</div>
              <ol className="campaign-objectives">
                <li>Reconstruct the primary identity, endpoint and cloud activity.</li>
                <li>Separate the main incident from unrelated suspicious activity and benign events.</li>
                <li>Select detections that cover the observed activity.</li>
                <li>Plan evidence-preserving and proportionate containment.</li>
                <li>Prepare a report that distinguishes facts, hypotheses and unknowns.</li>
              </ol>
            </article>
          </div>
        )}

        {activeStep === "evidence" && (
          <div className="campaign-evidence-stage">
            <div className="campaign-instruction">
              <strong>Task: identify the six events that form the primary identity-compromise chain.</strong>
              <p>There are other suspicious events in the same time window. Do not automatically merge separate users or hosts into this incident. Select the records you can defend with evidence.</p>
            </div>
            <div className="campaign-correlation-grid">
              {correlations.map((row) => (
                <article className="campaign-correlation-card" key={row.user}>
                  <span className={"campaign-risk " + row.risk}>{row.risk.toUpperCase()} CORRELATION</span>
                  <strong>{row.user}</strong>
                  <span>{row.events.length} events · {row.sources.join(" / ")}</span>
                  <small>{row.hosts.join(", ")}</small>
                </article>
              ))}
            </div>
            <div className="campaign-event-list">
              {events.map((event) => (
                <label className={"campaign-event-row " + (selectedEvidence.includes(event.id) ? "selected" : "")} key={event.id}>
                  <input
                    type="checkbox"
                    checked={selectedEvidence.includes(event.id)}
                    onChange={() => { setReportDownloaded(false); setSelectedEvidence((current) => toggleSelection(current, event.id)); }}
                  />
                  <span className="campaign-event-time">{new Date(event.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" })}</span>
                  <span className="campaign-event-main">
                    <strong>{event.id} · {event.event.replaceAll("_", " ")}</strong>
                    <small>{event.source.toUpperCase()} · {event.host} · {event.user}</small>
                    <span>{event.detail}</span>
                  </span>
                  <span className="campaign-event-mitre">{event.mitre}</span>
                </label>
              ))}
            </div>
            <div className="campaign-review-row">
              <span>{evidenceReview.matchedCount}/6 primary records selected</span>
              <strong>{evidenceReview.score}%</strong>
            </div>
            {evidenceReview.complete && <p className="campaign-feedback success"><CheckCircle2 size={15} /> Correct. The primary chain spans identity, endpoint and cloud telemetry.</p>}
            {!evidenceReview.complete && selectedEvidence.length > 0 && <p className="campaign-feedback">Review the identity, host, timestamps and event sequence. Unrelated selections reduce evidence precision.</p>}
          </div>
        )}

        {activeStep === "detection" && (
          <div className="campaign-detection-stage">
            <div className="campaign-instruction">
              <strong>Task: choose detection coverage for the primary incident.</strong>
              <p>Use the event correlation and detection descriptions. Select the rules that cover the observed authentication, endpoint and cloud behaviours. Avoid unrelated service-account rules.</p>
            </div>
            <div className="campaign-alert-summary">
              <div><span>PRIMARY IDENTITY ALERTS</span><strong>{alerts.length}</strong></div>
              <div><span>EVENTS IN STREAM</span><strong>{events.length}</strong></div>
              <div><span>AVAILABLE RULES</span><strong>{detectionRules.length}</strong></div>
            </div>
            <div className="campaign-rule-list">
              {detectionRules.map((rule) => (
                <label className={"campaign-rule-card " + (selectedRules.includes(rule.id) ? "selected" : "")} key={rule.id}>
                  <input
                    type="checkbox"
                    checked={selectedRules.includes(rule.id)}
                    onChange={() => { setReportDownloaded(false); setSelectedRules((current) => toggleSelection(current, rule.id)); }}
                  />
                  <span className="campaign-rule-copy">
                    <strong>{rule.id} · {rule.name}</strong>
                    <span>{rule.description}</span>
                    <small>{rule.severity.toUpperCase()} · MITRE ATT&CK {rule.mitre}</small>
                  </span>
                </label>
              ))}
            </div>
            <div className="campaign-review-row">
              <span>{detectionReview.matchedCount}/5 relevant rules selected</span>
              <strong>{detectionReview.score}%</strong>
            </div>
            {detectionReview.complete && <p className="campaign-feedback success"><CheckCircle2 size={15} /> Detection coverage selected for the primary identity chain.</p>}
          </div>
        )}

        {activeStep === "response" && (
          <div className="campaign-response-stage">
            <div className="campaign-instruction">
              <strong>Task: plan an evidence-preserving response.</strong>
              <p>Select actions that address the suspected identity, endpoint and cloud credential. Consider business impact, evidence preservation and approval. Broad or destructive actions are penalised.</p>
            </div>
            <div className="campaign-response-list">
              {campaignResponseOptions.map((action) => (
                <label className={"campaign-response-card " + action.category + (selectedActions.includes(action.id) ? " selected" : "")} key={action.id}>
                  <input
                    type="checkbox"
                    checked={selectedActions.includes(action.id)}
                    onChange={() => { setReportDownloaded(false); setSelectedActions((current) => toggleSelection(current, action.id)); }}
                  />
                  <span>
                    <strong>{action.label}</strong>
                    <small>{action.description}</small>
                    <em>{action.category === "unsafe" ? "DISPROPORTIONATE / UNSAFE" : action.category.toUpperCase()}</em>
                  </span>
                </label>
              ))}
            </div>
            <div className="campaign-review-row">
              <span>{selectedActions.length} response decisions selected</span>
              <strong>{responseReview.score}%</strong>
            </div>
            {responseReview.complete && <p className="campaign-feedback success"><CheckCircle2 size={15} /> Proportionate response plan. Evidence preservation is included before containment.</p>}
            {responseReview.unsafeSelected.length > 0 && <p className="campaign-feedback warning"><ShieldAlert size={15} /> Reconsider destructive or overbroad actions. Preserve evidence and contain only the confirmed scope.</p>}
          </div>
        )}

        {activeStep === "report" && (
          <div className="campaign-report-stage">
            <div className="campaign-instruction">
              <strong>Task: prepare a defensible analyst handover.</strong>
              <p>Record your reasoning. Distinguish observed facts from hypotheses and do not claim that data theft or attribution is confirmed unless the evidence supports it.</p>
            </div>
            <div className="campaign-report-fields">
              <label>
                Assessment confidence
                <select value={confidence} onChange={(event) => { setReportDownloaded(false); setConfidence(event.target.value as "low" | "medium" | "high"); }}>
                  <option value="low">Low — evidence is incomplete</option>
                  <option value="medium">Medium — multiple sources corroborate activity</option>
                  <option value="high">High — strong corroboration, limited unresolved gaps</option>
                </select>
              </label>
              <label>
                Analyst notes and rationale
                <textarea
                  value={analystNotes}
                  onChange={(event) => { setReportDownloaded(false); setAnalystNotes(event.target.value); }}
                  rows={5}
                  placeholder="Summarise what happened, cite evidence IDs, explain uncertainty, record business impact and justify your proposed response…"
                />
                <small>{analystNotes.trim().length}/40 minimum characters for report readiness</small>
              </label>
            </div>
            <div className="campaign-report-preview">
              <div className="campaign-report-preview-head"><FileText size={16} /><strong>REPORT PREVIEW</strong></div>
              <pre>{report}</pre>
            </div>
            <div className="campaign-report-actions">
              <button type="button" className="primary-button" onClick={handleDownload}><Download size={14} /> DOWNLOAD REPORT</button>
              {reportDownloaded && <span className="campaign-feedback success"><CheckCircle2 size={14} /> Report downloaded to your device.</span>}
            </div>
            {progress.complete ? (
              <div className="campaign-completion">
                <CheckCircle2 size={20} />
                <div><strong>Campaign objectives met.</strong><p>You completed the evidence, detection, response and reporting tasks. This is a practice assessment, not a certification or leaderboard result.</p></div>
              </div>
            ) : (
              <div className="campaign-feedback">Complete the evidence, detection and response stages and add your analyst rationale before treating the report as ready.</div>
            )}
          </div>
        )}
      </div>

      <div className="campaign-footer-nav">
        <button type="button" className="secondary-button" disabled={currentIndex === 0} onClick={() => setActiveStep(steps[currentIndex - 1]?.id ?? "briefing")}>
          <ArrowLeft size={14} /> PREVIOUS
        </button>
        <span>{currentIndex + 1} OF {steps.length}</span>
        <button type="button" className="primary-button" disabled={currentIndex === steps.length - 1} onClick={() => setActiveStep(steps[currentIndex + 1]?.id ?? "report")}>
          NEXT STAGE <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}
