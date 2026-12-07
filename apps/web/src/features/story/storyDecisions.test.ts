import { describe, expect, it } from "vitest";
import { findStoryChoice, findStoryDecision, storyDecisionCatalog } from "./storyDecisions";

describe("reflective story decisions", () => {
  it("provides one non-graded reflection after each completed Guardian campaign", () => {
    expect(storyDecisionCatalog.filter((decision) => decision.campaignId !== "convergence" && decision.campaignId !== "finale")).toHaveLength(3);
    expect(storyDecisionCatalog.filter((decision) => decision.campaignId === "convergence")).toHaveLength(3);
    expect(findStoryDecision("signal-in-the-noise")?.path).toBe("sentinel");
    expect(findStoryDecision("glass-protocol")?.path).toBe("phantom");
    expect(findStoryDecision("cloudfall")?.path).toBe("rogue");
  });

  it("offers three valid choices for each route without marking one correct", () => {
    for (const decision of storyDecisionCatalog) {
      expect(decision.choices).toHaveLength(3);
      expect(new Set(decision.choices.map((choice) => choice.id)).size).toBe(3);
      expect(decision.choices.every((choice) => choice.title.length > 0 && choice.description.length > 0)).toBe(true);
      expect(decision).not.toHaveProperty("correctChoiceId");
    }
  });

  it("keeps the Sentinel archive contents unresolved", () => {
    const decision = findStoryDecision("signal-in-the-noise")!;
    expect(decision.title).toBe("The Sealed Record");
    expect(decision.context).toContain("not yet established");
    expect(decision.choices.some((choice) => choice.thread === "shared-investigation")).toBe(true);
  });

  it("does not portray Phantom as a villain or treat its account as proven", () => {
    const decision = findStoryDecision("glass-protocol")!;
    expect(decision.context).toContain("does not establish");
    expect(decision.choices.some((choice) => choice.thread === "shared-investigation")).toBe(true);
  });

  it("frames Cloudfall as an unknown to explore rather than a resource to own", () => {
    const decision = findStoryDecision("cloudfall")!;
    expect(decision.context).toContain("access is not ownership");
    expect(decision.choices.every((choice) => !/claim|control it/i.test(choice.description))).toBe(true);
  });

  it("keeps convergence choices reflective and distinct from technical campaign answers", () => {
    const convergence = storyDecisionCatalog.filter((decision) => decision.campaignId === "convergence");
    expect(convergence.map((decision) => decision.id)).toEqual(["convergence-01", "convergence-02", "convergence-03"]);
    expect(convergence.every((decision) => decision.path === "convergence" && decision.choices.length === 3)).toBe(true);
    expect(convergence.every((decision) => !("correctChoiceId" in decision))).toBe(true);
  });

  it("returns a choice only when both the decision and choice identifiers match", () => {
    expect(findStoryChoice("sentinel-reflection-01", "sentinel-open-review")?.title).toBe("Open an independent review");
    expect(findStoryChoice("sentinel-reflection-01", "phantom-publish-evidence")).toBeUndefined();
    expect(findStoryDecision("not-a-campaign")).toBeUndefined();
  });
});
