import { describe, expect, it } from "vitest";
import type { SkillTree } from "./skillTrees";
import { buildPathwayCoverage, getRecommendedNextPathway } from "./learningEvidence";

const trees: SkillTree[] = [
  { id: "web", title: "Web Security", description: "Learn and practise web security.", accent: "APPLICATION", nodes: [
    { id: "lesson:web-basics", title: "Web basics", kind: "lesson", reference: "web-basics" },
    { id: "practice:web-room", title: "Web practice room", kind: "practice", reference: "web-room" },
    { id: "challenge:web-1", title: "Web challenge", kind: "challenge", reference: "web-1" },
  ] },
  { id: "linux", title: "Linux", description: "Learn Linux.", accent: "SYSTEMS", nodes: [
    { id: "lesson:linux-basics", title: "Linux basics", kind: "lesson", reference: "linux-basics" },
  ] },
];

const empty = { completedLessonIds: [], solvedChallengeSlugs: [], completedMissionIds: [], completedInteractiveMissionIds: [], completedLabTaskIds: [] };

describe("learning evidence and pathway coverage", () => {
  it("distinguishes learning coverage from verified mastery", () => {
    const [web] = buildPathwayCoverage(trees, { ...empty, completedLessonIds: ["web-basics"] });
    expect(web).toMatchObject({ completionPercent: 33, theoryCompleted: 1, practicalCompleted: 0, state: "learning" });
    expect(web.nextActivity?.href).toBe("/labs/missions?mission=web-room");
  });

  it("marks practical activity separately from lessons", () => {
    const [web] = buildPathwayCoverage(trees, { ...empty, completedLessonIds: ["web-basics"], completedInteractiveMissionIds: ["web-room"] });
    expect(web).toMatchObject({ completionPercent: 67, theoryCompleted: 1, practicalCompleted: 1, state: "practising" });
    expect(web.nextActivity?.href).toBe("/ctf/challenge/web-1");
  });

  it("marks a pathway complete only when every listed activity has completion evidence", () => {
    const [web] = buildPathwayCoverage(trees, {
      ...empty, completedLessonIds: ["web-basics"], completedInteractiveMissionIds: ["web-room"], solvedChallengeSlugs: ["web-1"],
    });
    expect(web).toMatchObject({ completionPercent: 100, completedActivities: 3, state: "pathway-complete", nextActivity: null });
  });

  it("does not count unknown or unrelated completion identifiers", () => {
    const [web] = buildPathwayCoverage(trees, { ...empty, completedLessonIds: ["not-a-web-lesson"], completedLabTaskIds: ["unrelated"] });
    expect(web).toMatchObject({ completionPercent: 0, state: "not-started" });
  });

  it("recommends continuing a path with practical activity before starting another path", () => {
    const paths = buildPathwayCoverage(trees, { ...empty, completedLessonIds: ["web-basics"] });
    expect(getRecommendedNextPathway(paths)?.id).toBe("web");
  });

  it("returns null when all available pathways are complete", () => {
    const paths = buildPathwayCoverage(trees, { ...empty, completedLessonIds: ["web-basics", "linux-basics"], completedInteractiveMissionIds: ["web-room"], solvedChallengeSlugs: ["web-1"] });
    expect(getRecommendedNextPathway(paths)).toBeNull();
  });
});
