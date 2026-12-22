import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { correlateAlerts, type CorrelationAlert } from "./alertCorrelationEngine";

const fixtures: CorrelationAlert[] = [
  { id: "ALT-301", ruleId: "ID-014", title: "Privileged sign-in outside baseline", severity: "high", confidence: "medium", assetId: "identity-tenant-01", actorId: "user-admin-04", source: "Identity audit", observedAt: "2026-12-22T09:00:00.000Z" },
  { id: "ALT-302", ruleId: "EDR-008", title: "New process tree on managed endpoint", severity: "high", confidence: "high", assetId: "endpoint-fin-07", actorId: "user-admin-04", source: "Endpoint telemetry", observedAt: "2026-12-22T09:08:00.000Z" },
  { id: "ALT-303", ruleId: "IAM-021", title: "Role membership changed", severity: "critical", confidence: "medium", assetId: "identity-tenant-01", actorId: "user-admin-04", source: "Cloud identity", observedAt: "2026-12-22T09:14:00.000Z" },
  { id: "ALT-304", ruleId: "DNS-003", title: "Unusual DNS request volume", severity: "medium", confidence: "medium", assetId: "endpoint-fin-07", actorId: null, source: "DNS resolver", observedAt: "2026-12-22T09:20:00.000Z" },
  { id: "ALT-305", ruleId: "MAIL-006", title: "Mailbox forwarding rule created", severity: "high", confidence: "low", assetId: "mailbox-ops-02", actorId: "user-ops-02", source: "Email audit", observedAt: "2026-12-22T09:11:00.000Z" },
  { id: "ALT-306", ruleId: "VULN-011", title: "Critical asset vulnerability detected", severity: "critical", confidence: "high", assetId: "server-web-03", actorId: null, source: "Vulnerability scanner", observedAt: "2026-12-22T09:30:00.000Z" },
  { id: "ALT-307", ruleId: "EDR-002", title: "Endpoint protection service stopped", severity: "high", confidence: "high", assetId: "server-web-03", actorId: null, source: "Endpoint telemetry", observedAt: "2026-12-22T09:42:00.000Z" },
];

export default function AlertCorrelationPage() {
  const [windowMinutes, setWindowMinutes] = useState(30);
  const [selected, setSelected] = useState<string | null>(null);
  const result = useMemo(() => correlateAlerts(fixtures, windowMinutes), [windowMinutes]);
  const active = result.clusters.find(item => item.id === selected) ?? result.clusters[0] ?? null;
  const severityClass = (severity: string) => "alert-severity alert-severity-" + severity;
  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
    <div className="eyebrow">CYBERBREACH / SOC OPERATIONS / PHASE 14</div>
    <h1>Alert Correlation & Triage</h1>
    <p className="section-description">Review a synthetic alert queue, discover shared-entity relationships and prioritize investigation leads. Every relationship is explainable and every cluster remains subject to analyst validation.</p>
    <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> Synthetic alert metadata is used. Correlation does not prove common cause, compromise or attacker intent. The priority score is a training heuristic, not a risk probability.</div>
    <div className="workbench-control-card">
      <div className="eyebrow">CORRELATION CONTROLS</div>
      <h2>Time window</h2>
      <label>Pairwise event window
        <select value={windowMinutes} onChange={event => { setWindowMinutes(Number(event.target.value)); setSelected(null); }}>
          <option value={10}>10 minutes</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option><option value={120}>2 hours</option>
        </select>
      </label>
      <div className="workbench-grid">
        <div className="workbench-output"><small>ALERTS REVIEWED</small><strong>{result.summary.alertsReviewed}</strong></div>
        <div className="workbench-output"><small>CLUSTERS FOUND</small><strong>{result.summary.clustersFound}</strong></div>
        <div className="workbench-output"><small>CORRELATED ALERTS</small><strong>{result.summary.correlatedAlerts}</strong></div>
        <div className="workbench-output"><small>INDEPENDENT SOURCES</small><strong>{result.summary.independentSources}</strong></div>
      </div>
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card">
        <div className="eyebrow">CORRELATED INVESTIGATION LEADS</div>
        <h2>Clusters ({result.clusters.length})</h2>
        {result.clusters.length === 0 ? <p>No alerts met the selected correlation rules.</p> : result.clusters.map(cluster => <button type="button" key={cluster.id} className="workbench-control-card" aria-pressed={active?.id === cluster.id} onClick={() => setSelected(cluster.id)} style={{ width: "100%", textAlign: "left", cursor: "pointer" }}>
          <div className="eyebrow">{cluster.priorityBand.toUpperCase()} PRIORITY · {cluster.alertIds.length} ALERTS</div>
          <h3>{cluster.id}</h3>
          <p>{cluster.highestSeverity.toUpperCase()} severity · {cluster.sourceCount} sources · {cluster.ruleCount} rules</p>
          <p>Practice priority: {cluster.priorityScore}/100</p>
        </button>)}
      </div>
      <div className="workbench-control-card">
        <div className="eyebrow">ALERT QUEUE</div>
        <h2>All synthetic alerts</h2>
        {fixtures.map(alert => <article className="guided-exercise" key={alert.id}>
          <div className={severityClass(alert.severity)}>{alert.severity.toUpperCase()}</div>
          <strong>{alert.id} · {alert.title}</strong>
          <p>{alert.source} · {alert.assetId} · {alert.observedAt.slice(11, 16)} UTC</p>
          <small>{result.clusters.some(cluster => cluster.alertIds.includes(alert.id)) ? "Correlated lead" : "Uncorrelated in this window"}</small>
        </article>)}
      </div>
    </div>
    {active && <div className="workbench-control-card">
      <div className="eyebrow">SELECTED CLUSTER / {active.id}</div>
      <h2>Investigation detail</h2>
      <p><strong>Priority heuristic:</strong> {active.priorityScore}/100 ({active.priorityBand}). Highest severity: {active.highestSeverity}; strongest supplied confidence: {active.confidenceSummary}.</p>
      <p><strong>Shared assets:</strong> {active.assetIds.join(", ")}</p>
      <p><strong>Shared actors:</strong> {active.actorIds.length ? active.actorIds.join(", ") : "No actor identifiers recorded"}</p>
      <h3>Pairwise correlation evidence</h3>
      <ul>{active.links.map(link => <li key={link.leftAlertId + link.rightAlertId}>{link.leftAlertId} ↔ {link.rightAlertId}: {link.explanation} Time difference: {link.intervalMinutes} minutes.</li>)}</ul>
      <h3>Analyst validation checklist</h3>
      <ul>
        <li>Confirm timestamps, time zones and source clock synchronization.</li>
        <li>Check whether the shared asset or actor is expected for normal operations.</li>
        <li>Review change approvals, identity context and endpoint telemetry.</li>
        <li>Inspect each pairwise link rather than assuming the whole cluster is one incident.</li>
        <li>Record contradictory evidence and plausible benign explanations.</li>
      </ul>
      <h3>Interpretation caveats</h3>
      <ul>{active.caveats.map(item => <li key={item}>{item}</li>)}</ul>
    </div>}
    <div className="workbench-control-card">
      <div className="eyebrow">ENGINE NOTES</div>
      <h2>How correlation works</h2>
      <p>Alerts are linked only when they share an asset or a non-null actor and fall inside the selected pairwise time window. Connected alerts are grouped into components. A component can be transitively connected, so inspect every pairwise link.</p>
      <p>The practice priority score combines supplied severity, confidence, distinct source count and distinct rule count. It is intentionally transparent and should never be interpreted as a calibrated probability.</p>
    </div>
  </section>;
}
