import { describe, expect, it } from "vitest";
import { datasetInvestigations } from "./datasetInvestigationData";
import { assessDraft, buildHandover, exportInvestigationDraft, importInvestigationDraft, newDraft, parseEvents, plans, toggleId, type InvestigationDraft } from "./investigationEngine";
import { buildCorrelationGraph } from "./investigationCorrelation";
import { verifyEvidenceProvenance } from "./investigationProvenance";
import { mapMitreCandidates } from "./investigationMitre";
import { detectionRules, evaluateDetectionLibrary, evaluateDetectionRule, validateDetectionRule } from "./investigationDetection";
import { buildIncidentReconstruction } from "./investigationReconstruction";
import { compareRuleConfigurations, detectionTestScenarios, evaluateDetectionEffectiveness, evaluateRuleEffectiveness } from "./investigationDetectionAnalytics";
import { buildDetectionCoverageReport } from "./investigationCoverage";

const labs = datasetInvestigations;
function readyDraft(index: number): InvestigationDraft {
  const lab = labs[index];
  const events = parseEvents(lab);
  const plan = plans[lab.id];
  const ids = events.map(event => event.id);
  return {
    pinned: ids,
    claims: Object.fromEntries(plan.hypotheses.map(hypothesis => [hypothesis.id, {
      assessment: "inconclusive" as const, confidence: "low" as const, evidence: ids.slice(0, 2),
      rationale: "The observed records alone do not establish the full explanation."
    }])),
    decision: plan.decisions[0].id, decisionEvidence: ids.slice(0, 2),
    decisionRationale: "The evidence requires independent validation before final disposition.",
    limitations: "No independent verification of scope is available.",
    nextSteps: "Request and review independent supporting evidence."
  };
}
describe("Advanced investigation engine", () => {
  it("supports every existing investigation and produces sorted, distinct rows", () => {
    expect(labs.map(lab => parseEvents(lab).length)).toEqual([9, 9, 8]);
    for (const lab of labs) {
      expect(plans[lab.id].hypotheses.length).toBeGreaterThanOrEqual(2);
      const events = parseEvents(lab);
      expect(new Set(events.map(event => event.id)).size).toBe(events.length);
      expect(events.map(event => event.time)).toEqual(events.map(event => event.time).sort());
    }
  });
  it("rejects duplicated or malformed fixture records", () => {
    const lab = structuredClone(labs[0]);
    lab.evidence.push(lab.evidence[0]);
    expect(() => parseEvents(lab)).toThrow("Invalid bundled event");
    lab.evidence[0].content = '{"id":"bad"}';
    expect(() => parseEvents(lab)).toThrow("Invalid bundled event");
  });
  it("requires citations, cross-source timeline and written reasoning", () => {
    const lab = labs[0], events = parseEvents(lab), plan = plans[lab.id];
    expect(assessDraft(newDraft(), plan, events).ready).toBe(false);
    expect(() => buildHandover(lab, plan, newDraft(), events)).toThrow("Incomplete");
    const draft = readyDraft(0);
    draft.pinned = events.filter(event => event.source === events[0].source).map(event => event.id);
    expect(assessDraft(draft, plan, events).ready).toBe(false);
  });
  it("rejects unknown, duplicated and foreign case citations", () => {
    const lab = labs[0], events = parseEvents(lab), plan = plans[lab.id];
    for (const ids of [["foreign-event"], [events[0].id, events[0].id], [parseEvents(labs[1])[0].id]]) {
      const draft = readyDraft(0);
      draft.claims[plan.hypotheses[0].id].evidence = ids;
      expect(assessDraft(draft, plan, events).ready).toBe(false);
    }
  });
  it("exports versioned practice-only reports with cited event records and artifact digests", () => {
    labs.forEach((lab, index) => {
      const plan = plans[lab.id], events = parseEvents(lab), draft = readyDraft(index);
      expect(assessDraft(draft, plan, events).ready).toBe(true);
      const report = buildHandover(lab, plan, draft, events);
      expect(report.caseId).toBe(lab.id);
      expect(report.practiceOnly).toBe(true);
      expect(report.independentlyVerified).toBe(false);
      expect(report.sourceDigest).toBe(lab.sourceDigest);
      expect(report.timeline).toEqual(events);
      expect(report.artifacts).toEqual(lab.evidence.map(({ name, sha256 }) => ({ name, sha256 })));
      expect(report.hypotheses[0].citations).toEqual(events.slice(0, 2));
    });
  });
  it("round-trips an unfinished draft without requiring a completed handover", () => {
    const lab = labs[0], plan = plans[lab.id], events = parseEvents(lab);
    const draft = newDraft();
    draft.pinned = [events[0].id, events[2].id];
    draft.claims[plan.hypotheses[0].id] = {
      assessment: "inconclusive", confidence: "low", evidence: [events[0].id],
      rationale: "More independent evidence is required."
    };
    const file = exportInvestigationDraft(lab, plan, draft, events);
    expect(file.practiceOnly).toBe(true);
    expect(importInvestigationDraft(file, lab, plan, events)).toEqual(draft);
  });
  it("rejects a draft from another case or changed evidence pack", () => {
    const lab = labs[0], plan = plans[lab.id], events = parseEvents(lab);
    const file = exportInvestigationDraft(lab, plan, newDraft(), events);
    expect(() => importInvestigationDraft(file, labs[1], plans[labs[1].id], parseEvents(labs[1]))).toThrow("does not match");
    expect(() => importInvestigationDraft({ ...file, sourceDigest: "changed" }, lab, plan, events)).toThrow("does not match");
  });
  it("rejects unknown event IDs, duplicate selections and unknown fields", () => {
    const lab = labs[0], plan = plans[lab.id], events = parseEvents(lab);
    const file = exportInvestigationDraft(lab, plan, newDraft(), events);
    expect(() => importInvestigationDraft({ ...file, draft: { ...file.draft, pinned: ["unknown"] } }, lab, plan, events)).toThrow("invalid selections");
    expect(() => importInvestigationDraft({ ...file, draft: { ...file.draft, pinned: [events[0].id, events[0].id] } }, lab, plan, events)).toThrow("invalid selections");
    expect(() => importInvestigationDraft({ ...file, extra: true }, lab, plan, events)).toThrow("does not match");
  });
  it("rejects malformed claim assessments and oversized text", () => {
    const lab = labs[0], plan = plans[lab.id], events = parseEvents(lab);
    const draft = newDraft();
    draft.claims[plan.hypotheses[0].id] = {
      assessment: "inconclusive", confidence: "low", evidence: [], rationale: ""
    };
    const file = exportInvestigationDraft(lab, plan, draft, events);
    expect(() => importInvestigationDraft({ ...file, draft: { ...file.draft, claims: { [plan.hypotheses[0].id]: { ...file.draft.claims[plan.hypotheses[0].id], confidence: "certain" } } } }, lab, plan, events)).toThrow("Invalid hypothesis");
    expect(() => importInvestigationDraft({ ...file, draft: { ...file.draft, limitations: "x".repeat(2001) } }, lab, plan, events)).toThrow("invalid selections");
  });
  it("builds explicit actor and asset nodes with evidence-backed direct relationships", () => {
    const graph = buildCorrelationGraph(parseEvents(labs[0]));
    expect(graph.summary.actors).toBeGreaterThan(0);
    expect(graph.summary.assets).toBeGreaterThan(0);
    expect(graph.edges.filter(edge => edge.kind === "performed")).toHaveLength(9);
    expect(graph.edges.filter(edge => edge.interpretation === "directly_observed").every(edge => edge.evidenceIds.length === 1)).toBe(true);
  });
  it("only links adjacent same-entity events within the configured window", () => {
    const events = parseEvents(labs[0]);
    const graph = buildCorrelationGraph(events, 3);
    expect(graph.edges.filter(edge => edge.interpretation === "temporal_association").every(edge => edge.intervalMinutes !== null && edge.intervalMinutes <= 3 && edge.evidenceIds.length === 2)).toBe(true);
    expect(buildCorrelationGraph(events, 0).summary.temporalAssociations).toBe(0);
  });
  it("rejects invalid windows, duplicate event IDs and oversized graphs", () => {
    const events = parseEvents(labs[0]);
    expect(() => buildCorrelationGraph(events, -1)).toThrow("Correlation window");
    expect(() => buildCorrelationGraph([...events, events[0]])).toThrow("invalid or duplicate");
    expect(() => buildCorrelationGraph(Array.from({ length: 1001 }, (_, index) => ({ ...events[0], id: "E-" + index })))).toThrow("1000 events");
  });
  it("verifies known SHA-256 bytes and reports per-file event coverage", async () => {
    const lab = structuredClone(labs[0]);
    lab.evidence = [{ name: "abc.txt", content: "abc", sha256: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" }];
    const events = [{ ...parseEvents(labs[0])[0], source: "abc.txt" }];
    const report = await verifyEvidenceProvenance(lab, events);
    expect(report.artifacts[0].status).toBe("verified");
    expect(report.summary.verified).toBe(1);
    expect(report.artifacts[0].eventCount).toBe(1);
  });
  it("detects tampered content, malformed manifests and unavailable crypto", async () => {
    const lab = structuredClone(labs[0]);
    lab.evidence = [
      { name: "tampered.txt", content: "different", sha256: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" },
      { name: "bad.txt", content: "x", sha256: "not-a-digest" },
      { name: "unavailable.txt", content: "x", sha256: "a".repeat(64) }
    ];
    const report = await verifyEvidenceProvenance(lab, []);
    expect(report.artifacts.map(item => item.status)).toEqual(["mismatch", "invalid_manifest", "mismatch"]);
    const unavailable = await verifyEvidenceProvenance(lab, [], async () => { throw new Error("no crypto"); });
    expect(unavailable.artifacts[0].status).toBe("unavailable");
    expect(unavailable.artifacts[2].status).toBe("unavailable");
  });
  it("maps successful sign-ins to a cautious Valid Accounts candidate with source IDs", () => {
    const events = parseEvents(labs[0]);
    const candidates = mapMitreCandidates(events);
    const validAccounts = candidates.find(item => item.techniqueId === "T1078");
    expect(validAccounts).toBeDefined();
    expect(validAccounts?.status).toBe("candidate_for_review");
    expect(validAccounts?.evidenceIds).toContain("I-04");
    expect(validAccounts?.caveat).toContain("does not establish misuse");
    expect(validAccounts?.requiredCorroboration.length).toBeGreaterThan(1);
  });
  it("maps generic successful grants only to parent Account Manipulation and demands context", () => {
    const candidates = mapMitreCandidates(parseEvents(labs[1]));
    const accountManipulation = candidates.find(item => item.techniqueId === "T1098");
    expect(accountManipulation).toBeDefined();
    expect(accountManipulation?.evidenceIds).toContain("A-03");
    expect(accountManipulation?.caveat).toContain("does not identify a specific ATT&CK sub-technique");
  });
  it("does not infer ATT&CK candidates from backup events or time proximity", () => {
    expect(mapMitreCandidates(parseEvents(labs[2]))).toEqual([]);
  });
  it("detects repeated denied sign-ins with exact event citations", () => {
    const events = parseEvents(labs[0]);
    const rule = detectionRules.find(item => item.id === "CB-DET-001")!;
    const findings = evaluateDetectionRule(rule, events);
    expect(findings.some(item => item.groupValue === "acct-blue" && item.matchedEventIds.includes("I-01") && item.matchedEventIds.includes("I-03"))).toBe(true);
    expect(findings.every(item => item.interpretation.includes("not proof"))).toBe(true);
  });
  it("detects repeated denied reads without claiming data access", () => {
    const events = parseEvents(labs[1]);
    const rule = detectionRules.find(item => item.id === "CB-DET-002")!;
    const findings = evaluateDetectionRule(rule, events);
    expect(findings.some(item => item.matchedEventIds.includes("C-02") && item.matchedEventIds.includes("C-05"))).toBe(true);
  });
  it("surfaces permission grants for change review and preserves evidence IDs", () => {
    const events = parseEvents(labs[1]);
    const rule = detectionRules.find(item => item.id === "CB-DET-003")!;
    const findings = evaluateDetectionRule(rule, events);
    expect(findings.some(item => item.matchedEventIds.includes("A-01") && item.matchedEventIds.includes("A-03"))).toBe(true);
  });
  it("validates rule thresholds and rejects malformed rule configuration", () => {
    const rule = structuredClone(detectionRules[0]);
    expect(validateDetectionRule(rule)).toEqual([]);
    expect(validateDetectionRule({ ...rule, threshold: 0 })).toContain("Threshold must be an integer from 1 to 100.");
    expect(() => evaluateDetectionRule({ ...rule, windowMinutes: 0 }, parseEvents(labs[0]))).toThrow("Window must be an integer");
  });
  it("evaluates the whole detection library for each case without mutating events", () => {
    const events = parseEvents(labs[2]);
    const before = structuredClone(events);
    const results = evaluateDetectionLibrary(events);
    expect(results).toHaveLength(3);
    expect(events).toEqual(before);
    expect(results.every(item => item.rule.id.length > 0)).toBe(true);
  });
  it("reconstructs a stable chronological timeline with detection and ATT&CK references", () => {
    const events = parseEvents(labs[0]);
    const findings = evaluateDetectionLibrary(events).flatMap(item => item.findings);
    const candidates = mapMitreCandidates(events);
    const reconstruction = buildIncidentReconstruction(events, findings, candidates, labs[0].title);
    expect(reconstruction.scope.eventCount).toBe(events.length);
    expect(reconstruction.timeline.map(item => item.event.time)).toEqual(events.map(item => item.time));
    expect(reconstruction.timeline.every(item => item.sequence > 0)).toBe(true);
    expect(reconstruction.timeline.some(item => item.detectionRuleIds.length > 0)).toBe(true);
    expect(reconstruction.timeline.some(item => item.mitreCandidateIds.includes("T1078"))).toBe(true);
    expect(reconstruction.entitySequences.some(item => item.entityType === "actor" && item.entity === "acct-blue")).toBe(true);
    expect(reconstruction.interpretation.some(item => item.includes("not proof"))).toBe(true);
  });
  it("rejects duplicate events and dangling detection or ATT&CK evidence references", () => {
    const events = parseEvents(labs[0]);
    expect(() => buildIncidentReconstruction([...events, events[0]], [], [])).toThrow("invalid or duplicate");
    const invalidFinding = { ruleId: "X", ruleName: "bad", groupValue: "x", matchedEventIds: ["foreign"], firstSeen: events[0].time, lastSeen: events[0].time, threshold: 1, windowMinutes: 1, interpretation: "test" };
    expect(() => buildIncidentReconstruction(events, [invalidFinding], [])).toThrow("unknown event");
    const invalidCandidate = { techniqueId: "T0000", techniqueName: "bad", tactic: "test", reference: "https://attack.mitre.org/", status: "candidate_for_review" as const, evidenceIds: ["foreign"], rationale: "test", requiredCorroboration: [], caveat: "test" };
    expect(() => buildIncidentReconstruction(events, [], [invalidCandidate])).toThrow("unknown event");
  });
  it("supports empty evidence and rejects invalid titles or oversized timelines", () => {
    const empty = buildIncidentReconstruction([], [], []);
    expect(empty.scope.eventCount).toBe(0);
    expect(empty.scope.firstSeen).toBeNull();
    expect(() => buildIncidentReconstruction([], [], [], " ")).toThrow("title");
    const events = parseEvents(labs[0]);
    expect(() => buildIncidentReconstruction(Array.from({ length: 1001 }, (_, index) => ({ ...events[0], id: "R-" + index })), [], [])).toThrow("1000 events");
  });
  it("measures detection effectiveness against explicitly labelled synthetic scenarios", () => {
    const results = evaluateDetectionEffectiveness();
    expect(results).toHaveLength(detectionRules.length);
    const auth = results.find(item => item.ruleId === "CB-DET-001")!;
    expect(auth.truePositives).toBe(1);
    expect(auth.falsePositives).toBe(0);
    expect(auth.falseNegatives).toBe(0);
    expect(auth.precision).toBe(1);
    expect(auth.recall).toBe(1);
    expect(auth.caveat).toContain("not estimates of production performance");
    expect(detectionTestScenarios.every(item => item.id.length > 0)).toBe(true);
  });
  it("compares threshold and time-window variants without mutating active rules", () => {
    const rule = detectionRules[0];
    const before = structuredClone(rule);
    const results = compareRuleConfigurations(rule, [1, 2, 3], [5, 10]);
    expect(results).toHaveLength(6);
    expect(results.some(item => item.threshold === 2 && item.windowMinutes === 10 && item.f1 !== null)).toBe(true);
    expect(rule).toEqual(before);
  });
  it("returns undefined metrics when a labelled pack has no positive examples for a rule", () => {
    const negatives = detectionTestScenarios.filter(item => item.label === "negative");
    const result = evaluateRuleEffectiveness(detectionRules[0], negatives);
    expect(result.recall).toBeNull();
    expect(result.f1).toBeNull();
    expect(result.trueNegatives).toBe(negatives.length);
  });
  it("rejects duplicate or malformed labelled scenarios", () => {
    const duplicate = [detectionTestScenarios[0], detectionTestScenarios[0]];
    expect(() => evaluateDetectionEffectiveness(duplicate)).toThrow("invalid or duplicate");
  });
  it("reports conservative ATT&CK coverage and distinguishes gaps from partial signals", () => {
    const candidates = mapMitreCandidates(parseEvents(labs[0]));
    const report = buildDetectionCoverageReport(detectionRules, candidates);
    expect(report.summary.techniquesReviewed).toBe(2);
    expect(report.techniqueCoverage.find(item => item.techniqueId === "T1078")?.status).toBe("gap");
    expect(report.techniqueCoverage.find(item => item.techniqueId === "T1098")?.status).toBe("partial");
    expect(report.ruleCoverage.find(item => item.ruleId === "CB-DET-001")?.mappingStatus).toBe("not_mapped");
    expect(report.ruleCoverage.find(item => item.ruleId === "CB-DET-003")?.techniqueIds).toContain("T1098");
    expect(report.limitations.some(item => item.includes("not a complete"))).toBe(true);
  });
  it("marks a technique as a gap when its related detection rule is absent", () => {
    const report = buildDetectionCoverageReport(detectionRules.filter(rule => rule.id !== "CB-DET-003"));
    expect(report.techniqueCoverage.find(item => item.techniqueId === "T1098")?.status).toBe("gap");
  });
  it("rejects duplicate rule IDs in coverage input", () => {
    expect(() => buildDetectionCoverageReport([detectionRules[0], detectionRules[0]])).toThrow("duplicate or empty");
  });
  it("toggles selections without mutating input", () => {
    const ids = ["a"];
    expect(toggleId(ids, "b")).toEqual(["a", "b"]);
    expect(toggleId(ids, "a")).toEqual([]);
    expect(ids).toEqual(["a"]);
  });
});
