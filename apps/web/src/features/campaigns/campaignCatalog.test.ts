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

  it("keeps the private answer loader aligned with all public campaign choice IDs", () => {
    const expected: Record<string, string[]> = {
      "signal-01-triage": ["signal-01-a", "signal-01-b", "signal-01-c"],
      "signal-02-correlate": ["signal-02-a", "signal-02-b", "signal-02-c"],
      "signal-03-contain": ["signal-03-a", "signal-03-b", "signal-03-c"],
      "glass-01-scope": ["glass-01-a", "glass-01-b", "glass-01-c"],
      "glass-02-authorisation": ["glass-02-a", "glass-02-b", "glass-02-c"],
      "glass-03-report": ["glass-03-a", "glass-03-b", "glass-03-c"],
      "cloudfall-01-access": ["cloudfall-01-a", "cloudfall-01-b", "cloudfall-01-c"],
      "cloudfall-02-audit": ["cloudfall-02-a", "cloudfall-02-b", "cloudfall-02-c"],
      "cloudfall-03-response": ["cloudfall-03-a", "cloudfall-03-b", "cloudfall-03-c"],
    };

    expect(getCampaignStepIds().sort()).toEqual(Object.keys(expected).sort());
    for (const campaign of campaignCatalog) {
      for (const chapter of campaign.chapters) {
        expect(chapter.choices.map((choice) => choice.id).sort()).toEqual(expected[chapter.id].sort());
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
