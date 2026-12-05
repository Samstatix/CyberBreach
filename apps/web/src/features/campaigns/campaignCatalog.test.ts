import { describe, expect, it } from "vitest";
import { campaignCatalog, findCampaign, getCampaignStepIds } from "./campaignCatalog";

describe("CyberBreach story campaigns", () => {
  it("provides three campaigns with three chapters each", () => {
    expect(campaignCatalog.map((campaign) => campaign.id)).toEqual([
      "signal-in-the-noise",
      "glass-protocol",
      "cloudfall",
    ]);
    expect(campaignCatalog.every((campaign) => campaign.chapters.length === 3)).toBe(true);
    expect(getCampaignStepIds()).toHaveLength(9);
  });

  it("uses unique campaign and chapter identifiers", () => {
    const ids = getCampaignStepIds();
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(campaignCatalog.map((campaign) => campaign.id)).size).toBe(3);
  });

  it("provides evidence, decisions, hints and debriefs for every chapter", () => {
    for (const campaign of campaignCatalog) {
      expect(["SENTINEL", "PHANTOM", "ROGUE"]).toContain(campaign.path);
      for (const chapter of campaign.chapters) {
        expect(chapter.evidence.length).toBeGreaterThan(0);
        expect(chapter.choices.length).toBeGreaterThanOrEqual(3);
        expect(new Set(chapter.choices.map((choice) => choice.id)).size).toBe(chapter.choices.length);
        expect(chapter.hint.length).toBeGreaterThan(20);
        expect(chapter.debrief.length).toBeGreaterThan(30);
        expect(chapter.xpReward).toBe(30);
      }
    }
  });

  it("does not expose answer-key fields in the browser campaign catalogue", () => {
    const serialized = JSON.stringify(campaignCatalog);
    expect(serialized).not.toMatch(/expectedChoiceId|correctChoiceId|answerHash|correct_choice_hash/);
  });

  it("resolves campaign identifiers without inventing fallbacks", () => {
    expect(findCampaign("glass-protocol")?.title).toBe("The Glass Protocol");
    expect(findCampaign("not-a-campaign")).toBeUndefined();
    expect(findCampaign(undefined)).toBeUndefined();
  });
});
