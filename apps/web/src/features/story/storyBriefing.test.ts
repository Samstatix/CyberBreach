import { describe, expect, it } from "vitest";
import { getPersonalStoryBriefing } from "./storyBriefing";
import type { StoryReflectionRecord } from "./storyDecisionService";

const record: StoryReflectionRecord = {
  campaignId: "signal-in-the-noise",
  decisionId: "sentinel-reflection-01",
  selectedChoiceId: "sentinel-shared-council",
  revisionCount: 1,
  createdAt: "2026-12-07T10:00:00Z",
  updatedAt: "2026-12-07T10:00:00Z",
};

describe("personal story briefing", () => {
  it("keeps the personal learning path separate from seasonal faction membership", () => {
    const briefing = getPersonalStoryBriefing("sentinel", [], []);
    expect(briefing.guardian?.name).toBe("AEGIS");
    expect(briefing.campaign?.id).toBe("signal-in-the-noise");
    expect(briefing.completedCount).toBe(0);
    expect(briefing.nextChapter?.id).toBe("signal-01-triage");
  });

  it("shows the next chapter after the first recorded chapter", () => {
    const briefing = getPersonalStoryBriefing("phantom", ["glass-01-scope"], []);
    expect(briefing.campaign?.id).toBe("glass-protocol");
    expect(briefing.completedCount).toBe(1);
    expect(briefing.nextChapter?.id).toBe("glass-02-authorisation");
  });

  it("shows the saved reflection after the selected path is complete", () => {
    const briefing = getPersonalStoryBriefing("sentinel", [
      "signal-01-triage","signal-02-correlate","signal-03-contain",
    ], [record]);
    expect(briefing.nextChapter).toBeNull();
    expect(briefing.progressPercent).toBe(100);
    expect(briefing.reflection?.choiceTitle).toBe("Invite a cross-faction council");
  });

  it("does not infer a personal path when no saved preference exists", () => {
    const briefing = getPersonalStoryBriefing(null, ["signal-01-triage"], [record]);
    expect(briefing.guardian).toBeNull();
    expect(briefing.campaign).toBeNull();
    expect(briefing.completedCount).toBe(0);
  });
});
