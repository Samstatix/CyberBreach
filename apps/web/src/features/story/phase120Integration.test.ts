import { describe, expect, it } from "vitest";
import { getCampaignMissions } from "./campaignMissions";
import { getLivingStory } from "./livingStory";
import { getStoryDecisionStorageKey, getStoryDecisionSummary, saveStoryDecision } from "./storyDecisions";
import { getInvestigationReviewStorageKey, investigationEvidence, investigationHypotheses, validateReviewedEvidence } from "./investigationEvidence";
import { getTeamMissionSummary, getTeamOperationsStorageKey, recordTeamTask } from "./teamOperations";
import { finalCampaignStages, getCapstoneStorageKey, getCapstoneSummary, saveCapstoneAnswer } from "./finalCampaign";
import { getSkillPortfolio } from "../progression/portfolioModel";
import type { PlayerProgress } from "../progression/progressionService";

const empty = {
  lessonsCompleted: 0,
  challengesSolved: 0,
  missionsCompleted: 0,
  practiceRoomsCompleted: 0,
  labTasksCompleted: 0,
  completedLessonIds: [],
  solvedChallengeSlugs: [],
  completedMissionIds: [],
  completedInteractiveMissionIds: [],
  completedLabTaskIds: [],
  achievements: [],
} as unknown as Pick<PlayerProgress,
  "lessonsCompleted" | "challengesSolved" | "missionsCompleted" | "practiceRoomsCompleted" | "labTasksCompleted" |
  "completedLessonIds" | "solvedChallengeSlugs" | "completedMissionIds" | "completedInteractiveMissionIds" | "completedLabTaskIds" | "achievements"
>;

describe("Phase 120–121 cross-feature integration", () => {
  it("isolates every browser-local learner journal by account", () => {
    const firstAccount = [
      getStoryDecisionStorageKey("user-one"),
      getInvestigationReviewStorageKey("user-one"),
      getTeamOperationsStorageKey("user-one"),
      getCapstoneStorageKey("user-one"),
    ];
    const secondAccount = [
      getStoryDecisionStorageKey("user-two"),
      getInvestigationReviewStorageKey("user-two"),
      getTeamOperationsStorageKey("user-two"),
      getCapstoneStorageKey("user-two"),
    ];
    const guest = [
      getStoryDecisionStorageKey(),
      getInvestigationReviewStorageKey(),
      getTeamOperationsStorageKey(),
      getCapstoneStorageKey(),
    ];

    expect(firstAccount.every((key) => key.endsWith(":account:user-one"))).toBe(true);
    expect(secondAccount.every((key) => key.endsWith(":account:user-two"))).toBe(true);
    expect(guest.every((key) => key.endsWith(":guest"))).toBe(true);
    expect(new Set([...firstAccount, ...secondAccount, ...guest]).size).toBe(12);
  });

  it("exposes all learner experiences without requiring a shared backend record", () => {
    expect(getLivingStory(empty).chapters.length).toBeGreaterThan(0);
    expect(getCampaignMissions(empty)).toHaveLength(5);
    expect(investigationEvidence.length).toBeGreaterThan(0);
    expect(investigationHypotheses.length).toBeGreaterThan(0);
    expect(finalCampaignStages).toHaveLength(4);
    expect(getSkillPortfolio(empty).completedNodes).toBe(0);
  });

  it("keeps narrative decisions separate from campaign and XP progression", () => {
    const before = getCampaignMissions(empty);
    const decisions = saveStoryDecision([], "signal-response", "question", "2026-12-07T10:00:00.000Z");
    const after = getCampaignMissions(empty);
    expect(getStoryDecisionSummary(decisions).completed).toBe(1);
    expect(after.map((item) => item.evidenceComplete)).toEqual(before.map((item) => item.evidenceComplete));
  });

  it("keeps evidence review marks separate from the underlying synthetic evidence", () => {
    const before = investigationEvidence[0].observation;
    const reviewed = validateReviewedEvidence([{
      evidenceId: investigationEvidence[0].id,
      reviewed: true,
      updatedAt: "2026-12-07T10:00:00.000Z",
    }]);
    expect(reviewed[0].evidenceId).toBe(investigationEvidence[0].id);
    expect(reviewed[0].reviewed).toBe(true);
    expect(investigationEvidence[0].observation).toBe(before);
  });

  it("requires the team roles to complete their own evidence-led handoffs", () => {
    let records = recordTeamTask([], "set-response-priority", "scope-first");
    records = recordTeamTask(records, "correlate-signals", "correlate");
    expect(getTeamMissionSummary(records).allRolesCovered).toBe(false);
    records = recordTeamTask(records, "preserve-records", "preserve-provenance");
    expect(getTeamMissionSummary(records).allRolesCovered).toBe(true);
  });

  it("keeps the final capstone sequential and independent of campaign story choices", () => {
    const decisions = saveStoryDecision([], "cloudfall-approach", "cautious", "2026-12-07T10:00:00.000Z");
    expect(getStoryDecisionSummary(decisions).completed).toBe(1);
    expect(getCapstoneSummary([]).completed).toBe(0);
    const first = saveCapstoneAnswer([], finalCampaignStages[0].id, finalCampaignStages[0].correctOption);
    expect(getCapstoneSummary(first).completed).toBe(1);
  });
});
