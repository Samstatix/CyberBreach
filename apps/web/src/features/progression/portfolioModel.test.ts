import { describe, expect, it } from "vitest";
import type { PlayerProgress } from "./progressionService";
import { getSkillPortfolio } from "./portfolioModel";
import { getPublishedChallenges } from "../ctf/challengeCatalog";

const empty: Pick<PlayerProgress, "completedLessonIds" | "solvedChallengeSlugs" | "completedMissionIds" | "completedInteractiveMissionIds" | "completedLabTaskIds" | "achievements"> = {
  completedLessonIds: [], solvedChallengeSlugs: [], completedMissionIds: [], completedInteractiveMissionIds: [], completedLabTaskIds: [], achievements: [],
};

describe("evidence-backed skill portfolio", () => {
  it("does not claim skill evidence for an empty learner record", () => {
    const portfolio = getSkillPortfolio(empty);
    expect(portfolio.completedNodes).toBe(0);
    expect(portfolio.pathsWithEvidence).toBe(0);
    expect(portfolio.activity.lessons).toBe(0);
  });

  it("maps each activity to the corresponding existing skill-tree node", () => {
    const portfolio = getSkillPortfolio({
      ...empty,
      completedLessonIds: ["security-goals"],
      solvedChallengeSlugs: [getPublishedChallenges()[0].slug],
      completedMissionIds: ["auth-burst"],
      completedInteractiveMissionIds: ["linux"],
      completedLabTaskIds: ["linux-auth-source"],
    });
    expect(portfolio.completedNodes).toBe(5);
    expect(portfolio.pathsWithEvidence).toBeGreaterThan(0);
    expect(portfolio.activity).toEqual({ lessons: 1, challenges: 1, operations: 1, practiceRooms: 1, labTasks: 1 });
  });

  it("does not invent achievement records", () => {
    const portfolio = getSkillPortfolio({ ...empty, achievements: [{ slug: "earned", title: "Earned", description: "Real", icon: "award" }] });
    expect(portfolio.achievements).toHaveLength(1);
    expect(portfolio.achievements[0].slug).toBe("earned");
  });

  it("calculates bounded progress percentages", () => {
    const portfolio = getSkillPortfolio({ ...empty, completedLessonIds: ["security-goals", "threats-vulnerabilities-risk"] });
    expect(portfolio.paths.every((path) => path.percent >= 0 && path.percent <= 100)).toBe(true);
  });
});
