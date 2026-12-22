import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  detectionRules, evaluateDetectionLibrary, evaluateDetectionRule, validateDetectionRule,
  type DetectionRule, type RuleField, type RuleCondition,
} from "./investigationDetection";
import type { EvidenceEvent } from "./investigationEngine";

const telemetry: EvidenceEvent[] = [
  { id: "ID-101", time: "2026-12-22T09:00:00Z", actor: "analyst-temp", asset: "vpn-gateway-01", action: "signin", outcome: "denied", source: "Identity audit" },
  { id: "ID-102", time: "2026-12-22T09:03:00Z", actor: "analyst-temp", asset: "vpn-gateway-01", action: "signin", outcome: "denied", source: "Identity audit" },
  { id: "ID-103", time: "2026-12-22T09:07:00Z", actor: "analyst-temp", asset: "vpn-gateway-01", action: "signin", outcome: "allowed", source: "Identity audit" },
  { id: "EDR-201", time: "2026-12-22T09:10:00Z", actor: "analyst-temp", asset: "endpoint-07", action: "process_start", outcome: "allowed", source: "Endpoint telemetry" },
  { id: "IAM-301", time: "2026-12-22T09:12:00Z", actor: "svc-admin", asset: "cloud-tenant-01", action: "grant", outcome: "allowed", source: "Cloud identity" },
  { id: "IAM-302", time: "2026-12-22T09:14:00Z", actor: "svc-admin", asset: "cloud-tenant-01", action: "grant", outcome: "allowed", source: "Cloud identity" },
  { id: "RES-401", time: "2026-12-22T09:18:00Z", actor: "user-ops", asset: "finance-share", action: "read", outcome: "denied", source: "Resource audit" },
  { id: "RES-402", time: "2026-12-22T09:22:00Z", actor: "user-ops", asset: "finance-share", action: "read", outcome: "denied", source: "Resource audit" },
  { id: "DNS-501", time: "2026-12-22T09:30:00Z", actor: "endpoint-07", asset: "resolver-01", action: "query", outcome: "allowed", source: "DNS resolver" },
];

const fields: RuleField[] = ["actor", "asset", "action", "outcome", "source"];

