import type { EvidenceEvent } from "./investigationEngine";
import { detectionRules, evaluateDetectionRule, validateDetectionRule, type DetectionRule } from "./investigationDetection";

export type DetectionTestScenario = {
  id: string;
  title: string;
  description: string;
  events: EvidenceEvent[];
  expectedRuleIds: string[];
  label: "positive" | "negative";
};

export type RuleEffectiveness = {
  ruleId: string;
  ruleName: string;
  truePositives: number;
  falsePositives: number;
  trueNegatives: number;
  falseNegatives: number;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  scenarioCount: number;
  caveat: string;
};

export type RuleConfigurationResult = {
  threshold: number;
  windowMinutes: number;
  truePositives: number;
  falsePositives: number;
  trueNegatives: number;
  falseNegatives: number;
  precision: number | null;
  recall: number | null;
  f1: number | null;
};

function event(id: string, minute: number, actor: string, asset: string, action: string, outcome: string): EvidenceEvent {
  return {
    id,
    time: new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString().replace(".000Z", "Z"),
    actor, asset, action, outcome, source: "synthetic-detection-test"
  };
}

/** Explicitly labelled synthetic scenarios; never label operational case data automatically. */
export const detectionTestScenarios: DetectionTestScenario[] = [
  {
    id: "TEST-AUTH-01",
    title: "Burst of denied authentication",
    description: "Three denied sign-in records for one test identity inside ten minutes.",
    label: "positive",
    expectedRuleIds: ["CB-DET-001"],
    events: [event("TA-01", 1, "test-user-a", "idp-test", "signin", "denied"), event("TA-02", 4, "test-user-a", "idp-test", "signin", "denied"), event("TA-03", 7, "test-user-a", "idp-test", "signin", "denied")]
  },
  {
    id: "TEST-AUTH-02",
    title: "Single denied authentication",
    description: "One denied sign-in only; below the repeated-event threshold.",
    label: "negative",
    expectedRuleIds: [],
    events: [event("TB-01", 2, "test-user-b", "idp-test", "signin", "denied")]
  },
  {
    id: "TEST-READ-01",
    title: "Repeated denied resource reads",
    description: "Two denied reads by one test identity against a resource within fifteen minutes.",
    label: "positive",
    expectedRuleIds: ["CB-DET-002"],
    events: [event("TC-01", 10, "test-user-c", "finance-test", "read", "denied"), event("TC-02", 18, "test-user-c", "finance-test", "read", "denied")]
  },
  {
    id: "TEST-READ-02",
    title: "Successful resource reads",
    description: "Successful reads do not satisfy the denied-read rule.",
    label: "negative",
    expectedRuleIds: [],
    events: [event("TD-01", 20, "test-user-d", "finance-test", "read", "allowed"), event("TD-02", 22, "test-user-d", "finance-test", "read", "allowed")]
  },
  {
    id: "TEST-CHANGE-01",
    title: "Permission grant for review",
    description: "One successful permission grant is expected to be surfaced for change-control review.",
    label: "positive",
    expectedRuleIds: ["CB-DET-003"],
    events: [event("TE-01", 30, "test-admin-e", "cloud-test", "grant", "allowed")]
  },
  {
    id: "TEST-MIXED-01",
    title: "Unrelated normal activity",
    description: "A successful sign-in and a denied unrelated action should not match the seeded rules.",
    label: "negative",
    expectedRuleIds: [],
    events: [event("TF-01", 40, "test-user-f", "idp-test", "signin", "allowed"), event("TF-02", 41, "test-user-f", "app-test", "update", "denied")]
  }
];

function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

function metrics(tp: number, fp: number, tn: number, fn: number) {
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);
  const f1 = precision === null || recall === null || precision + recall === 0
    ? null
    : 2 * precision * recall / (precision + recall);
  return { precision, recall, f1 };
}

export function evaluateRuleEffectiveness(
  rule: DetectionRule,
  scenarios: DetectionTestScenario[] = detectionTestScenarios
): RuleEffectiveness {
  const errors = validateDetectionRule(rule);
  if (errors.length) throw new Error(errors.join(" "));
  const scenarioIds = new Set<string>();
  for (const scenario of scenarios) {
    if (!scenario.id || scenarioIds.has(scenario.id) ||
      !["positive", "negative"].includes(scenario.label) ||
      new Set(scenario.events.map(item => item.id)).size !== scenario.events.length ||
      scenario.events.some(item => !item.id || !Number.isFinite(Date.parse(item.time))) ||
      new Set(scenario.expectedRuleIds).size !== scenario.expectedRuleIds.length) {
      throw new Error("Detection test pack contains invalid or duplicate scenarios");
    }
    scenarioIds.add(scenario.id);
  }
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const scenario of scenarios) {
    const expected = scenario.expectedRuleIds.includes(rule.id);
    const predicted = evaluateDetectionRule(rule, scenario.events).length > 0;
    if (expected && predicted) tp++;
    else if (!expected && predicted) fp++;
    else if (!expected && !predicted) tn++;
    else fn++;
  }
  return {
    ruleId: rule.id, ruleName: rule.name,
    truePositives: tp, falsePositives: fp, trueNegatives: tn, falseNegatives: fn,
    ...metrics(tp, fp, tn, fn),
    scenarioCount: scenarios.length,
    caveat: "Metrics describe this small, explicitly labelled synthetic test pack only. They are not estimates of production performance."
  };
}

export function evaluateDetectionEffectiveness(scenarios: DetectionTestScenario[] = detectionTestScenarios): RuleEffectiveness[] {
  return detectionRules.map(rule => evaluateRuleEffectiveness(rule, scenarios));
}

/** Compare threshold/window variants against the same labelled scenarios. */
export function compareRuleConfigurations(
  rule: DetectionRule,
  thresholds: number[],
  windows: number[],
  scenarios: DetectionTestScenario[] = detectionTestScenarios
): RuleConfigurationResult[] {
  const results: RuleConfigurationResult[] = [];
  for (const threshold of thresholds) {
    for (const windowMinutes of windows) {
      const candidate = { ...rule, threshold, windowMinutes };
      const errors = validateDetectionRule(candidate);
      if (errors.length) throw new Error(errors.join(" "));
      const measured = evaluateRuleEffectiveness(candidate, scenarios);
      results.push({
        threshold, windowMinutes,
        truePositives: measured.truePositives,
        falsePositives: measured.falsePositives,
        trueNegatives: measured.trueNegatives,
        falseNegatives: measured.falseNegatives,
        precision: measured.precision,
        recall: measured.recall,
        f1: measured.f1
      });
    }
  }
  return results;
}
