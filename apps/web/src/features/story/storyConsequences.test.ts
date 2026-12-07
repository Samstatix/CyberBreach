import { describe, expect, it } from "vitest";
import { getStoryConsequenceSummary } from "./storyConsequences";
import type { StoryReflectionRecord } from "./storyDecisionService";

const record = (campaignId: string, decisionId: string, selectedChoiceId: string, updatedAt: string): StoryReflectionRecord => ({
  campaignId, decisionId, selectedChoiceId, revisionCount: 1, createdAt: updatedAt, updatedAt,
});

describe("personal story consequences", () => {
  it("does not invent a consequence when no reflection has been saved", () => {
    const summary = getStoryConsequenceSummary([]);
    expect(summary.records).toHaveLength(0);
    expect(summary.threads).toHaveLength(0);
    expect(summary.headline).toBe("Your story is still open");
  });

  it("turns a saved Sentinel reflection into an evidence-preserving narrative thread", () => {
    const summary = getStoryConsequenceSummary([
      record("signal-in-the-noise", "sentinel-reflection-01", "sentinel-preserve-seal", "2026-12-07T10:00:00Z"),
    ]);
    expect(summary.records[0].threadLabel).toBe("Evidence preservation");
    expect(summary.narrative).toContain("chain of custody");
    expect(summary.narrative).toContain("does not rewrite");
  });

  it("keeps the three Guardian perspectives distinct without scoring them", () => {
    const summary = getStoryConsequenceSummary([
      record("signal-in-the-noise", "sentinel-reflection-01", "sentinel-shared-council", "2026-12-07T10:00:00Z"),
      record("glass-protocol", "phantom-reflection-01", "phantom-invite-sentinels", "2026-12-07T11:00:00Z"),
      record("cloudfall", "rogue-reflection-01", "rogue-map-signal", "2026-12-07T12:00:00Z"),
    ]);
    expect(summary.records.map((item) => item.path)).toEqual(["sentinel", "phantom", "rogue"]);
    expect(summary.threads).toContain("Shared investigation");
    expect(summary.threads).toContain("Careful exploration");
    expect(summary.headline).toContain("Careful exploration");
    expect(summary).not.toHaveProperty("score");
    expect(summary).not.toHaveProperty("alignment");
  });

  it("ignores unknown or mismatched decision records", () => {
    const summary = getStoryConsequenceSummary([
      record("cloudfall", "sentinel-reflection-01", "sentinel-open-review", "2026-12-07T10:00:00Z"),
      record("unknown", "unknown", "unknown", "2026-12-07T11:00:00Z"),
    ]);
    expect(summary.records).toHaveLength(0);
  });

  it("sorts the personal story by the most recently saved decision", () => {
    const summary = getStoryConsequenceSummary([
      record("cloudfall", "rogue-reflection-01", "rogue-share-discovery", "2026-12-07T12:00:00Z"),
      record("signal-in-the-noise", "sentinel-reflection-01", "sentinel-open-review", "2026-12-07T10:00:00Z"),
    ]);
    expect(summary.records[0].path).toBe("sentinel");
    expect(summary.records[1].path).toBe("rogue");
  });
});
