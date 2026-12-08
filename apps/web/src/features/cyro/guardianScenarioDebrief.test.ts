import { describe, expect, it } from "vitest";
import { buildGuardianScenarioDebrief } from "./guardianScenarioDebrief";
import { guardianPerspectiveScenarios } from "./guardianPerspectiveLab";
import { getScenarioHypotheses } from "./investigationHypotheses";

describe("CYRO scenario debrief export", () => {
  it("includes the scenario facts, unknowns, three perspectives and balanced sequence", () => {
    const scenario = guardianPerspectiveScenarios[0];
    const report = buildGuardianScenarioDebrief(scenario);
    expect(report).toContain(scenario.title);
    for (const fact of scenario.knownFacts) expect(report).toContain(fact);
    for (const unknown of scenario.notEstablished) expect(report).toContain(unknown);
    for (const event of scenario.timelineEvents) expect(report).toContain(event.event);
    for (const gap of scenario.timelineGaps) expect(report).toContain(gap);
    for (const source of scenario.evidenceSources) {
      expect(report).toContain(source.sourceName);
      expect(report).toContain(source.corroborationCheck);
    }
    for (const step of scenario.preservationPlan) {
      expect(report).toContain(step.label);
      expect(report).toContain(step.caution);
    }
    for (const hypothesis of getScenarioHypotheses(scenario.id)) {
      expect(report).toContain(hypothesis.title);
      expect(report).toContain(hypothesis.alternativeExplanation);
      expect(report).toContain(hypothesis.disconfirmingEvidence);
      expect(report).toContain(hypothesis.nextValidation);
    }
    for (const perspective of Object.values(scenario.perspectives)) {
      expect(report).toContain(perspective.focus);
      expect(report).toContain(perspective.safeNextStep);
      expect(report).toContain(perspective.blindSpot);
    }
    for (const step of scenario.synthesis) expect(report).toContain(step);
  });

  it("includes evidence classifications and response trade-offs with reassessment conditions", () => {
    const report = buildGuardianScenarioDebrief(guardianPerspectiveScenarios[1]);
    expect(report).toContain("Observed fact");
    expect(report).toContain("Inference");
    expect(report).toContain("Not established");
    for (const option of guardianPerspectiveScenarios[1].responseOptions) {
      expect(report).toContain(option.label);
      expect(report).toContain(option.reassessWhen);
      expect(report).toContain(option.simulatedOutcome);
      expect(report).toContain(option.newEvidence);
      expect(report).toContain(option.nextQuestion);
    }
  });

  it("labels the output as hypothetical and excludes learner answers", () => {
    const report = buildGuardianScenarioDebrief(guardianPerspectiveScenarios[2]);
    expect(report).toContain("Hypothetical learning exercise");
    expect(report).toContain("No learner answers or personal notes are included");
    expect(report).not.toContain("preferred_path");
  });

  it("builds a distinct debrief for every available scenario", () => {
    const reports = guardianPerspectiveScenarios.map(buildGuardianScenarioDebrief);
    expect(new Set(reports).size).toBe(guardianPerspectiveScenarios.length);
  });
});
