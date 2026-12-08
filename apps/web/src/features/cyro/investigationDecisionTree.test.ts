import { describe, expect, it } from "vitest";
import { getInvestigationDecisionTree } from "./investigationDecisionTree";

describe("Guardian investigation decision tree", () => {
  const scenarioIds = ["authentication-anomaly", "public-test-endpoint", "unexpected-data-export"];

  it("provides three ordered decision steps for every supported scenario", () => {
    for (const id of scenarioIds) {
      const steps = getInvestigationDecisionTree(id);
      expect(steps).toHaveLength(3);
      expect(new Set(steps.map((step) => step.id)).size).toBe(3);
      for (const step of steps) {
        expect(step.title.length).toBeGreaterThan(8);
        expect(step.prompt).toContain("?");
        expect(step.context.length).toBeGreaterThan(35);
        expect(step.options).toHaveLength(3);
        expect(new Set(step.options.map((option) => option.id)).size).toBe(3);
        for (const option of step.options) {
          expect(option.label.length).toBeGreaterThan(8);
          expect(option.reasoning.length).toBeGreaterThan(35);
          expect(option.tradeOff.length).toBeGreaterThan(25);
          expect(option.nextEvidence.length).toBeGreaterThan(20);
          expect(option.nextQuestion).toContain("?");
        }
      }
    }
  });

  it("keeps decision paths scenario-specific", () => {
    const trees = scenarioIds.map((id) => getInvestigationDecisionTree(id));
    expect(new Set(trees.map((tree) => tree[0].title)).size).toBe(3);
    expect(new Set(trees.map((tree) => tree[2].prompt)).size).toBe(3);
  });

  it("returns no steps for an unknown scenario", () => {
    expect(getInvestigationDecisionTree("unknown")).toEqual([]);
  });

  it("does not add scores, probabilities or XP to decision options", () => {
    for (const id of scenarioIds) {
      for (const step of getInvestigationDecisionTree(id)) {
        for (const option of step.options) {
          expect(option).not.toHaveProperty("score");
          expect(option).not.toHaveProperty("probability");
          expect(option).not.toHaveProperty("xp");
          expect(option).not.toHaveProperty("isCorrect");
        }
      }
    }
  });
});
