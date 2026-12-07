import { describe, expect, it } from "vitest";
import { evaluateEvidenceClassification, guardianPerspectiveScenarios, findGuardianPerspectiveScenario } from "./guardianPerspectiveLab";

describe("CYRO Guardian Perspective Lab", () => {
  it("provides three distinct neutral scenarios", () => {
    expect(guardianPerspectiveScenarios).toHaveLength(3);
    expect(new Set(guardianPerspectiveScenarios.map((scenario) => scenario.id)).size).toBe(3);
  });

  it("includes all three Guardian perspectives in every scenario", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(Object.keys(scenario.perspectives).sort()).toEqual(["phantom", "rogue", "sentinel"]);
      for (const perspective of Object.values(scenario.perspectives)) {
        expect(perspective.focus.length).toBeGreaterThan(20);
        expect(perspective.firstQuestion).toContain("?");
        expect(perspective.safeNextStep.length).toBeGreaterThan(30);
        expect(perspective.blindSpot.length).toBeGreaterThan(20);
      }
    }
  });

  it("separates known facts from unproven assumptions", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.knownFacts.length).toBeGreaterThanOrEqual(3);
      expect(scenario.notEstablished.length).toBeGreaterThanOrEqual(3);
      expect(scenario.reflectionPrompt).toContain("?");
    }
  });

  it("provides one observed fact, inference and unestablished claim per scenario", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.evidenceStatements).toHaveLength(3);
      expect(scenario.evidenceStatements.map((item) => item.classification).sort())
        .toEqual(["inference", "not-established", "observed"]);
      for (const item of scenario.evidenceStatements) {
        expect(item.statement).toContain(".");
        expect(item.explanation.length).toBeGreaterThan(35);
      }
    }
  });

  it("returns immediate, non-scored feedback for correct and incorrect evidence labels", () => {
    const statement = guardianPerspectiveScenarios[0].evidenceStatements[0];
    expect(evaluateEvidenceClassification(statement, null)).toBeNull();
    expect(evaluateEvidenceClassification(statement, "observed")).toMatchObject({ isCorrect: true, expected: "observed" });
    expect(evaluateEvidenceClassification(statement, "inference")).toMatchObject({ isCorrect: false, expected: "observed" });
  });

  it("provides proportionate, premature and insufficient response trade-offs for every scenario", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.responseOptions).toHaveLength(3);
      expect(scenario.responseOptions.map((option) => option.posture).sort())
        .toEqual(["insufficient", "premature", "proportionate"]);
      for (const option of scenario.responseOptions) {
        expect(option.label.length).toBeGreaterThan(8);
        expect(option.action.length).toBeGreaterThan(30);
        expect(option.rationale.length).toBeGreaterThan(35);
        expect(option.reassessWhen.length).toBeGreaterThan(30);
      }
    }
  });

  it("provides a clearly labelled fictional next beat for every response choice", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      for (const option of scenario.responseOptions) {
        expect(option.simulatedOutcome.length).toBeGreaterThan(45);
        expect(option.newEvidence.length).toBeGreaterThan(30);
        expect(option.nextQuestion).toContain("?");
      }
    }
  });

  it("provides a source-labelled chronological timeline and investigation gaps", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.timelineEvents).toHaveLength(5);
      expect(scenario.timelineEvents.map((event) => event.sequence)).toEqual([1, 2, 3, 4, 5]);
      for (const event of scenario.timelineEvents) {
        expect(event.timeLabel).toMatch(/^\d{2}:\d{2}$/);
        expect(event.event.length).toBeGreaterThan(15);
        expect(event.source.length).toBeGreaterThan(3);
        expect(["observed", "reported", "inferred"]).toContain(event.confidence);
      }
      expect(scenario.timelineGaps.length).toBeGreaterThanOrEqual(3);
      expect(scenario.timelineEvents.some((event) => event.confidence === "inferred")).toBe(true);
      expect(scenario.timelineEvents.some((event) => event.confidence === "reported")).toBe(true);
    }
  });

  it("maps source provenance, limits and corroboration checks for each scenario", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.evidenceSources).toHaveLength(4);
      for (const source of scenario.evidenceSources) {
        expect(source.sourceName.length).toBeGreaterThan(5);
        expect(source.whatItSupports.length).toBeGreaterThan(30);
        expect(source.whatItDoesNotProve.length).toBeGreaterThan(30);
        expect(source.corroborationCheck.length).toBeGreaterThan(30);
        expect(["system-record", "direct-observation", "reported-statement", "analyst-inference"]).toContain(source.provenance);
        expect(source).not.toHaveProperty("confidence");
      }
    }
  });

  it("provides a safe, scenario-specific evidence preservation plan", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.preservationPlan).toHaveLength(4);
      expect(new Set(scenario.preservationPlan.map((step) => step.id)).size).toBe(4);
      for (const step of scenario.preservationPlan) {
        expect(step.label.length).toBeGreaterThan(25);
        expect(step.rationale.length).toBeGreaterThan(30);
        expect(step.caution.length).toBeGreaterThan(30);
      }
    }
  });

  it("offers a balanced synthesis without scores or identity changes", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(scenario.synthesis.length).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(scenario)).not.toMatch(/\b(?:xp|score|rank|faction membership)\b/i);
    }
  });

  it("returns a scenario only for a known identifier", () => {
    expect(findGuardianPerspectiveScenario("authentication-anomaly")?.title).toBe("Unusual authentication activity");
    expect(findGuardianPerspectiveScenario("unknown-scenario")).toBeUndefined();
  });
});
