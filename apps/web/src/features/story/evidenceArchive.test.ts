import { describe, expect, it } from "vitest";
import { campaignCatalog } from "../campaigns/campaignCatalog";
import { getEvidenceArchive, getEvidenceTimestamp } from "./evidenceArchive";

describe("campaign evidence archive", () => {
  it("starts empty without inventing collected evidence", () => {
    const archive = getEvidenceArchive([]);
    expect(archive.collected).toHaveLength(0);
    expect(archive.locked).toHaveLength(9);
    expect(archive.collectedEvidenceLines).toBe(0);
    expect(archive.completedCampaigns).toHaveLength(0);
  });

  it("reveals only evidence from completed campaign chapters", () => {
    const firstChapter = campaignCatalog[0].chapters[0];
    const archive = getEvidenceArchive([firstChapter.id]);
    expect(archive.collected.map((chapter) => chapter.id)).toEqual([firstChapter.id]);
    expect(archive.locked).toHaveLength(8);
    expect(archive.collectedEvidenceLines).toBe(firstChapter.evidence.length);
  });

  it("marks a campaign complete only when all of its chapters are recorded", () => {
    const campaign = campaignCatalog[1];
    const partial = getEvidenceArchive([campaign.chapters[0].id, campaign.chapters[1].id]);
    const complete = getEvidenceArchive(campaign.chapters.map((chapter) => chapter.id));
    expect(partial.completedCampaigns).not.toContain(campaign.id);
    expect(complete.completedCampaigns).toContain(campaign.id);
  });

  it("keeps evidence grouped by its original campaign and chapter order", () => {
    const archive = getEvidenceArchive(campaignCatalog[2].chapters.map((chapter) => chapter.id));
    const rogue = archive.collected.filter((chapter) => chapter.path === "ROGUE");
    expect(rogue.map((chapter) => chapter.chapterOrder)).toEqual([1, 2, 3]);
    expect(rogue.every((chapter) => chapter.campaignTitle === "Cloudfall")).toBe(true);
  });

  it("parses timestamps only when the evidence line actually contains one", () => {
    expect(getEvidenceTimestamp("09:12:03 principal=mira event=login_failed")).toBe("09:12:03");
    expect(getEvidenceTimestamp("Source note: synthetic training data")).toBeNull();
  });

  it("does not create evidence outside the published campaign catalogue", () => {
    const archive = getEvidenceArchive(["not-a-real-step", "signal-01-triage"]);
    expect(archive.chapters).toHaveLength(9);
    expect(archive.collected.map((chapter) => chapter.id)).toEqual(["signal-01-triage"]);
  });
});
