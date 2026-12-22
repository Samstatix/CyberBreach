import { describe, expect, it } from "vitest";
import { evaluateDetectionRule, validateDetectionRule, type DetectionRule } from "./investigationDetection";
import type { EvidenceEvent } from "./investigationEngine";

const events: EvidenceEvent[] = [
  { id: "E-1", time: "2026-12-22T09:00:00Z", actor: "user-a", asset: "vpn-01", action: "signin", outcome: "denied", source: "identity" },
  { id: "E-2", time: "2026-12-22T09:04:00Z", actor: "user-a", asset: "vpn-01", action: "signin", outcome: "denied", source: "identity" },
  { id: "E-3", time: "2026-12-22T09:08:00Z", actor: "user-a", asset: "vpn-01", action: "signin", outcome: "denied", source: "identity" },
  { id: "E-4", time: "2026-12-22T09:40:00Z", actor: "user-b", asset: "vpn-02", action: "signin", outcome: "allowed", source: "identity" },
];

const rule: DetectionRule = {
  id: "CUSTOM-001", name: "Repeated denied sign-ins", description: "Synthetic test rule",
  conditions: [
    { field: "action", operator: "equals", value: "signin" },
    { field: "outcome", operator: "equals", value: "denied" },
  ],
  threshold: 2, windowMinutes: 10, groupBy: "actor",
  rationale: "Review identity context and corroborating records.",
  limitations: ["Legitimate user mistakes can create repeated failures."],
};

describe("detection engineering rule evaluation", () => {
  it("validates a well-formed custom rule", () => {
    expect(validateDetectionRule(rule)).toEqual([]);
  });

  it("finds repeated matching events within the configured window", () => {
    const findings = evaluateDetectionRule(rule, events);
    expect(findings).toHaveLength(1);
    expect(findings[0].groupValue).toBe("user-a");
    expect(findings[0].matchedEventIds).toEqual(["E-1", "E-2", "E-3"]);
    expect(findings[0].interpretation).toContain("not proof");
  });

  it("does not trigger when matching events are outside the time window", () => {
    const findings = evaluateDetectionRule({ ...rule, windowMinutes: 2 }, events);
    expect(findings).toHaveLength(0);
  });

  it("supports contains matching without executing user-supplied code", () => {
    const containsRule = { ...rule, conditions: [{ field: "source" as const, operator: "contains" as const, value: "ident" }] };
    expect(evaluateDetectionRule(containsRule, events)).toHaveLength(1);
  });

  it("requires every configured condition to match", () => {
    const compound = { ...rule, conditions: [
      { field: "action" as const, operator: "equals" as const, value: "signin" },
      { field: "outcome" as const, operator: "equals" as const, value: "denied" },
    ] };
    expect(evaluateDetectionRule(compound, events)).toHaveLength(1);
    const stricter = { ...compound, conditions: [...compound.conditions, { field: "source" as const, operator: "equals" as const, value: "endpoint" }] };
    expect(evaluateDetectionRule(stricter, events)).toHaveLength(0);
  });

  it("rejects invalid thresholds, windows and empty conditions", () => {
    expect(validateDetectionRule({ ...rule, threshold: 0 })).toContain("Threshold must be an integer from 1 to 100.");
    expect(validateDetectionRule({ ...rule, windowMinutes: 1441 })).toContain("Window must be an integer from 1 to 1440 minutes.");
    expect(validateDetectionRule({ ...rule, conditions: [] })).toContain("At least one condition is required.");
  });

  it("rejects duplicate IDs, missing fields and invalid timestamps in evidence", () => {
    expect(() => evaluateDetectionRule(rule, [events[0], events[0]])).toThrow(/invalid or duplicate/);
    expect(() => evaluateDetectionRule(rule, [{ ...events[0], time: "not-a-date" }])).toThrow(/invalid or duplicate/);
    expect(() => evaluateDetectionRule(rule, [{ ...events[0], actor: " " }])).toThrow(/invalid or duplicate/);
  });

  it("rejects an oversized event collection", () => {
    const many = Array.from({ length: 2001 }, (_, index) => ({ ...events[0], id: "E-" + index }));
    expect(() => evaluateDetectionRule(rule, many)).toThrow(/limited to 2000/);
  });
});
