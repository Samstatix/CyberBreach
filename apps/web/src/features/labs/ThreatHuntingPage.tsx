import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  buildHuntReport, detectionCoverage, huntCases, huntEvents, runHuntQuery,
  parseSigmaRule, testSigmaRule, parseYaraTrainingRule, testYaraTrainingRule, yaraSamples,
  type SecurityEvent
} from "./threatHuntingEngine";

export default function ThreatHuntingPage() {
  const [caseId, setCaseId] = useState(huntCases[0].id);
  const activeCase = huntCases.find(item => item.id === caseId) ?? huntCases[0];
  const [query, setQuery] = useState(activeCase.starter);
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<SecurityEvent[] | null>(null);
  const [queryError, setQueryError] = useState("");
  const [sigmaSource, setSigmaSource] = useState('title: Repeated authentication failures\nlogsource:\n  product: identity\nlevel: high\ndescription: Detect repeated sign-in failures\nselection:\n  event: login_failure\ncondition: selection');
  const [sigmaResult, setSigmaResult] = useState<{ matches: SecurityEvent[]; error?: string } | null>(null);
  const [yaraSource, setYaraSource] = useState('rule SuspiciousScriptMarker {\n  strings:\n    $a = "encodedcommand"\n    $b = "download-cradle"\n  condition:\n    any of them\n}');
  const [yaraResult, setYaraResult] = useState<{ matches: string[]; error?: string } | null>(null);
  const [coverageOpen, setCoverageOpen] = useState(true);

  const runQuery = () => {
    const response = runHuntQuery(query);
    if (response.error) { setQueryError(response.error); setResult(null); return; }
    setQueryError(""); setResult(response.matches);
  };
  const loadCase = (id: string) => {
    const item = huntCases.find(hunt => hunt.id === id) ?? huntCases[0];
    setCaseId(id); setQuery(item.starter); setNotes(""); setResult(null); setQueryError("");
  };
  const exportReport = () => {
    const matches = result ?? [];
    const report = buildHuntReport(activeCase, query, matches, notes);
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "cyberbreach-" + activeCase.id + "-hunt-report.txt";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };
  const runSigma = () => {
    const parsed = parseSigmaRule(sigmaSource);
    if (parsed.error || !parsed.rule) { setSigmaResult({ matches: [], error: parsed.error ?? "Rule could not be parsed." }); return; }
    setSigmaResult({ matches: testSigmaRule(parsed.rule) });
  };
  const runYara = () => {
    const parsed = parseYaraTrainingRule(yaraSource);
    if (parsed.error || !parsed.rule) { setYaraResult({ matches: [], error: parsed.error ?? "Rule could not be parsed." }); return; }
    setYaraResult({ matches: testYaraTrainingRule(parsed.rule, yaraSamples) });
  };
  const queryExamples = useMemo(() => [
    'user == "maya.chen" AND event == "login_success"',
    'source == "endpoint" AND process contains "powershell"',
    'source == "proxy" AND bytes > 1000000',
    'severity == "critical" AND source == "cloud"'
  ], []);

  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
    <div className="eyebrow">CYBERBREACH / THREAT INTELLIGENCE / PHASE 16</div>
    <h1>Threat Hunting Workbench</h1>
    <p className="section-description">Investigate synthetic security telemetry, build constrained hunt queries, test Sigma-style and YARA-style training rules, and assess MITRE ATT&CK coverage.</p>
    <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> This workbench evaluates fictional records and safe, limited training-rule formats. It does not execute shell commands, scan networks, query production systems or deploy detections. Matches are investigation leads, not proof of compromise.</div>

    <div className="workbench-control-card">
      <div className="eyebrow">01 / GUIDED HUNT SCENARIOS</div>
      <h2>Choose an investigation</h2>
      <div className="workbench-grid">
        {huntCases.map(item => <button type="button" className="secondary-button" key={item.id} aria-pressed={caseId === item.id} onClick={() => loadCase(item.id)}>{item.title}</button>)}
      </div>
      <p><strong>Objective:</strong> {activeCase.objective}</p>
      <p><strong>Hint:</strong> {activeCase.hint}</p>
      <p><strong>Learning point:</strong> {activeCase.lesson}</p>
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">02 / HUNT QUERY CONSOLE</div>
      <h2>Search the training dataset</h2>
      <label>Hunt query (maximum 500 characters)
        <textarea rows={3} maxLength={500} value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <button type="button" className="secondary-button" onClick={runQuery}>RUN HUNT QUERY</button>
      {queryError && <p role="alert">{queryError}</p>}
      <h3>Query examples</h3>
      <ul>{queryExamples.map(example => <li key={example}><button type="button" className="secondary-button" onClick={() => { setQuery(example); setResult(null); setQueryError(""); }}>{example}</button></li>)}</ul>
      {result && <>
        <h3>{result.length} matching event(s)</h3>
        <div className="workbench-grid">
          <div className="workbench-output"><small>CRITICAL</small><strong>{result.filter(event => event.severity === "critical").length}</strong></div>
          <div className="workbench-output"><small>HIGH</small><strong>{result.filter(event => event.severity === "high").length}</strong></div>
          <div className="workbench-output"><small>DATASET SIZE</small><strong>{huntEvents.length}</strong></div>
        </div>
        {result.length === 0 ? <p>No records matched. This does not establish that the activity is absent from a real environment.</p> : result.map(event => <article className="guided-exercise" key={event.id}>
          <strong>{event.id} · {event.event} · {event.severity.toUpperCase()}</strong>
          <p>{event.timestamp} · {event.source} · {event.host} · {event.user}</p>
          <p>{event.details}</p>
          <small>Source IP: {event.src_ip} · Destination: {event.destination} · Process: {event.process} · Bytes: {event.bytes}</small>
        </article>)}
      </>}
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">03 / ANALYST NOTEBOOK</div>
      <h2>Record your interpretation</h2>
      <p>Separate observed facts from hypotheses. State what the dataset cannot establish.</p>
      <label>Analyst notes<textarea rows={5} maxLength={3000} value={notes} onChange={event => setNotes(event.target.value)} placeholder="What did you observe? What alternative explanations remain? What evidence should be collected next?"/></label>
      <button type="button" className="secondary-button" disabled={!result} onClick={exportReport}>EXPORT HUNT REPORT</button>
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">04 / SIGMA-STYLE DETECTION PRACTICE</div>
      <h2>Parse and test a training rule</h2>
      <p>The parser supports a deliberately small subset of Sigma-like YAML for education. It is not a complete Sigma implementation.</p>
      <label>Training rule<textarea rows={9} maxLength={4000} value={sigmaSource} onChange={event => setSigmaSource(event.target.value)}/></label>
      <button type="button" className="secondary-button" onClick={runSigma}>TEST SIGMA-STYLE RULE</button>
      {sigmaResult && <div role="status"><strong>{sigmaResult.error ?? sigmaResult.matches.length + " matching event(s)"}</strong>{sigmaResult.matches.map(event => <p key={event.id}>{event.id} · {event.source} · {event.event} · {event.details}</p>)}</div>}
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">05 / YARA-STYLE INDICATOR PRACTICE</div>
      <h2>Test a string-matching rule</h2>
      <p>Rules are parsed by a constrained training parser and tested only against four harmless synthetic text samples.</p>
      <label>Training rule<textarea rows={8} maxLength={3000} value={yaraSource} onChange={event => setYaraSource(event.target.value)}/></label>
      <button type="button" className="secondary-button" onClick={runYara}>TEST YARA-STYLE RULE</button>
      {yaraResult && <div role="status"><strong>{yaraResult.error ?? yaraResult.matches.length + " sample(s) matched"}</strong><p>{yaraResult.matches.join(", ") || (!yaraResult.error ? "No sample matched." : "")}</p></div>}
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">06 / MITRE ATT&CK COVERAGE</div>
      <h2>Detection coverage and gaps</h2>
      <button type="button" className="secondary-button" onClick={() => setCoverageOpen(open => !open)}>{coverageOpen ? "HIDE COVERAGE" : "SHOW COVERAGE"}</button>
      {coverageOpen && detectionCoverage.map(item => <article className="guided-exercise" key={item.id}>
        <strong>{item.id} · {item.technique}</strong>
        <p>Status: {item.status.toUpperCase()} · Evidence: {item.source}</p>
        <p>Gap: {item.gap}</p>
      </article>)}
      <p>Coverage labels describe this small fictional exercise dataset, not CyberBreach's total detection capability or real organizational coverage.</p>
    </div>

    <div className="workbench-control-card">
      <div className="eyebrow">DATASET TRANSPARENCY</div>
      <h2>Training data boundaries</h2>
      <p>{huntEvents.length} fictional security events span identity, endpoint, DNS, proxy, cloud, network and email sources. Reserved documentation IP ranges and example.invalid domains are used in the scenario data.</p>
      <p>Query syntax supports AND-combined conditions, a fixed allow-list of event fields and numeric comparisons for the bytes field. Unsupported expressions are rejected rather than executed.</p>
    </div>
  </section>;
}
