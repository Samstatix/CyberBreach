import type { EvidenceEvent } from "./investigationEngine";

export type RuleField = "actor" | "asset" | "action" | "outcome" | "source";
export type RuleCondition = { field: RuleField; operator: "equals" | "contains"; value: string };
export type DetectionRule = {
  id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  threshold: number;
  windowMinutes: number;
  groupBy: "actor" | "asset";
  rationale: string;
  limitations: string[];
};
export type DetectionFinding = {
  ruleId: string;
  ruleName: string;
  groupValue: string;
  matchedEventIds: string[];
  firstSeen: string;
  lastSeen: string;
  threshold: number;
  windowMinutes: number;
  interpretation: string;
};

export const detectionRules: DetectionRule[] = [
  {
    id: "CB-DET-001",
    name: "Repeated denied sign-ins",
    description: "Finds repeated denied sign-in outcomes for the same actor in a short time window.",
    conditions: [
      { field: "action", operator: "equals", value: "signin" },
      { field: "outcome", operator: "equals", value: "denied" }
    ],
    threshold: 2,
    windowMinutes: 10,
    groupBy: "actor",
    rationale: "Repeated authentication failures can justify checking identity-provider and endpoint context.",
    limitations: ["Legitimate mistakes, expired credentials and automated health checks can produce this pattern.", "The rule does not establish password guessing, account compromise or actor intent."]
  },
  {
    id: "CB-DET-002",
    name: "Repeated denied resource reads",
    description: "Finds multiple denied read operations against the same asset within a short interval.",
    conditions: [
      { field: "action", operator: "equals", value: "read" },
      { field: "outcome", operator: "equals", value: "denied" }
    ],
    threshold: 2,
    windowMinutes: 15,
    groupBy: "actor",
    rationale: "Repeated denied reads may warrant reviewing authorization policy and the requesting identity.",
    limitations: ["Misconfigured applications and ordinary access mistakes can trigger this rule.", "A denial does not show that data was accessed."]
  },
  {
    id: "CB-DET-003",
    name: "Successful permission grant",
    description: "Surfaces successful permission-grant records for change-control review.",
    conditions: [
      { field: "action", operator: "equals", value: "grant" },
      { field: "outcome", operator: "equals", value: "allowed" }
    ],
    threshold: 1,
    windowMinutes: 60,
    groupBy: "asset",
    rationale: "Permission changes should be checked against approved change records and effective access.",
    limitations: ["Approved administration routinely creates permission grants.", "The generic event does not specify the permission or prove an unauthorized change."]
  }
];

function matches(event: EvidenceEvent, conditions: RuleCondition[]): boolean {
  return conditions.every(condition => {
    const actual = event[condition.field].toLowerCase();
    const expected = condition.value.toLowerCase();
    return condition.operator === "equals" ? actual === expected : actual.includes(expected);
  });
}

export function validateDetectionRule(rule: DetectionRule): string[] {
  const errors: string[] = [];
  if (!rule.id.trim() || !rule.name.trim()) errors.push("Rule ID and name are required.");
  if (!Array.isArray(rule.conditions) || rule.conditions.length === 0) errors.push("At least one condition is required.");
  if (!Number.isInteger(rule.threshold) || rule.threshold < 1 || rule.threshold > 100) errors.push("Threshold must be an integer from 1 to 100.");
  if (!Number.isInteger(rule.windowMinutes) || rule.windowMinutes < 1 || rule.windowMinutes > 1440) errors.push("Window must be an integer from 1 to 1440 minutes.");
  if (rule.groupBy !== "actor" && rule.groupBy !== "asset") errors.push("Unsupported grouping field.");
  for (const condition of rule.conditions ?? []) {
    if (!["actor", "asset", "action", "outcome", "source"].includes(condition.field)) errors.push("Unsupported event field.");
    if (condition.operator !== "equals" && condition.operator !== "contains") errors.push("Unsupported condition operator.");
    if (!condition.value.trim()) errors.push("Condition values cannot be empty.");
  }
  return errors;
}

/** Deterministic sliding-window rule evaluation over the supplied event fixture. */
export function evaluateDetectionRule(rule: DetectionRule, events: EvidenceEvent[]): DetectionFinding[] {
  const errors = validateDetectionRule(rule);
  if (errors.length) throw new Error(errors.join(" "));
  if (events.length > 2000) throw new Error("Detection evaluation is limited to 2000 events");
  const eventIds = new Set<string>();
  for (const event of events) {
    const values = [event.id, event.time, event.actor, event.asset, event.action, event.outcome, event.source];
    if (values.some(value => typeof value !== "string" || !value.trim()) ||
      !Number.isFinite(Date.parse(event.time)) || eventIds.has(event.id)) {
      throw new Error("Detection input contains invalid or duplicate evidence events");
    }
    eventIds.add(event.id);
  }
  const groups = new Map<string, EvidenceEvent[]>();
  for (const event of [...events].sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id))) {
    if (!matches(event, rule.conditions)) continue;
    const key = event[rule.groupBy];
    const rows = groups.get(key) ?? [];
    rows.push(event);
    groups.set(key, rows);
  }
  const findings: DetectionFinding[] = [];
  for (const [groupValue, rows] of groups) {
    for (let end = 0; end < rows.length; end++) {
      const endMs = Date.parse(rows[end].time);
      const windowRows = rows.filter(row => {
        const delta = endMs - Date.parse(row.time);
        return delta >= 0 && delta <= rule.windowMinutes * 60_000;
      });
      if (windowRows.length < rule.threshold) continue;
      const ids = windowRows.map(row => row.id);
      const signature = rule.id + "|" + groupValue + "|" + ids.join(",");
      if (findings.some(item => item.ruleId + "|" + item.groupValue + "|" + item.matchedEventIds.join(",") === signature)) continue;
      findings.push({
        ruleId: rule.id,
        ruleName: rule.name,
        groupValue,
        matchedEventIds: ids,
        firstSeen: windowRows[0].time,
        lastSeen: windowRows[windowRows.length - 1].time,
        threshold: rule.threshold,
        windowMinutes: rule.windowMinutes,
        interpretation: "Pattern matched. Analyst review is required; this result is not proof of malicious activity."
      });
    }
  }
  return findings;
}

export function evaluateDetectionLibrary(events: EvidenceEvent[]) {
  return detectionRules.map(rule => ({ rule, findings: evaluateDetectionRule(rule, events) }));
}
