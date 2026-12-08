import { describe, expect, it } from "vitest";
import { getScenarioHypotheses } from "./investigationHypotheses";

describe("Guardian investigation hypothesis register", () => {
  it("provides three distinct hypotheses for every supported scenario", () => {
    for (const scenarioId of ["authentication-anomaly", "public-test-endpoint", "unexpected-data-export"]) {
      const hypotheses = getScenarioHypotheses(scenarioId);
      expect(hypotheses).toHaveLength(3);
      expect(new Set(hypotheses.map((item) => item.id)).size).toBe(3);
      for (const item of hypotheses) {
        expect(item.title.length).toBeGreaterThan(20);
        expect(item.supportingEvidence.length).toBeGreaterThan(30);
        expect(item.alternativeExplanation.length).toBeGreaterThan(30);
        expect(item.disconfirmingEvidence.length).toBeGreaterThan(30);
        expect(item.nextValidation.length).toBeGreaterThan(30);
      }
    }
  });

  it("returns no hypotheses for an unknown scenario", () => {
    expect(getScenarioHypotheses("unknown")).toEqual([]);
  });

  it("does not assign confidence, probability or correctness scores", () => {
    const all = ["authentication-anomaly", "public-test-endpoint", "unexpected-data-export"]
      .flatMap(getScenarioHypotheses);
    for (const item of all) {
      expect(item).not.toHaveProperty("confidence");
      expect(item).not.toHaveProperty("probability");
      expect(item).not.toHaveProperty("score");
      expect(item).not.toHaveProperty("isCorrect");
    }
  });
});
