import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  assignIncident, attachIncidentEvidence, createIncidentFromAlert, recordResponseDecision,
  reviewIncident, transitionIncident, type IncidentStatus, type ResponseAction, type SocIncident,
} from "./socIncidentCommandEngine";

const sampleAlerts = [
  { id: "ALT-204", title: "Unusual privileged sign-in", severity: "high" as const, confidence: "medium" as const, assetId: "identity-tenant-01", assetCriticality: "critical" as const, observedAt: "2026-12-22T10:00:00.000Z" },
  { id: "ALT-205", title: "Repeated endpoint policy changes", severity: "medium" as const, confidence: "high" as const, assetId: "endpoint-fin-07", assetCriticality: "high" as const, observedAt: "2026-12-22T10:12:00.000Z" },
  { id: "ALT-206", title: "Unusual outbound DNS pattern", severity: "critical" as const, confidence: "medium" as const, assetId: "workstation-rd-03", assetCriticality: "high" as const, observedAt: "2026-12-22T10:18:00.000Z" },
];

const evidenceOptions = [
  { id: "EV-ID-44", source: "Identity audit", observedAt: "2026-12-22T10:20:00.000Z" },
  { id: "EV-EDR-18", source: "Endpoint telemetry", observedAt: "2026-12-22T10:21:00.000Z" },
  { id: "EV-DNS-09", source: "DNS resolver logs", observedAt: "2026-12-22T10:22:00.000Z" },
  { id: "EV-CHANGE-03", source: "Change management record", observedAt: "2026-12-22T10:23:00.000Z" },
];

const statusLabel: Record<IncidentStatus, string> = {
  triage: "Triage", investigating: "Investigating", contained: "Contained", monitoring: "Monitoring", resolved: "Resolved",
};

function nextStates(status: IncidentStatus): IncidentStatus[] {
  if (status === "triage") return ["investigating"];
  if (status === "investigating") return ["contained", "monitoring"];
  if (status === "contained") return ["monitoring", "investigating"];
  if (status === "monitoring") return ["investigating", "resolved"];
  return [];
}

