import { useEffect, useMemo, useState } from "react";
import type { DatasetInvestigation } from "./datasetInvestigationData";
import { assessDraft, buildHandover, exportInvestigationDraft, importInvestigationDraft, newDraft, parseEvents, plans, toggleId, type Assessment, type Confidence, type Claim, type EvidenceEvent } from "./investigationEngine";
import { buildCorrelationGraph } from "./investigationCorrelation";
import { verifyEvidenceProvenance, type ProvenanceReport } from "./investigationProvenance";
import { mapMitreCandidates } from "./investigationMitre";
import { evaluateDetectionLibrary } from "./investigationDetection";
import { buildIncidentReconstruction } from "./investigationReconstruction";
import { compareRuleConfigurations, detectionTestScenarios, evaluateDetectionEffectiveness } from "./investigationDetectionAnalytics";
import { detectionRules } from "./investigationDetection";
import { buildDetectionCoverageReport } from "./investigationCoverage";

const blankClaim: Claim = { assessment: "inconclusive", confidence: "low", evidence: [], rationale: "" };
function Citations({ events, selected, onChange }: { events: EvidenceEvent[]; selected: string[]; onChange: (ids: string[]) => void }) {
  return <fieldset><legend>Evidence citations</legend>
    {events.map(event => <label key={event.id} style={{ display: "block" }}>
      <input type="checkbox" checked={selected.includes(event.id)} onChange={() => onChange(toggleId(selected, event.id))} />
      {" "}{event.id} · {event.source} · {event.actor} · {event.action} · {event.outcome}
    </label>)}
  </fieldset>;
}
function saveReport(name: string, content: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function AdvancedInvestigationWorkspace({ lab }: { lab: DatasetInvestigation }) {
  const plan = plans[lab.id];
  const events = useMemo(() => parseEvents(lab), [lab]);
  const graph = useMemo(() => buildCorrelationGraph(events), [events]);
  const mitreCandidates = useMemo(() => mapMitreCandidates(events), [events]);
  const detectionResults = useMemo(() => evaluateDetectionLibrary(events), [events]);
  const detectionEffectiveness = useMemo(() => evaluateDetectionEffectiveness(), []);
  const coverageReport = useMemo(() => buildDetectionCoverageReport(detectionRules, mitreCandidates), [mitreCandidates]);
  const tuningResults = useMemo(() => compareRuleConfigurations(detectionRules[0], [1, 2, 3, 4], [5, 10, 15]), []);
  const reconstruction = useMemo(() => buildIncidentReconstruction(events, detectionResults.flatMap(item => item.findings), mitreCandidates, lab.title), [events, detectionResults, mitreCandidates, lab.title]);
  const [draft, setDraft] = useState(newDraft);
  const [tab, setTab] = useState<"timeline" | "correlations" | "provenance" | "mitre" | "detections" | "effectiveness" | "coverage" | "reconstruction" | "hypotheses" | "response" | "handover">("timeline");
  const [feedback, setFeedback] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [provenance, setProvenance] = useState<ProvenanceReport | null>(null);
  useEffect(() => {
    let active = true;
    setProvenance(null);
    void verifyEvidenceProvenance(lab, events).then(report => {
      if (active) setProvenance(report);
    });
    return () => { active = false; };
  }, [lab, events]);
  if (!plan) return null;
  const review = assessDraft(draft, plan, events);
  const patchClaim = (id: string, patch: Partial<Claim>) => setDraft(previous => ({
    ...previous, claims: { ...previous.claims, [id]: { ...blankClaim, ...previous.claims[id], ...patch } }
  }));
  const tabs = ["timeline", "correlations", "provenance", "mitre", "detections", "effectiveness", "coverage", "reconstruction", "hypotheses", "response", "handover"] as const;

  async function loadDraft(file?: File) {
    if (!file) return;
    try {
      if (file.size > 100_000) throw new Error("Draft file is larger than the 100 KB limit");
      const payload: unknown = JSON.parse(await file.text());
      const restored = importInvestigationDraft(payload, lab, plan, events);
      setDraft(restored);
      setDraftMessage("Draft restored. Review its evidence and reasoning before continuing.");
      setTab("timeline");
      setFeedback(false);
    } catch (error) {
      setDraftMessage(error instanceof Error ? error.message : "Unable to restore this draft");
    }
  }

  return <section className="workbench-control-card" aria-label="Advanced investigation engine">
    <h3>Advanced Investigation Engine</h3>
    <p>Build an evidence-backed case, evaluate alternative explanations and prepare a professional handover. Fictional, unscored practice only.</p>
    <div className="investigation-draft-tools">
      <button type="button" className="secondary-button" onClick={() => saveReport(lab.id + "-investigation-draft.json", exportInvestigationDraft(lab, plan, draft, events))}>Save working draft</button>
      <label>Restore a saved draft
        <input type="file" accept="application/json,.json" onChange={event => { void loadDraft(event.target.files?.[0]); event.currentTarget.value = ""; }} />
      </label>
      <p role="status" aria-live="polite">{draftMessage || "Draft files are local exports. No account sync or server storage is used."}</p>
    </div>
    <div role="group" aria-label="Investigation stages">
      {tabs.map(name => <button type="button" key={name} className="secondary-button" aria-pressed={tab === name} onClick={() => setTab(name)}>{name[0].toUpperCase() + name.slice(1)}</button>)}
    </div>
    {tab === "timeline" && <>
      <h4>Construct your timeline</h4>
      <p>Select relevant events from at least two independent sources. Correlation is not proof of causation.</p>
      <div style={{ overflowX: "auto" }}><table>
        <thead><tr><th scope="col">Pin</th><th scope="col">UTC</th><th scope="col">Event / source</th><th scope="col">Actor / asset</th><th scope="col">Action / outcome</th></tr></thead>
        <tbody>{events.map(event => <tr key={event.id}>
          <td><input type="checkbox" aria-label={"Pin " + event.id} checked={draft.pinned.includes(event.id)} onChange={() => setDraft(previous => ({ ...previous, pinned: toggleId(previous.pinned, event.id) }))} /></td>
          <td>{event.time}</td><td>{event.id} · {event.source}</td><td>{event.actor} · {event.asset}</td><td>{event.action} · {event.outcome}</td>
        </tr>)}</tbody>
      </table></div>
      <p role="status">{review.timeline.length} pinned events · {review.sources} sources</p>
      <ol>{review.timeline.map(event => <li key={event.id}>{event.time} — {event.id}: {event.action} / {event.outcome}</li>)}</ol>
      <button type="button" className="secondary-button" onClick={() => setTab("correlations")}>Explore relationships</button>
    </>}
    {tab === "correlations" && <>
      <h4>Evidence relationship map</h4>
      <p>Relationships are generated from recorded actor/asset fields and nearby timestamps. Temporal proximity is an association for review, not proof of causation, intent or compromise.</p>
      <ul><li>{graph.summary.actors} actors · {graph.summary.assets} assets · {graph.summary.events} events</li><li>{graph.summary.temporalAssociations} temporal associations within 15 minutes</li></ul>
      <h5>Entities</h5>
      <div style={{ overflowX: "auto" }}><table><thead><tr><th scope="col">Type</th><th scope="col">Entity</th><th scope="col">Linked records</th></tr></thead>
        <tbody>{graph.nodes.filter(node => node.kind !== "event").map(node => <tr key={node.id}><td>{node.kind}</td><td>{node.label}</td><td>{node.eventCount}</td></tr>)}</tbody>
      </table></div>
      <h5>Correlated event sequences</h5>
      {graph.edges.filter(edge => edge.interpretation === "temporal_association").length === 0
        ? <p>No event sequences meet the current time window.</p>
        : <ul>{graph.edges.filter(edge => edge.interpretation === "temporal_association").map(edge => <li key={edge.id}>
          <strong>{edge.kind === "same_actor_sequence" ? "Same actor" : "Same asset"}</strong>: {edge.evidenceIds[0]} → {edge.evidenceIds[1]} ({edge.intervalMinutes} minutes apart). Records: {edge.evidenceIds.join(", ")}.
        </li>)}</ul>}
      <h5>Directly recorded actions</h5>
      <ul>{graph.edges.filter(edge => edge.kind === "performed").map(edge => <li key={edge.id}>{edge.evidenceIds[0]} records actor-to-asset activity. This is a field-level relationship, not an attribution of intent.</li>)}</ul>
      <button type="button" className="secondary-button" onClick={() => setTab("provenance")}>Review evidence provenance</button>
    </>}
    {tab === "provenance" && <>
      <h4>Evidence provenance and integrity</h4>
      <p>SHA-256 checks compare each bundled evidence file with its declared manifest digest. A match verifies byte consistency only; it does not authenticate the collector, source system, completeness or chain of custody.</p>
      {!provenance ? <p role="status">Checking bundled evidence integrity…</p> : <>
        <ul>
          <li>{provenance.summary.verified} of {provenance.summary.totalArtifacts} files match their declared SHA-256 digest.</li>
          <li>{provenance.summary.events} parsed events across {provenance.summary.representedSources} named files.</li>
          <li>{provenance.summary.mismatched} mismatches · {provenance.summary.unavailable} unavailable checks · {provenance.summary.invalidManifest} invalid manifest entries.</li>
        </ul>
        <div style={{ overflowX: "auto" }}><table>
          <thead><tr><th scope="col">Artifact</th><th scope="col">Events</th><th scope="col">Integrity</th><th scope="col">Declared SHA-256</th></tr></thead>
          <tbody>{provenance.artifacts.map(file => <tr key={file.name}>
            <td>{file.name}</td><td>{file.eventCount}</td><td>{file.status.replace("_", " ")}</td><td><code>{file.expectedSha256}</code></td>
          </tr>)}</tbody>
        </table></div>
        <h5>What this does not prove</h5><ul>{provenance.interpretation.slice(1).map(item => <li key={item}>{item}</li>)}</ul>
      </>}
    </>}
    {tab === "mitre" && <>
      <h4>MITRE ATT&CK technique candidates</h4>
      <p>These are evidence-linked investigation leads, not confirmed techniques or detections. A normal administrative or user action may resemble a technique's behavior without being malicious.</p>
      {mitreCandidates.length === 0 ? <p>No current event fields support a cautious ATT&CK candidate. This does not prove that no adversary behavior occurred.</p> : <>
        <p>{mitreCandidates.length} candidate mapping(s) require analyst review.</p>
        {mitreCandidates.map(candidate => <article className="guided-exercise" key={candidate.techniqueId}>
          <h5>{candidate.techniqueId} · {candidate.techniqueName}</h5>
          <p><strong>Potential tactics:</strong> {candidate.tactic}</p>
          <p>{candidate.rationale}</p>
          <p><strong>Supporting records:</strong> {candidate.evidenceIds.join(", ")}</p>
          <p><strong>Required corroboration:</strong></p>
          <ul>{candidate.requiredCorroboration.map(item => <li key={item}>{item}</li>)}</ul>
          <p><strong>Important limitation:</strong> {candidate.caveat}</p>
          <p><a href={candidate.reference} target="_blank" rel="noreferrer">MITRE ATT&CK technique reference</a></p>
        </article>)}
      </>}
      <button type="button" className="secondary-button" onClick={() => setTab("hypotheses")}>Compare investigation hypotheses</button>
    </>}
    {tab === "detections" && <>
      <h4>Detection engineering and rule validation</h4>
      <p>Rules are evaluated deterministically against this fictional evidence set. A match means the configured pattern occurred; it does not prove malicious activity.</p>
      <p><strong>{detectionResults.length} rules evaluated</strong> · {detectionResults.reduce((count, item) => count + item.findings.length, 0)} pattern match(es)</p>
      {detectionResults.map(({ rule, findings }) => <article className="guided-exercise" key={rule.id}>
        <h5>{rule.id} · {rule.name}</h5>
        <p>{rule.description}</p>
        <p><strong>Logic:</strong> {rule.conditions.map(condition => condition.field + " " + condition.operator + " " + condition.value).join(" AND ")}; threshold {rule.threshold} within {rule.windowMinutes} minutes, grouped by {rule.groupBy}.</p>
        <p><strong>Result:</strong> {findings.length ? findings.length + " matching window(s)" : "No matching window in this evidence set."}</p>
        {findings.map((finding, index) => <div key={finding.ruleId + finding.groupValue + index}>
          <p><strong>{finding.groupValue}</strong> · {finding.matchedEventIds.join(", ")}</p>
          <p><small>{finding.firstSeen} to {finding.lastSeen}</small></p>
          <p>{finding.interpretation}</p>
        </div>)}
        <p><strong>Why this rule exists:</strong> {rule.rationale}</p>
        <p><strong>False-positive and interpretation limits:</strong></p>
        <ul>{rule.limitations.map(item => <li key={item}>{item}</li>)}</ul>
      </article>)}
      <p>Rule matches are not automatically escalated, scored, or treated as confirmed incidents. Production deployment would require source-specific field normalization, tuning, test fixtures and human approval.</p>
      <button type="button" className="secondary-button" onClick={() => setTab("mitre")}>Compare ATT&CK candidates</button>
    </>}
    {tab === "effectiveness" && <>
      <h4>Detection effectiveness & rule tuning</h4>
      <p>Rules are evaluated against a small, explicitly labelled synthetic test pack. These metrics demonstrate the measurement method; they are not estimates of real-world detection performance.</p>
      <p><strong>{detectionTestScenarios.length} labelled scenarios</strong> · {detectionTestScenarios.filter(item => item.label === "positive").length} positive · {detectionTestScenarios.filter(item => item.label === "negative").length} negative</p>
      <div style={{ overflowX: "auto" }}><table>
        <thead><tr><th scope="col">Rule</th><th scope="col">TP</th><th scope="col">FP</th><th scope="col">TN</th><th scope="col">FN</th><th scope="col">Precision</th><th scope="col">Recall</th><th scope="col">F1</th></tr></thead>
        <tbody>{detectionEffectiveness.map(item => <tr key={item.ruleId}>
          <th scope="row">{item.ruleId} · {item.ruleName}</th>
          <td>{item.truePositives}</td><td>{item.falsePositives}</td><td>{item.trueNegatives}</td><td>{item.falseNegatives}</td>
          <td>{item.precision === null ? "N/A" : (item.precision * 100).toFixed(1) + "%"}</td>
          <td>{item.recall === null ? "N/A" : (item.recall * 100).toFixed(1) + "%"}</td>
          <td>{item.f1 === null ? "N/A" : (item.f1 * 100).toFixed(1) + "%"}</td>
        </tr>)}</tbody>
      </table></div>
      {detectionEffectiveness.map(item => <p key={item.ruleId}><strong>{item.ruleId} limitation:</strong> {item.caveat}</p>)}
      <h5>Threshold and time-window comparison</h5>
      <p>Compare CB-DET-001 configurations against the same test scenarios. This is an offline experiment; it does not change the active rule.</p>
      <div style={{ overflowX: "auto" }}><table>
        <thead><tr><th scope="col">Threshold</th><th scope="col">Window (min)</th><th scope="col">TP</th><th scope="col">FP</th><th scope="col">TN</th><th scope="col">FN</th><th scope="col">Precision</th><th scope="col">Recall</th><th scope="col">F1</th></tr></thead>
        <tbody>{tuningResults.map(item => <tr key={item.threshold + "-" + item.windowMinutes}>
          <td>{item.threshold}</td><td>{item.windowMinutes}</td><td>{item.truePositives}</td><td>{item.falsePositives}</td><td>{item.trueNegatives}</td><td>{item.falseNegatives}</td>
          <td>{item.precision === null ? "N/A" : (item.precision * 100).toFixed(1) + "%"}</td>
          <td>{item.recall === null ? "N/A" : (item.recall * 100).toFixed(1) + "%"}</td>
          <td>{item.f1 === null ? "N/A" : (item.f1 * 100).toFixed(1) + "%"}</td>
        </tr>)}</tbody>
      </table></div>
      <h5>Labelled scenarios</h5>
      <ul>{detectionTestScenarios.map(item => <li key={item.id}><strong>{item.id} · {item.label.toUpperCase()}</strong> — {item.title}: {item.description}</li>)}</ul>
      <p>False positives and false negatives are counted per scenario, not per event. A scenario is positive for a rule only when its label explicitly includes that rule ID. A production-quality evaluation requires a larger, independently labelled and representative dataset.</p>
      <button type="button" className="secondary-button" onClick={() => setTab("detections")}>Return to detection rules</button>
    </>}
    {tab === "coverage" && <>
      <h4>Detection coverage & gap analysis</h4>
      <p>This is a deliberately limited, reviewed starter catalog. It distinguishes a broad review signal from an effective technique-specific detection.</p>
      <ul>
        <li>{coverageReport.summary.techniquesReviewed} techniques reviewed · {coverageReport.summary.partialTechniques} partial · {coverageReport.summary.techniqueGaps} gaps.</li>
        <li>{coverageReport.summary.rulesReviewed} rules reviewed · {coverageReport.summary.mappedRules} mapped · {coverageReport.summary.unmappedRules} without a reviewed ATT&CK mapping.</li>
        <li>{coverageReport.summary.candidateReferences} evidence-linked ATT&CK candidate references in this case.</li>
      </ul>
      <h5>Technique coverage</h5>
      <div style={{ overflowX: "auto" }}><table>
        <thead><tr><th scope="col">Technique</th><th scope="col">Tactic</th><th scope="col">Coverage</th><th scope="col">Related rules</th><th scope="col">Observed candidates</th></tr></thead>
        <tbody>{coverageReport.techniqueCoverage.map(item => <tr key={item.techniqueId}>
          <th scope="row"><a href={"https://attack.mitre.org/techniques/" + item.techniqueId + "/"} target="_blank" rel="noreferrer">{item.techniqueId} · {item.techniqueName}</a></th>
          <td>{item.tactic}</td><td>{item.status === "partial" ? "Partial" : "Gap"}</td><td>{item.relatedRuleIds.length ? item.relatedRuleIds.join(", ") : "None"}</td><td>{item.observedCandidateCount}</td>
        </tr>)}</tbody>
      </table></div>
      {coverageReport.techniqueCoverage.map(item => <section key={item.techniqueId}>
        <h5>{item.techniqueId} · {item.techniqueName}: validation needed</h5>
        <p>{item.explanation}</p>
        <ul>{item.nextValidation.map(step => <li key={step}>{step}</li>)}</ul>
      </section>)}
      <h5>Rule-to-technique mapping</h5>
      <ul>{coverageReport.ruleCoverage.map(item => <li key={item.ruleId}><strong>{item.ruleId} · {item.ruleName}</strong> — {item.mappingStatus === "mapped" ? item.techniqueIds.join(", ") : "No reviewed technique mapping"}. {item.explanation}</li>)}</ul>
      <h5>Coverage limitations</h5>
      <ul>{coverageReport.limitations.map(item => <li key={item}>{item}</li>)}</ul>
      <button type="button" className="secondary-button" onClick={() => saveReport(lab.id + "-detection-coverage.json", coverageReport)}>Export coverage report JSON</button>
    </>}
    {tab === "reconstruction" && <>
      <h4>Incident reconstruction</h4>
      <p>This view assembles a chronological evidence record and overlays detection-rule matches and ATT&CK candidates. It does not assume all events belong to one incident or establish causation.</p>
      <ul>
        <li>{reconstruction.scope.eventCount} events across {reconstruction.scope.sourceCount} sources.</li>
        <li>Observed range: {reconstruction.scope.firstSeen ?? "No events"} to {reconstruction.scope.lastSeen ?? "No events"}.</li>
        <li>{reconstruction.detectionReferences.length} detection-rule finding(s) · {reconstruction.mitreReferences.length} ATT&CK candidate(s).</li>
      </ul>
      <button type="button" className="secondary-button" onClick={() => saveReport(lab.id + "-incident-reconstruction.json", reconstruction)}>Export reconstruction JSON</button>
      <h5>Chronological reconstruction</h5>
      <ol>{reconstruction.timeline.map(item => <li key={item.event.id}>
        <strong>{item.event.time} · {item.event.id}</strong>
        <p>{item.event.source} · {item.event.actor} → {item.event.asset}</p>
        <p>{item.event.action} / {item.event.outcome}</p>
        {item.detectionRuleIds.length > 0 && <p><strong>Detection matches:</strong> {item.detectionRuleIds.join(", ")}</p>}
        {item.mitreCandidateIds.length > 0 && <p><strong>ATT&CK candidates:</strong> {item.mitreCandidateIds.join(", ")}</p>}
      </li>)}</ol>
      <h5>Entity activity sequences</h5>
      <div style={{ overflowX: "auto" }}><table>
        <thead><tr><th scope="col">Entity type</th><th scope="col">Entity</th><th scope="col">Events</th><th scope="col">First observed</th><th scope="col">Last observed</th></tr></thead>
        <tbody>{reconstruction.entitySequences.map(sequence => <tr key={sequence.entityType + sequence.entity}>
          <td>{sequence.entityType}</td><td>{sequence.entity}</td><td>{sequence.eventIds.join(", ")}</td><td>{sequence.firstSeen}</td><td>{sequence.lastSeen}</td>
        </tr>)}</tbody>
      </table></div>
      <h5>Interpretation boundaries</h5>
      <ul>{reconstruction.interpretation.map(item => <li key={item}>{item}</li>)}</ul>
      <button type="button" className="secondary-button" onClick={() => setTab("handover")}>Prepare analyst handover</button>
    </>}
    {tab === "hypotheses" && <>
      <h4>Compare competing explanations</h4>
      {plan.hypotheses.map(hypothesis => {
        const claim = draft.claims[hypothesis.id] ?? blankClaim;
        return <article className="guided-exercise" key={hypothesis.id}>
          <h5>{hypothesis.title}</h5><p>{hypothesis.prompt}</p>
          <label>Assessment <select value={claim.assessment} onChange={event => patchClaim(hypothesis.id, { assessment: event.target.value as Assessment })}>
            <option value="inconclusive">Inconclusive</option><option value="supported">Supported</option><option value="contradicted">Contradicted</option>
          </select></label>
          <label>Confidence <select value={claim.confidence} onChange={event => patchClaim(hypothesis.id, { confidence: event.target.value as Confidence })}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select></label>
          <Citations events={events} selected={claim.evidence} onChange={evidence => patchClaim(hypothesis.id, { evidence })} />
          <p>{claim.evidence.length} cited event records. Confidence is an analyst judgement, not an integrity score.</p>
          <label>Reasoning and alternative explanations<textarea rows={3} maxLength={2000} value={claim.rationale} onChange={event => patchClaim(hypothesis.id, { rationale: event.target.value })} /></label>
        </article>;
      })}
      <button type="button" className="secondary-button" onClick={() => setTab("response")}>Plan response</button>
    </>}
    {tab === "response" && <>
      <h4>Choose a proportionate defensive response</h4>
      {plan.decisions.map(decision => <label key={decision.id} style={{ display: "block" }}>
        <input type="radio" name={"decision-" + lab.id} checked={draft.decision === decision.id} onChange={() => { setDraft(previous => ({ ...previous, decision: decision.id })); setFeedback(false); }} /> {decision.title}
      </label>)}
      <Citations events={events} selected={draft.decisionEvidence} onChange={decisionEvidence => setDraft(previous => ({ ...previous, decisionEvidence }))} />
      <label>Justification<textarea rows={3} maxLength={2000} value={draft.decisionRationale} onChange={event => setDraft(previous => ({ ...previous, decisionRationale: event.target.value }))} /></label>
      <button type="button" className="secondary-button" disabled={!draft.decision} onClick={() => setFeedback(!feedback)}>{feedback ? "Hide response feedback" : "Review response"}</button>
      {feedback && <p role="status">{plan.decisions.find(decision => decision.id === draft.decision)?.feedback}</p>}
      <label>Evidence limitations<textarea rows={3} maxLength={2000} value={draft.limitations} onChange={event => setDraft(previous => ({ ...previous, limitations: event.target.value }))} /></label>
      <label>Follow-up plan<textarea rows={3} maxLength={2000} value={draft.nextSteps} onChange={event => setDraft(previous => ({ ...previous, nextSteps: event.target.value }))} /></label>
      <button type="button" className="secondary-button" onClick={() => setTab("handover")}>Prepare handover</button>
    </>}
    {tab === "handover" && <>
      <h4>Case handover</h4>
      <p role="status">{review.ready ? "All structural requirements met. This does not validate the correctness of your reasoning." : "Complete the following before exporting a handover:"}</p>
      {!review.ready && <ul>{review.missing.map(item => <li key={item}>{item}</li>)}</ul>}
      <details><summary>Analyst self-review guidance</summary><p>{plan.review}</p><ul>{lab.rubric.map(item => <li key={item}>{item}</li>)}</ul></details>
      <button type="button" className="secondary-button" disabled={!review.ready} onClick={() => saveReport(lab.id + "-advanced-handover.json", buildHandover(lab, plan, draft, events))}>Export structured handover</button>
    </>}
    <p>Drafts remain local to your device and award no XP or competitive credit. Save a working draft before leaving or switching cases.</p>
    <button type="button" className="secondary-button" onClick={() => { setDraft(newDraft()); setTab("timeline"); setFeedback(false); setDraftMessage("Investigation draft reset."); }}>Reset investigation draft</button>
  </section>;
}
