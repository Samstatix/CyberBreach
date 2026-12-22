import { describe, expect, it } from "vitest";
import { correlateAlerts, type CorrelationAlert } from "./alertCorrelationEngine";

const base = (overrides: Partial<CorrelationAlert> = {}): CorrelationAlert => ({
  id: "ALT-1", ruleId: "RULE-1", title: "Synthetic alert", severity: "medium",
  confidence: "medium", assetId: "host-1", actorId: "user-1", source: "EDR",
  observedAt: "2026-12-22T10:00:00.000Z", ...overrides,
});

describe("alert correlation engine", () => {
  it("correlates alerts sharing an asset inside the time window", () => {
    const result = correlateAlerts([
      base(),
      base({ id: "ALT-2", ruleId: "RULE-2", source: "Identity", observedAt: "2026-12-22T10:12:00.000Z" }),
    ]);
    expect(result.clusters).toHaveLength(1);
    expect(result.clusters[0].alertIds).toEqual(["ALT-1", "ALT-2"]);
    expect(result.clusters[0].links[0].relation).toBe("same_asset_and_actor");
    expect(result.summary.correlatedAlerts).toBe(2);
  });

  it("correlates a shared actor even when assets differ", () => {
    const result = correlateAlerts([
      base(),
      base({ id: "ALT-2", assetId: "host-2", observedAt: "2026-12-22T10:05:00.000Z" }),
    ]);
    expect(result.clusters[0].links[0].relation).toBe("same_actor");
  });

  it("keeps unrelated and out-of-window alerts separate", () => {
    const result = correlateAlerts([
      base(),
      base({ id: "ALT-2", assetId: "host-2", actorId: "user-2", observedAt: "2026-12-22T10:04:00.000Z" }),
      base({ id: "ALT-3", observedAt: "2026-12-22T12:00:00.000Z" }),
    ]);
    expect(result.clusters).toHaveLength(0);
    expect(result.uncorrelatedAlertIds).toEqual(["ALT-1", "ALT-2", "ALT-3"]);
  });

  it("does not correlate null actors unless assets match", () => {
    const result = correlateAlerts([
      base({ actorId: null }),
      base({ id: "ALT-2", actorId: null, assetId: "host-2", observedAt: "2026-12-22T10:02:00.000Z" }),
    ]);
    expect(result.clusters).toHaveLength(0);
  });

  it("builds transitive clusters while retaining pairwise evidence links", () => {
    const result = correlateAlerts([
      base({ id: "ALT-1", assetId: "host-1", actorId: "user-1", observedAt: "2026-12-22T10:00:00.000Z" }),
      base({ id: "ALT-2", assetId: "host-2", actorId: "user-1", observedAt: "2026-12-22T10:40:00.000Z" }),
      base({ id: "ALT-3", assetId: "host-2", actorId: null, observedAt: "2026-12-22T10:45:00.000Z" }),
    ], 45);
    expect(result.clusters).toHaveLength(1);
    expect(result.clusters[0].links).toHaveLength(2);
    expect(result.clusters[0].caveats.some(item => item.includes("transitive"))).toBe(true);
  });

  it("prioritizes with a bounded explainable heuristic", () => {
    const result = correlateAlerts([
      base({ severity: "critical", confidence: "high" }),
      base({ id: "ALT-2", source: "SIEM", ruleId: "RULE-2", severity: "high", confidence: "medium", observedAt: "2026-12-22T10:01:00.000Z" }),
    ]);
    expect(result.clusters[0].priorityScore).toBeGreaterThan(60);
    expect(result.clusters[0].priorityScore).toBeLessThanOrEqual(100);
    expect(result.clusters[0].priorityBand).toBe("urgent");
  });

  it("rejects invalid windows, duplicate IDs, malformed dates and oversized inputs", () => {
    expect(() => correlateAlerts([], 0)).toThrow(/window/);
    expect(() => correlateAlerts([base(), base()])).toThrow(/invalid or duplicate/);
    expect(() => correlateAlerts([base({ observedAt: "yesterday" })])).toThrow(/invalid or duplicate/);
    expect(() => correlateAlerts(Array.from({ length: 501 }, (_, i) => base({ id: "ALT-" + i })))).toThrow(/500/);
  });

  it("returns empty, deterministic output for an empty queue", () => {
    expect(correlateAlerts([]).clusters).toEqual([]);
    expect(correlateAlerts([]).uncorrelatedAlertIds).toEqual([]);
  });
});
