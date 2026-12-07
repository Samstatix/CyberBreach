import { describe, expect, it } from "vitest";
import { mergeFinalCampaignRecords, mergeInvestigationReviewRecords, mergeStoryDecisionRecords, mergeTeamOperationsRecords } from "./learnerWorkspaceModel";
import { saveStoryDecision } from "../features/story/storyDecisions";
import { validateReviewedEvidence } from "../features/story/investigationEvidence";
import { recordTeamTask } from "../features/story/teamOperations";
import { finalCampaignStages, saveCapstoneAnswer } from "../features/story/finalCampaign";

describe("persistent learner workspace conflict resolution", () => {
  it("keeps the most recent story choice when two devices edit the same decision", () => {
    const local = saveStoryDecision([], "signal-response", "protect", "2026-12-07T10:02:00.000Z");
    const remote = saveStoryDecision([], "signal-response", "question", "2026-12-07T10:01:00.000Z");

    const merged = mergeStoryDecisionRecords(local, remote);
    expect(merged).toHaveLength(1);
    expect(merged[0].choiceId).toBe("protect");
  });

  it("merges review toggles by timestamp and migrates legacy string arrays", () => {
    const legacy = validateReviewedEvidence(["ev-auth-01"]);
    const local = validateReviewedEvidence([
      ...legacy,
      { evidenceId: "ev-net-02", reviewed: true, updatedAt: "2026-12-07T10:01:00.000Z" },
    ]);
    const remote = validateReviewedEvidence([
      { evidenceId: "ev-auth-01", reviewed: false, updatedAt: "2026-12-07T10:03:00.000Z" },
      { evidenceId: "ev-net-02", reviewed: false, updatedAt: "2026-12-07T10:00:00.000Z" },
    ]);

    const merged = mergeInvestigationReviewRecords(local, remote);
    expect(merged.find((record) => record.evidenceId === "ev-auth-01")?.reviewed).toBe(false);
    expect(merged.find((record) => record.evidenceId === "ev-net-02")?.reviewed).toBe(true);
  });

  it("keeps the latest team tabletop answer and derives correctness from the catalog", () => {
    const local = recordTeamTask([], "set-response-priority", "scope-first", "2026-12-07T10:02:00.000Z");
    const remote = recordTeamTask([], "set-response-priority", "shut-everything", "2026-12-07T10:01:00.000Z");

    const merged = mergeTeamOperationsRecords(local, remote);
    expect(merged).toHaveLength(1);
    expect(merged[0].selectedOption).toBe("scope-first");
    expect(merged[0].correct).toBe(true);
  });

  it("keeps capstone progression sequential when a newer earlier-stage answer changes", () => {
    const local = saveCapstoneAnswer([], finalCampaignStages[0].id, "confirmed-breach", "2026-12-07T10:02:00.000Z");
    let remote = saveCapstoneAnswer([], finalCampaignStages[0].id, finalCampaignStages[0].correctOption, "2026-12-07T10:00:00.000Z");
    remote = saveCapstoneAnswer(remote, finalCampaignStages[1].id, finalCampaignStages[1].correctOption, "2026-12-07T10:01:00.000Z");

    const merged = mergeFinalCampaignRecords(local, remote);
    expect(merged).toHaveLength(1);
    expect(merged[0].stageId).toBe(finalCampaignStages[0].id);
    expect(merged[0].correct).toBe(false);
  });

  it("preserves independent records from both devices", () => {
    const local = saveStoryDecision([], "signal-response", "protect", "2026-12-07T10:00:00.000Z");
    const remote = saveStoryDecision([], "cloudfall-approach", "collaborative", "2026-12-07T10:01:00.000Z");

    const merged = mergeStoryDecisionRecords(local, remote);
    expect(merged.map((record) => record.decisionId)).toEqual([
      "signal-response",
      "cloudfall-approach",
    ]);
  });
});