export default function SocIncidentCommandPage() {
  const [incident, setIncident] = useState<SocIncident | null>(null);
  const [analyst, setAnalyst] = useState("analyst-01");
  const [rationale, setRationale] = useState("");
  const [action, setAction] = useState<ResponseAction>("preserve_evidence");
  const [message, setMessage] = useState("Select a synthetic alert to open an incident. All actions are simulated and remain in this browser session.");
  const [counter, setCounter] = useState(1);
  const review = useMemo(() => incident ? reviewIncident(incident) : null, [incident]);

  const run = (operation: () => SocIncident) => {
    try { setIncident(operation()); setMessage("Incident updated. Review the event history and rubric."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "The operation could not be completed."); }
  };

  const openAlert = (alert: typeof sampleAlerts[number]) => {
    const id = "INC-" + String(counter).padStart(3, "0");
    setIncident(createIncidentFromAlert(alert, id, new Date().toISOString()));
    setCounter(value => value + 1);
    setRationale("");
    setMessage("Practice incident " + id + " created. No real system has been contacted.");
  };

  const downloadReport = () => {
    if (!incident || !review) return;
    const report = { generatedAt: new Date().toISOString(), practiceOnly: true, incident, review };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = incident.id.toLowerCase() + "-practice-report.json";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };

  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
    <div className="eyebrow">CYBERBREACH / SOC OPERATIONS / PHASE 13</div>
    <h1>SOC Incident Command</h1>
    <p className="section-description">Turn a synthetic alert into an evidence-backed incident. Assign ownership, preserve evidence, document a proportionate response and review the case before closure.</p>
    <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> These records are fictional and stored only in this page session. Response labels do not isolate devices, disable accounts, block traffic or contact production systems. No XP or competitive points are awarded.</div>

    <div className="workbench-control-card">
      <div className="eyebrow">ALERT INTAKE</div>
      <h2>Open an incident from an alert</h2>
      <div className="workbench-grid">
        {sampleAlerts.map(alert => <article className="workbench-result-card" key={alert.id}>
          <div className="eyebrow">{alert.id} · {alert.severity.toUpperCase()}</div>
          <h3>{alert.title}</h3>
          <p>Asset: {alert.assetId}</p>
          <p>Criticality: {alert.assetCriticality} · Confidence: {alert.confidence}</p>
          <button type="button" className="secondary-button" onClick={() => openAlert(alert)}>OPEN PRACTICE INCIDENT</button>
        </article>)}
      </div>
    </div>

    {!incident ? <div className="workbench-control-card"><h2>Incident workspace</h2><p>Choose an alert above to begin a case.</p></div> : <>
      <div className="workbench-control-card">
        <div className="eyebrow">{incident.id} / INCIDENT WORKSPACE</div>
        <h2>{incident.title}</h2>
        <p><strong>{incident.severity.toUpperCase()}</strong> · Confidence: {incident.confidence} · Asset: {incident.assetId}</p>
        <p>Status: <strong>{statusLabel[incident.status]}</strong> · Owner: <strong>{incident.assignedTo ?? "Unassigned"}</strong></p>
        <div className="guided-exercise">
          <label>Assign analyst
            <input value={analyst} maxLength={120} onChange={event => setAnalyst(event.target.value)} />
          </label>
          <button type="button" className="secondary-button" onClick={() => run(() => assignIncident(incident, analyst, new Date().toISOString()))}>ASSIGN OWNER</button>
        </div>
        <div className="guided-exercise">
          <h3>Incident lifecycle</h3>
          <p>Only valid state transitions are available. Resolution requires evidence.</p>
          {nextStates(incident.status).map(next => <button key={next} type="button" className="secondary-button" onClick={() => run(() => transitionIncident(incident, next, new Date().toISOString(), "Analyst recorded a practice lifecycle decision"))}>MOVE TO {statusLabel[next].toUpperCase()}</button>)}
        </div>
      </div>

      <div className="workbench-grid">
        <div className="workbench-control-card">
          <h2>Evidence register</h2>
          <p>Attach records from distinct synthetic sources. A reference is not proof of compromise by itself.</p>
          {evidenceOptions.map(item => {
            const attached = incident.evidence.some(evidence => evidence.id === item.id);
            return <div className="guided-exercise" key={item.id}>
              <strong>{item.id}</strong><p>{item.source}</p>
              <button type="button" className="secondary-button" disabled={attached || incident.status === "resolved"} onClick={() => run(() => attachIncidentEvidence(incident, item))}>{attached ? "ATTACHED" : "ATTACH EVIDENCE"}</button>
            </div>;
          })}
          <h3>Attached evidence ({incident.evidence.length})</h3>
          <ul>{incident.evidence.map(item => <li key={item.id}>{item.id} · {item.source} · {item.observedAt}</li>)}</ul>
        </div>
        <div className="workbench-control-card">
          <h2>Response decision log</h2>
          <label>Decision
            <select value={action} onChange={event => setAction(event.target.value as ResponseAction)}>
              <option value="preserve_evidence">Preserve evidence</option>
              <option value="monitor">Monitor activity</option>
              <option value="restrict_access">Recommend restricting access</option>
              <option value="isolate_asset">Recommend asset isolation</option>
              <option value="disable_identity">Recommend disabling identity</option>
              <option value="close_as_benign">Recommend benign closure</option>
            </select>
          </label>
          <label>Analyst rationale (minimum 40 characters for review)
            <textarea rows={5} maxLength={1000} value={rationale} onChange={event => setRationale(event.target.value)} placeholder="Explain the evidence, proportionality, business impact and remaining uncertainty."/>
          </label>
          <p>Each decision will cite all currently attached evidence records.</p>
          <button type="button" className="secondary-button" disabled={!incident.evidence.length || incident.status === "resolved"} onClick={() => {
            const decisionId = incident.id + "-DEC-" + String(incident.decisions.length + 1);
            run(() => recordResponseDecision(incident, { id: decisionId, action, rationale, evidenceIds: incident.evidence.map(item => item.id), recordedAt: new Date().toISOString() }));
            setRationale("");
          }}>RECORD EVIDENCE-BACKED DECISION</button>
          <h3>Recorded decisions ({incident.decisions.length})</h3>
          <ol>{incident.decisions.map(item => <li key={item.id}><strong>{item.action}</strong> — {item.rationale}<p>Evidence: {item.evidenceIds.join(", ")}</p></li>)}</ol>
        </div>
      </div>

      {review && <div className="workbench-control-card">
        <div className="eyebrow">QUALITY REVIEW / EDUCATIONAL RUBRIC</div>
        <h2>Incident review: {review.score}/100</h2>
        <p>This score measures completion of the practice checklist, not real-world competence or incident severity.</p>
        <ul>{review.checks.map(check => <li key={check.id}><strong>{check.passed ? "PASS" : "NEEDS WORK"} — {check.label}:</strong> {check.feedback}</li>)}</ul>
        <button type="button" className="secondary-button" onClick={downloadReport}>EXPORT PRACTICE INCIDENT REPORT</button>
      </div>}

      <div className="workbench-control-card">
        <h2>Audit event history</h2>
        <ol>{incident.events.map(item => <li key={item.id}><strong>{item.type}</strong> · {item.at} — {item.summary}</li>)}</ol>
      </div>
    </>}
    <p role="status" aria-live="polite">{message}</p>
  </section>;
}
