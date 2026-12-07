import { describe, expect, it } from "vitest";
import type { PlayerProgress } from "../progression/progressionService";
import { getCampaignMissions, getCampaignSummary } from "./campaignMissions";

const empty: Pick<PlayerProgress, "lessonsCompleted" | "challengesSolved" | "missionsCompleted" | "practiceRoomsCompleted" | "labTasksCompleted"> = {
  lessonsCompleted: 0, challengesSolved: 0, missionsCompleted: 0, practiceRoomsCompleted: 0, labTasksCompleted: 0,
};

describe("guided campaign mission system", () => {
  it("starts with an open baseline mission and keeps later missions locked", () => {
    const missions = getCampaignMissions(empty);
    expect(missions[0].unlocked).toBe(true);
    expect(missions[0].evidenceComplete).toBe(false);
    expect(missions.slice(1).every((mission) => !mission.unlocked)).toBe(true);
  });

  it("completes the baseline after one lesson and unlocks the signal milestone after two", () => {
    const baselineMet = getCampaignMissions({ ...empty, lessonsCompleted: 1 });
    expect(baselineMet[0].evidenceComplete).toBe(true);
    expect(baselineMet[1].unlocked).toBe(false);

    const signalReady = getCampaignMissions({ ...empty, lessonsCompleted: 2 });
    expect(signalReady[1].evidenceComplete).toBe(true);
    expect(signalReady[2].unlocked).toBe(false);
  });

  it("requires learning and CTF evidence before hypothesis testing", () => {
    const lessonOnly = getCampaignMissions({ ...empty, lessonsCompleted: 5 });
    const ready = getCampaignMissions({ ...empty, lessonsCompleted: 3, challengesSolved: 1 });
    expect(lessonOnly[2].evidenceComplete).toBe(false);
    expect(ready[2].evidenceComplete).toBe(true);
  });

  it("accepts any supported hands-on evidence for artifact inspection", () => {
    for (const activity of [
      { missionsCompleted: 1 },
      { practiceRoomsCompleted: 1 },
      { labTasksCompleted: 1 },
    ]) {
      const missions = getCampaignMissions({ ...empty, lessonsCompleted: 3, challengesSolved: 1, ...activity });
      expect(missions[3].evidenceComplete).toBe(true);
    }
  });

  it("requires all three learning domains for the final response milestone", () => {
    const almost = getCampaignMissions({ ...empty, lessonsCompleted: 5, challengesSolved: 2, labTasksCompleted: 1 });
    const ready = getCampaignMissions({ ...empty, lessonsCompleted: 5, challengesSolved: 2, labTasksCompleted: 1, missionsCompleted: 1 });
    expect(almost[4].evidenceComplete).toBe(false);
    expect(ready[4].evidenceComplete).toBe(true);
  });

  it("summarises the campaign without inventing completed activity", () => {
    const summary = getCampaignSummary(getCampaignMissions(empty));
    expect(summary.completed).toBe(0);
    expect(summary.total).toBe(5);
    expect(summary.percent).toBe(0);
    expect(summary.nextMission?.id).toBe("establish-the-baseline");
  });
});
