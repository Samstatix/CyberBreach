import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  attackTechniques, runHunt, validateNotebook,
  type HuntEvent, type HuntFilter, type HuntNotebook, type HuntQuery
} from "./threatHuntingEngine";

const dataset: HuntEvent[] = [
  { id: "ID-501", time: "2026-12-22T09:00:00Z", actor: "user-admin-04", asset: "identity-tenant", source: "Identity audit", action: "signin", outcome: "denied", detail: "Authentication attempt rejected by identity policy." },
  { id: "ID-502", time: "2026-12-22T09:03:00Z", actor: "user-admin-04", asset: "identity-tenant", source: "Identity audit", action: "signin", outcome: "denied", detail: "Second authentication attempt rejected." },
  { id: "ID-503", time: "2026-12-22T09:08:00Z", actor: "user-admin-04", asset: "identity-tenant", source: "Identity audit", action: "signin", outcome: "allowed", detail: "Authentication accepted; session context not included." },
  { id: "ID-504", time: "2026-12-22T09:12:00Z", actor: "user-admin-04", asset: "cloud-tenant", source: "Cloud identity", action: "role_change", outcome: "allowed", detail: "Role membership changed; approval reference not included." },
  { id: "EDR-601", time: "2026-12-22T09:14:00Z", actor: "user-admin-04", asset: "endpoint-fin-07", source: "Endpoint telemetry", action: "process_start", outcome: "observed", detail: "New process start recorded; executable and command line omitted." },
  { id: "EDR-602", time: "2026-12-22T09:18:00Z", actor: "user-admin-04", asset: "endpoint-fin-07", source: "Endpoint telemetry", action: "script_host", outcome: "observed", detail: "Script host process observed; script content unavailable." },
  { id: "DNS-701", time: "2026-12-22T09:21:00Z", actor: "endpoint-fin-07", asset: "resolver-01", source: "DNS resolver", action: "dns_query", outcome: "allowed", detail: "Elevated query volume recorded; destinations omitted." },
  { id: "NET-801", time: "2026-12-22T09:24:00Z", actor: "endpoint-fin-07", asset: "edge-proxy", source: "Network flow", action: "outbound_transfer", outcome: "observed", detail: "Outbound transfer metadata recorded; payload unavailable." },
  { id: "MAIL-901", time: "2026-12-22T10:02:00Z", actor: "user-ops-02", asset: "mailbox-ops-02", source: "Email audit", action: "forward_rule_created", outcome: "allowed", detail: "Mailbox forwarding rule created; business approval unknown." },
  { id: "IAM-011", time: "2026-12-22T10:06:00Z", actor: "svc-maint", asset: "cloud-tenant", source: "Cloud identity", action: "role_change", outcome: "allowed", detail: "Service account permission update during stated maintenance window." },
  { id: "VULN-101", time: "2026-12-22T10:30:00Z", actor: "scanner", asset: "server-web-03", source: "Vulnerability scanner", action: "vulnerability_detected", outcome: "observed", detail: "A critical software finding was recorded; exploitability not tested." },
];

const fields: HuntFilter["field"][] = ["actor", "asset", "source", "action", "outcome"];
const defaultQuery: HuntQuery = {
  filters: [{ field: "actor", operator: "equals", value: "user-admin-04" }],
  from: "2026-12-22T08:00:00Z", to: "2026-12-22T11:00:00Z", limit: 100
};

