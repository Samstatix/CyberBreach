import { describe, expect, it } from "vitest";
import { buildCapstoneReport, CAPSTONE_STORAGE_KEY, finalCampaignStages, getCapstoneStorageKey, getCapstoneSummary, saveCapstoneAnswer, validateCapstoneRecords, type CapstoneRecord } from "./finalCampaign";

describe("The Breach final campaign", () => {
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

  it("keeps guest and signed-in capstone records in separate browser storage scopes", () => {
    const guestKey = getCapstoneStorageKey();
    const firstAccountKey = getCapstoneStorageKey("user-one");
    const secondAccountKey = getCapstoneStorageKey("user-two");

    expect(guestKey).toBe(`${CAPSTONE_STORAGE_KEY}:guest`);
    expect(firstAccountKey).toBe(`${CAPSTONE_STORAGE_KEY}:account:user-one`);
    expect(secondAccountKey).toBe(`${CAPSTONE_STORAGE_KEY}:account:user-two`);
    expect(new Set([guestKey, firstAccountKey, secondAccountKey]).size).toBe(3);
  });

  it("drops restored stages that skip an earlier stage or follow an incorrect response", () => {
    const skipped = validateCapstoneRecords([
      { stageId: "preserve-and-correlate", selectedOption: "preserve-correlate" },
    ]);
    expect(skipped).toEqual([]);

    const afterIncorrect = validateCapstoneRecords([
      { stageId: "scope-and-triage", selectedOption: "confirmed-breach" },
      { stageId: "preserve-and-correlate", selectedOption: "preserve-correlate" },
    ]);
    expect(afterIncorrect).toHaveLength(1);
    expect(afterIncorrect[0].stageId).toBe("scope-and-triage");
    expect(afterIncorrect[0].correct).toBe(false);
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
