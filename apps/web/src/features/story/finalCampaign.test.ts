import { describe, expect, it } from "vitest";
import { buildCapstoneReport, finalCampaignStages, getCapstoneSummary, getFinalCampaignStorageKey, saveCapstoneAnswer, validateCapstoneRecords, type CapstoneRecord, FINAL_CAMPAIGN_STORAGE_KEY } from "./finalCampaign";

describe("The Breach final campaign", () => {
  it("isolates guest and authenticated-account capstone records", () => {
    const guestKey = getFinalCampaignStorageKey();
    const firstAccountKey = getFinalCampaignStorageKey("user-one");
    const secondAccountKey = getFinalCampaignStorageKey("user-two");

    expect(guestKey).toBe(`${FINAL_CAMPAIGN_STORAGE_KEY}:guest`);
    expect(firstAccountKey).toBe(`${FINAL_CAMPAIGN_STORAGE_KEY}:account:user-one`);
    expect(secondAccountKey).toBe(`${FINAL_CAMPAIGN_STORAGE_KEY}:account:user-two`);
    expect(new Set([guestKey, firstAccountKey, secondAccountKey]).size).toBe(3);
  });
  it("contains four ordered defensive incident-response stages", () => {
    expect(finalCampaignStages).toHaveLength(4);
    expect(finalCampaignStages.map((stage) => stage.id)).toEqual(["scope-and-triage", "preserve-and-correlate", "contain-and-recover", "report-and-lessons"]);
  });

  it("requires the previous stage before accepting a later answer", () => {
    const skipped = saveCapstoneAnswer([], "preserve-and-correlate", "preserve-correlate");
    expect(skipped).toEqual([]);
  });

  it("allows sequential completion and reports a finished capstone", () => {
    let records: CapstoneRecord[] = [];
    for (const stage of finalCampaignStages) records = saveCapstoneAnswer(records, stage.id, stage.correctOption);
    expect(getCapstoneSummary(records).finished).toBe(true);
    expect(getCapstoneSummary(records).completed).toBe(4);
  });

  it("does not count incorrect answers as completed stages", () => {
    const records = saveCapstoneAnswer([], "scope-and-triage", "confirmed-breach");
    expect(getCapstoneSummary(records).completed).toBe(0);
  });

  it("sanitizes restored answers against the stage catalog", () => {
    const records = validateCapstoneRecords([{ stageId: "fake", selectedOption: "a" }, { stageId: "scope-and-triage", selectedOption: "scoped-investigation" }]);
    expect(records).toHaveLength(1);
    expect(records[0].correct).toBe(true);
  });

  it("generates a transparent report that distinguishes simulation from real incidents", () => {
    const report = buildCapstoneReport([], "Review identity logs");
    expect(report).toContain("SIMULATED INCIDENT EXECUTIVE BRIEF");
    expect(report).toContain("No real organisation");
    expect(report).toContain("Review identity logs");
    expect(report).toContain("0/4");
  });

  it("limits learner notes in the generated report", () => {
    expect(buildCapstoneReport([], "x".repeat(1500)).length).toBeLessThan(2200);
  });
});