export default function ThreatHuntingPage() {
  const [filters, setFilters] = useState<HuntFilter[]>(defaultQuery.filters);
  const [from, setFrom] = useState(defaultQuery.from);
  const [to, setTo] = useState(defaultQuery.to);
  const [limit, setLimit] = useState(100);
  const [result, setResult] = useState<ReturnType<typeof runHunt> | null>(null);
  const [queryError, setQueryError] = useState("");
  const [title, setTitle] = useState("Identity-to-endpoint activity review");
  const [hypothesis, setHypothesis] = useState("The same account may have performed unusual identity and endpoint activity in a short period.");
  const [rationale, setRationale] = useState("The sequence crosses identity and endpoint sources and merits contextual validation.");
  const [findings, setFindings] = useState("");
  const [conclusion, setConclusion] = useState<HuntNotebook["conclusion"]>("inconclusive");
  const [confidence, setConfidence] = useState<HuntNotebook["confidence"]>("low");
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [limitations, setLimitations] = useState("The dataset omits source IP, MFA status, process command lines, approved change tickets and payload contents.");
  const [nextSteps, setNextSteps] = useState("Validate the identity session, review the approved role-change record and obtain endpoint process context.");
  const [techniques, setTechniques] = useState<string[]>([]);
  const [savedNotebook, setSavedNotebook] = useState<HuntNotebook | null>(null);
  const [notebookErrors, setNotebookErrors] = useState<string[]>([]);

  const query: HuntQuery = useMemo(() => ({ filters, from, to, limit }), [filters, from, to, limit]);
  const addFilter = () => {
    if (filters.length >= 5) return;
    setFilters(current => [...current, { field: "source", operator: "contains", value: "" }]);
  };
  const updateFilter = (index: number, patch: Partial<HuntFilter>) => {
    setFilters(current => current.map((filter, i) => i === index ? { ...filter, ...patch } : filter));
  };
  const executeHunt = () => {
    try {
      const next = runHunt(dataset, query);
      setResult(next); setQueryError("");
      setEvidenceIds(current => current.filter(id => next.eventIds.includes(id)));
      setFindings("");
    } catch (error) {
      setResult(null); setQueryError(error instanceof Error ? error.message : "Hunt query failed.");
    }
  };
  const toggleEvidence = (id: string) => setEvidenceIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const notebook: HuntNotebook = {
    id: "HUNT-" + Date.now().toString(36).toUpperCase(),
    title, hypothesis, rationale, query, findings, conclusion, confidence, evidenceIds,
    limitations, nextSteps, attackTechniques: techniques, createdAt: new Date().toISOString()
  };
  const saveNotebook = () => {
    const errors = validateNotebook(notebook);
    const invalidRefs = evidenceIds.filter(id => !dataset.some(event => event.id === id));
    if (invalidRefs.length) errors.push("One or more evidence references do not exist in this dataset.");
    setNotebookErrors(errors);
    if (errors.length) return;
    setSavedNotebook(notebook);
  };
  const exportReport = () => {
    if (!savedNotebook) return;
    const report = {
      schemaVersion: 1, practiceOnly: true, notebook: savedNotebook,
      sourceDataset: "CyberBreach synthetic telemetry v1",
      evidence: dataset.filter(event => savedNotebook.evidenceIds.includes(event.id)),
      techniqueReferences: attackTechniques.filter(item => savedNotebook.attackTechniques.includes(item.id)),
      disclaimer: "ATT&CK mappings and hunt conclusions are analyst hypotheses, not proof of malicious activity."
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "cyberbreach-threat-hunt-notebook.json";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };

  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
    <div className="eyebrow">CYBERBREACH / THREAT INTELLIGENCE / PHASE 16</div>
    <h1>Threat Hunting Workbench</h1>
    <p className="section-description">Start with a hypothesis, search synthetic telemetry, inspect the event timeline and build a defensible hunt notebook with evidence references, limitations and next steps.</p>
    <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> This page uses fictional records in the browser. It does not scan networks, query production systems, test credentials or execute response actions. ATT&CK mappings are optional analyst hypotheses, not verdicts.</div>

    <div className="workbench-control-card">
      <div className="eyebrow">01 / HUNT QUERY BUILDER</div>
      <h2>Define the activity you want to investigate</h2>
      <div className="workbench-grid">
        <label>Start time (UTC)<input type="datetime-local" value={from.slice(0,16)} onChange={event => setFrom(event.target.value ? new Date(event.target.value + ":00Z").toISOString() : "")}/></label>
        <label>End time (UTC)<input type="datetime-local" value={to.slice(0,16)} onChange={event => setTo(event.target.value ? new Date(event.target.value + ":00Z").toISOString() : "")}/></label>
        <label>Maximum results<input type="number" min={1} max={500} value={limit} onChange={event => setLimit(Number(event.target.value))}/></label>
      </div>
      <h3>Filters (all conditions must match)</h3>
      {filters.map((filter, index) => <div className="workbench-grid" key={index}>
        <label>Field<select value={filter.field} onChange={event => updateFilter(index, { field: event.target.value as HuntFilter["field"] })}>{fields.map(field => <option key={field} value={field}>{field}</option>)}</select></label>
        <label>Operator<select value={filter.operator} onChange={event => updateFilter(index, { operator: event.target.value as HuntFilter["operator"] })}><option value="equals">Equals</option><option value="contains">Contains</option></select></label>
        <label>Value<input value={filter.value} maxLength={120} onChange={event => updateFilter(index, { value: event.target.value })}/></label>
        <button type="button" className="secondary-button" onClick={() => setFilters(current => current.filter((_, i) => i !== index))}>REMOVE FILTER</button>
      </div>)}
      <button type="button" className="secondary-button" onClick={addFilter} disabled={filters.length >= 5}>ADD FILTER</button>
      <button type="button" className="secondary-button" onClick={executeHunt}>RUN HUNT QUERY</button>
      {queryError && <p role="alert">{queryError}</p>}
    </div>

    {result && <div className="workbench-control-card" aria-live="polite">
      <div className="eyebrow">02 / HUNT RESULTS</div>
      <h2>{result.count} events returned</h2>
      <div className="workbench-grid">
        <div className="workbench-output"><small>ACTORS</small><strong>{result.distinctActors}</strong></div>
        <div className="workbench-output"><small>ASSETS</small><strong>{result.distinctAssets}</strong></div>
        <div className="workbench-output"><small>SOURCES</small><strong>{result.distinctSources}</strong></div>
      </div>
      <h3>Event timeline</h3>
      <ol>{result.timeline.map(item => <li key={item.bucket}>{item.bucket} — {item.count} event(s)</li>)}</ol>
      <h3>Evidence events</h3>
      {result.events.map(event => <article className="guided-exercise" key={event.id}>
        <label><input type="checkbox" checked={evidenceIds.includes(event.id)} onChange={() => toggleEvidence(event.id)}/><strong>{event.id} · {event.action} · {event.outcome}</strong></label>
        <p>{event.time} · {event.actor} · {event.asset} · {event.source}</p>
        <p>{event.detail}</p>
      </article>)}
    </div>}

    <div className="workbench-control-card">
      <div className="eyebrow">03 / HUNT NOTEBOOK</div>
      <h2>Record your investigation</h2>
      <label>Hunt title<input value={title} maxLength={120} onChange={event => setTitle(event.target.value)}/></label>
      <label>Hypothesis<textarea rows={3} maxLength={1000} value={hypothesis} onChange={event => setHypothesis(event.target.value)}/></label>
      <label>Why investigate this?<textarea rows={2} maxLength={1000} value={rationale} onChange={event => setRationale(event.target.value)}/></label>
      <label>Observed findings<textarea rows={4} maxLength={2000} value={findings} onChange={event => setFindings(event.target.value)} placeholder="Describe what the returned evidence shows. Separate facts from interpretation."/></label>
      <div className="workbench-grid">
        <label>Conclusion<select value={conclusion} onChange={event => setConclusion(event.target.value as HuntNotebook["conclusion"])}><option value="inconclusive">Inconclusive</option><option value="supported">Hypothesis supported</option><option value="contradicted">Hypothesis contradicted</option></select></label>
        <label>Confidence<select value={confidence} onChange={event => setConfidence(event.target.value as HuntNotebook["confidence"])}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      </div>
      <p>Selected evidence references: {evidenceIds.length ? evidenceIds.join(", ") : "None selected"}</p>
      <label>Limitations and alternative explanations<textarea rows={3} maxLength={1500} value={limitations} onChange={event => setLimitations(event.target.value)}/></label>
      <label>Defensive next steps<textarea rows={3} maxLength={1500} value={nextSteps} onChange={event => setNextSteps(event.target.value)}/></label>
      <h3>Optional MITRE ATT&CK technique hypotheses</h3>
      {attackTechniques.map(technique => <article className="guided-exercise" key={technique.id}>
        <label><input type="checkbox" checked={techniques.includes(technique.id)} onChange={() => setTechniques(current => current.includes(technique.id) ? current.filter(id => id !== technique.id) : [...current, technique.id])}/><strong>{technique.id} · {technique.name}</strong></label>
        <p>{technique.tactic}</p><p>{technique.description}</p><small>{technique.mappingNote}</small>
      </article>)}
      <button type="button" className="secondary-button" onClick={saveNotebook}>VALIDATE & SAVE NOTEBOOK</button>
      {notebookErrors.length > 0 && <div role="alert"><strong>Notebook needs attention</strong><ul>{notebookErrors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
      {savedNotebook && <div className="workbench-control-card">
        <div className="eyebrow">NOTEBOOK VALIDATED</div>
        <h3>{savedNotebook.title}</h3>
        <p>{savedNotebook.conclusion.toUpperCase()} · {savedNotebook.confidence.toUpperCase()} CONFIDENCE</p>
        <p>{savedNotebook.evidenceIds.length} evidence reference(s) · {savedNotebook.attackTechniques.length} ATT&CK hypothesis mapping(s)</p>
        <button type="button" className="secondary-button" onClick={exportReport}>EXPORT HUNT REPORT (JSON)</button>
      </div>}
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">DATASET TRANSPARENCY</div>
      <h2>About this exercise</h2>
      <p>{dataset.length} fictional events span identity, cloud identity, endpoint, DNS, network, email and vulnerability sources. Some context is intentionally missing so learners must state uncertainty and request appropriate follow-up evidence.</p>
      <p>Hunt queries and notebook entries are held in browser memory for this session. Export the validated notebook to retain your practice report.</p>
    </div>
  </section>;
}
