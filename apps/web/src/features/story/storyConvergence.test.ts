import { describe, expect, it } from "vitest";
import { getConvergenceState } from "./storyConvergence";
import type { StoryReflectionRecord } from "./storyDecisionService";

const record = (decisionId: string): StoryReflectionRecord => ({
  campaignId: "convergence",
  decisionId,
  selectedChoiceId: "convergence-preserve-sources",
  revisionCount: 1,
  createdAt: "2026-12-07T10:00:00Z",
  updatedAt: "2026-12-07T10:00:00Z",
});

describe("cross-faction convergence", () => {
  it("keeps convergence closed until the learner completes their saved first route", () => {
    const state = getConvergenceState("sentinel", ["signal-01-triage", "signal-02-correlate"], []);
    expect(state.routeCompleted).toBe(false);
    expect(state.unlockedDecisionIds).toEqual(["convergence-01"]);
  });

  it("opens the first convergence decision after the learner's own route is complete", () => {
    const state = getConvergenceState("phantom", ["glass-01-scope", "glass-02-authorisation", "glass-03-report"], []);
    expect(state.routeCompleted).toBe(true);
    expect(state.unlockedDecisionIds).toEqual(["convergence-01"]);
    expect(state.complete).toBe(false);
  });

  it("unlocks each reflective stage in order", () => {
    const route = ["cloudfall-01-access", "cloudfall-02-audit", "cloudfall-03-response"];
    const first = getConvergenceState("rogue", route, [record("convergence-01")]);
    const second = getConvergenceState("rogue", route, [record("convergence-01"), record("convergence-02")]);
    expect(first.unlockedDecisionIds).toEqual(["convergence-01", "convergence-02"]);
    expect(second.unlockedDecisionIds).toEqual(["convergence-01", "convergence-02", "convergence-03"]);
  });

  it("completes only after all three decisions are recorded", () => {
    const route = ["signal-01-triage", "signal-02-correlate", "signal-03-contain"];
    const state = getConvergenceState("sentinel", route, [
      record("convergence-01"), record("convergence-02"), record("convergence-03"),
    ]);
    expect(state.completedDecisionCount).toBe(3);
    expect(state.complete).toBe(true);
  });

  it("does not infer a path from seasonal membership", () => {
    const state = getConvergenceState(null, ["signal-01-triage", "signal-02-correlate", "signal-03-contain"], []);
    expect(state.campaign).toBeUndefined();
    expect(state.routeCompleted).toBe(false);
  });
});
