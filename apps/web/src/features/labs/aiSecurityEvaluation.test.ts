import { describe, expect, it } from "vitest";
import { aiSecurityCases, evaluateAiSecurityAnswer } from "./aiSecurityEvaluation";

describe("AI Security Evaluation Studio", () => {
  it("provides six distinct defensive scenarios across core AI application risks", () => {
    expect(aiSecurityCases).toHaveLength(6);
    expect(new Set(aiSecurityCases.map((item) => item.id)).size).toBe(6);
    expect(aiSecurityCases.map((item) => item.id)).toEqual([
      "direct-injection", "indirect-injection", "sensitive-disclosure",
      "excessive-agency", "unsafe-output", "model-supply-chain"
    ]);
  });

  it("requires exactly one known answer and returns a deterministic explanation", () => {
    for (const scenario of aiSecurityCases) {
      expect(evaluateAiSecurityAnswer(scenario.id, scenario.correctOptionId)?.correct).toBe(true);
      const wrong = scenario.options.find((option) => option.id !== scenario.correctOptionId)!;
      expect(evaluateAiSecurityAnswer(scenario.id, wrong.id)?.correct).toBe(false);
      expect(evaluateAiSecurityAnswer(scenario.id, wrong.id)?.explanation.length).toBeGreaterThan(40);
    }
  });

  it("rejects unknown case and option identifiers", () => {
    expect(evaluateAiSecurityAnswer("unknown", "x")).toBeNull();
    expect(evaluateAiSecurityAnswer(aiSecurityCases[0].id, "unknown")).toBeNull();
  });

  it("includes a concrete control and reproducible verification step for every case", () => {
    for (const scenario of aiSecurityCases) {
      expect(scenario.control.length).toBeGreaterThan(40);
      expect(scenario.verification.length).toBeGreaterThan(40);
      expect(scenario.references.length).toBeGreaterThan(0);
      expect(scenario.options).toHaveLength(4);
    }
  });

  it("clearly scopes every case to synthetic evidence and defensive learning", () => {
    for (const scenario of aiSecurityCases) {
      expect(scenario.evidence.toLowerCase()).toContain("synthetic");
      expect(scenario.level).toMatch(/Beginner|Practitioner|Advanced/);
    }
  });
});
