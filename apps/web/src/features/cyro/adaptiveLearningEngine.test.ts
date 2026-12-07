import { describe, expect, it } from "vitest";
import { buildLearningPlan } from "../academy/learningPaths";
import { getChallengesForCategory } from "../ctf/challengeCatalog";
import { getGuestProgress } from "../progression/progressionService";
import { buildAdaptiveStudyPlan, type CyroSkillCheckSignal } from "./adaptiveLearningEngine";

describe("CYRO adaptive study plan", () => {
  it("starts at the first incomplete lesson in the learner's chosen goal", () => {
    const base = buildLearningPlan("web", "new", "4");
    const completedLessonIds = [base.courses[0].lessons[0].id];
    const plan = buildAdaptiveStudyPlan("web", "new", "4", {
      ...getGuestProgress(),
      completedLessonIds,
    });

    expect(plan.goalTitle).toBe("Secure websites and APIs");
    expect(plan.completedLessons).toBe(1);
    expect(plan.nextSteps[0].kind).toBe("lesson");
    expect(plan.nextSteps[0].id).toBe(base.courses[0].lessons[1].id);
  });

  it("recalculates the remaining time estimate from incomplete lessons and weekly pace", () => {
    const slow = buildAdaptiveStudyPlan("defense", "new", "2", getGuestProgress());
    const fast = buildAdaptiveStudyPlan("defense", "new", "7", getGuestProgress());

    expect(slow.remainingMinutes).toBe(fast.remainingMinutes);
    expect(slow.estimatedWeeks).toBeGreaterThanOrEqual(fast.estimatedWeeks);
  });

  it("offers an optional refresher after repeated relevant sample misses", () => {
    const history: CyroSkillCheckSignal[] = [
      { category: "web-security", is_correct: false, attempted_at: "2026-12-07T10:03:00Z" },
      { category: "web-security", is_correct: false, attempted_at: "2026-12-07T10:02:00Z" },
      { category: "web-security", is_correct: true, attempted_at: "2026-12-07T10:01:00Z" },
    ];
    const plan = buildAdaptiveStudyPlan("web", "new", "4", getGuestProgress(), history);

    expect(plan.optionalReviews).toHaveLength(1);
    expect(plan.optionalReviews[0].reason).toContain("not a diagnosis");
  });

  it("does not suggest a topic after a single missed sample", () => {
    const history: CyroSkillCheckSignal[] = [
      { category: "web-security", is_correct: false, attempted_at: "2026-12-07T10:03:00Z" },
    ];
    const plan = buildAdaptiveStudyPlan("web", "new", "4", getGuestProgress(), history);
    expect(plan.optionalReviews).toEqual([]);
  });

  it("does not redirect a learner's chosen goal using an unrelated self-check signal", () => {
    const history: CyroSkillCheckSignal[] = [
      { category: "ai-security", is_correct: false, attempted_at: "2026-12-07T10:03:00Z" },
      { category: "ai-security", is_correct: false, attempted_at: "2026-12-07T10:02:00Z" },
    ];
    const plan = buildAdaptiveStudyPlan("web", "new", "4", getGuestProgress(), history);
    expect(plan.optionalReviews).toEqual([]);
    expect(plan.goalTitle).toBe("Secure websites and APIs");
  });

  it("moves to guided practice only after the selected Academy sequence is complete", () => {
    const base = buildLearningPlan("defense", "new", "4");
    const completedLessonIds = base.courses.flatMap((course) => course.lessons.map((lesson) => lesson.id));
    const plan = buildAdaptiveStudyPlan("defense", "new", "4", {
      ...getGuestProgress(),
      completedLessonIds,
    });

    expect(plan.remainingLessons).toBe(0);
    expect(plan.nextSteps[0].kind).toBe("practice");
    expect(plan.nextSteps[0].href).toContain("mission=");
  });

  it("counts only published solves in the recommended CTF categories", () => {
    const base = buildLearningPlan("web", "new", "4");
    const firstCategory = base.challengeCategories[0];
    const solved = getChallengesForCategory(firstCategory.slug)[0];
    const plan = buildAdaptiveStudyPlan("web", "new", "4", {
      ...getGuestProgress(),
      solvedChallengeSlugs: solved ? [solved.slug] : [],
    });

    expect(plan.solvedChallengesInRecommendedCategories).toBe(solved ? 1 : 0);
  });

  it("offers an optional CTF category after the recommended practice room is recorded", () => {
    const base = buildLearningPlan("defense", "new", "4");
    const completedLessonIds = base.courses.flatMap((course) => course.lessons.map((lesson) => lesson.id));
    const plan = buildAdaptiveStudyPlan("defense", "new", "4", {
      ...getGuestProgress(),
      completedLessonIds,
      completedInteractiveMissionIds: [base.practiceRoom.id],
    });

    expect(plan.nextSteps[0].kind).toBe("challenge");
    expect(plan.nextSteps[0].href).toContain("/ctf/");
  });
});