export default function DetectionEngineeringPage() {
  const [name, setName] = useState("Repeated denied sign-ins");
  const [description, setDescription] = useState("Find repeated denied sign-in outcomes for one actor.");
  const [field, setField] = useState<RuleField>("outcome");
  const [operator, setOperator] = useState<RuleCondition["operator"]>("equals");
  const [value, setValue] = useState("denied");
  const [useSecondCondition, setUseSecondCondition] = useState(false);
  const [field2, setField2] = useState<RuleField>("action");
  const [operator2, setOperator2] = useState<RuleCondition["operator"]>("equals");
  const [value2, setValue2] = useState("signin");
  const [threshold, setThreshold] = useState(2);
  const [windowMinutes, setWindowMinutes] = useState(10);
  const [groupBy, setGroupBy] = useState<"actor" | "asset">("actor");
  const [rationale, setRationale] = useState("Repeated failures can justify identity-provider and endpoint context review.");
  const [limitations, setLimitations] = useState("Legitimate mistakes, expired credentials and automated checks can create this pattern.");
  const [ran, setRan] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [findings, setFindings] = useState<ReturnType<typeof evaluateDetectionRule>>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const customRule: DetectionRule = useMemo(() => ({
    id: "CB-CUSTOM-LOCAL",
    name,
    description,
    conditions: [{ field, operator, value }, ...(useSecondCondition ? [{ field: field2, operator: operator2, value: value2 }] : [])],
    threshold,
    windowMinutes,
    groupBy,
    rationale,
    limitations: limitations.split("\n").map(item => item.trim()).filter(Boolean),
  }), [name, description, field, operator, value, useSecondCondition, field2, operator2, value2, threshold, windowMinutes, groupBy, rationale, limitations]);

  const runRule = () => {
    const validation = validateDetectionRule(customRule);
    if (!description.trim()) validation.push("A short rule description is required.");
    if (!rationale.trim()) validation.push("Document why this behaviour deserves review.");
    if (!limitations.trim()) validation.push("Document at least one limitation or benign explanation.");
    if (validation.length) {
      setErrors(validation); setFindings([]); setRan(false); return;
    }
    try {
      setFindings(evaluateDetectionRule(customRule, telemetry));
      setErrors([]); setRan(true);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Rule evaluation failed."]);
      setFindings([]); setRan(false);
    }
  };

  const libraryResults = useMemo(() => evaluateDetectionLibrary(telemetry), []);
  const exportReport = () => {
    const report = {
      practiceOnly: true,
      generatedAt: new Date().toISOString(),
      dataset: "CyberBreach synthetic SOC telemetry v1",
      rule: customRule,
      findings,
      caveat: "A rule match is an investigation lead, not proof of malicious activity.",
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "cyberbreach-detection-review.json";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };

  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
    <div className="eyebrow">CYBERBREACH / DETECTION ENGINEERING / PHASE 15</div>
    <h1>Detection Engineering Studio</h1>
    <p className="section-description">Create a simple detection rule, test it against synthetic telemetry, inspect the matched evidence and document its limitations before proposing it for operational use.</p>
    <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> Rules run locally against a fixed fictional dataset. No SIEM, EDR, identity provider or production telemetry is connected. A rule match is not a threat verdict.</div>

    <div className="workbench-control-card">
      <div className="eyebrow">RULE BUILDER</div>
      <h2>Build a detection hypothesis</h2>
      <label>Rule name<input value={name} maxLength={120} onChange={event => setName(event.target.value)} /></label>
      <label>Description<textarea rows={2} maxLength={500} value={description} onChange={event => setDescription(event.target.value)} /></label>
      <div className="workbench-grid">
        <label>Condition 1 field<select value={field} onChange={event => setField(event.target.value as RuleField)}>{fields.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Condition 1 operator<select value={operator} onChange={event => setOperator(event.target.value as RuleCondition["operator"])}><option value="equals">Equals</option><option value="contains">Contains</option></select></label>
        <label>Condition 1 value<input value={value} maxLength={120} onChange={event => setValue(event.target.value)} /></label>
        <label>Minimum matching events<input type="number" min={1} max={100} value={threshold} onChange={event => setThreshold(Number(event.target.value))} /></label>
        <label>Time window (minutes)<input type="number" min={1} max={1440} value={windowMinutes} onChange={event => setWindowMinutes(Number(event.target.value))} /></label>
        <label>Group events by<select value={groupBy} onChange={event => setGroupBy(event.target.value as "actor" | "asset")}><option value="actor">Actor / identity</option><option value="asset">Asset / system</option></select></label>
      </div>
      <label><input type="checkbox" checked={useSecondCondition} onChange={event => setUseSecondCondition(event.target.checked)} /> Add a second condition (both conditions must match)</label>
      {useSecondCondition && <div className="workbench-grid">
        <label>Condition 2 field<select value={field2} onChange={event => setField2(event.target.value as RuleField)}>{fields.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Condition 2 operator<select value={operator2} onChange={event => setOperator2(event.target.value as RuleCondition["operator"])}><option value="equals">Equals</option><option value="contains">Contains</option></select></label>
        <label>Condition 2 value<input value={value2} maxLength={120} onChange={event => setValue2(event.target.value)} /></label>
      </div>}
      <label>Detection rationale<textarea rows={3} maxLength={1000} value={rationale} onChange={event => setRationale(event.target.value)} /></label>
      <label>Limitations and benign explanations<textarea rows={3} maxLength={1000} value={limitations} onChange={event => setLimitations(event.target.value)} /></label>
      <button type="button" className="secondary-button" onClick={runRule}>VALIDATE & TEST RULE</button>
      {errors.length > 0 && <div role="alert"><strong>Rule needs attention</strong><ul>{errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
    </div>

    {ran && <div className="workbench-control-card" aria-live="polite">
      <div className="eyebrow">TEST RESULTS / SYNTHETIC TELEMETRY</div>
      <h2>{findings.length} finding{findings.length === 1 ? "" : "s"} returned</h2>
      <p>Reviewed {telemetry.length} synthetic events. Rule: {customRule.name}. Grouping: {groupBy}. Threshold: {threshold} within {windowMinutes} minutes.</p>
      {findings.length === 0 ? <p>No matching event group met the configured threshold. This does not prove the environment is free of threats.</p> : findings.map((finding, index) => <article className="guided-exercise" key={finding.ruleId + finding.groupValue + index}>
        <div className="eyebrow">MATCH {index + 1} · {finding.groupValue}</div>
        <h3>{finding.ruleName}</h3>
        <p>First seen: {finding.firstSeen} · Last seen: {finding.lastSeen}</p>
        <p>Matched evidence: {finding.matchedEventIds.join(", ")}</p>
        <p>{finding.interpretation}</p>
      </article>)}
      <h3>Analyst review before promotion</h3>
      <ul><li>Confirm each event field and timestamp against its original source.</li><li>Test normal business activity and known benign edge cases.</li><li>Check whether the threshold and time window create excessive noise.</li><li>Document expected false positives, data gaps and required enrichment.</li></ul>
      <button type="button" className="secondary-button" onClick={exportReport}>EXPORT RULE TEST REPORT</button>
    </div>}

    <div className="workbench-control-card">
      <div className="eyebrow">BUILT-IN DETECTION LIBRARY</div>
      <h2>Starter rules</h2>
      <p>Existing practice rules can be reviewed against the same synthetic telemetry.</p>
      <button type="button" className="secondary-button" onClick={() => setLibraryOpen(open => !open)}>{libraryOpen ? "HIDE STARTER RESULTS" : "RUN STARTER RULES"}</button>
      {libraryOpen && libraryResults.map(({ rule, findings: items }) => <article className="guided-exercise" key={rule.id}>
        <strong>{rule.id} · {rule.name}</strong>
        <p>{items.length} finding(s) · threshold {rule.threshold} · {rule.windowMinutes} minutes · grouped by {rule.groupBy}</p>
        <p>{rule.rationale}</p>
        <ul>{rule.limitations.map(item => <li key={item}>{item}</li>)}</ul>
      </article>)}
    </div>
    <div className="workbench-control-card">
      <div className="eyebrow">DATASET TRANSPARENCY</div>
      <h2>What is being tested?</h2>
      <p>The dataset contains {telemetry.length} fictional records across identity, endpoint, cloud, resource and DNS sources. It includes both allowed and denied outcomes, repeated activity and unrelated events.</p>
      <p>Custom rules are evaluated in this browser session and are not saved as production detections or shared with other learners.</p>
    </div>
  </section>;
}
