import { buildLearningPlan, learningGoals, type LearningExperience, type LearningGoal, type WeeklyTime } from "../academy/learningPaths";
import type { PlayerProgress } from "../progression/progressionService";

export type CyroSkillCheckSignal = {
  category: string;
  is_correct: boolean;
  attempted_at: string;
};

export type AdaptiveLearningStep = {
  id: string;
  title: string;
  kind: "lesson" | "practice" | "challenge";
  href: string;
  courseId?: string;
};

export type AdaptiveStudyPlan = {
  goalTitle: string;
  completedLessons: number;
  remainingLessons: number;
  remainingMinutes: number;
  estimatedWeeks: number;
  nextSteps: AdaptiveLearningStep[];
  optionalReviews: Array<{ category: string; reason: string; href: string }>;
};

const goalCategories: Record<LearningGoal, string[]> = {
  defense: ["forensics"],
  web: ["web-security"],
  offensive: ["web-security"],
  investigation: ["forensics"],
  engineering: ["cryptography", "ai-security"],
};

/**
 * Builds a transparent study sequence from the learner's selected goal,
 * published course plan and existing completion evidence.
 *
 * Sample self-check misses can suggest optional revision after repeated
 * relevant misses. They never redirect the learner or diagnose ability.
 */
export function buildAdaptiveStudyPlan(
  goal: LearningGoal,
  experience: LearningExperience,
  weeklyTime: WeeklyTime,
  progress: Pick<PlayerProgress, "completedLessonIds" | "completedInteractiveMissionIds" | "solvedChallengeSlugs">,
  history: readonly CyroSkillCheckSignal[] = [],
): AdaptiveStudyPlan {
  const plan = buildLearningPlan(goal, experience, weeklyTime);
  const completed = new Set(progress.completedLessonIds);
  const lessons = plan.courses.flatMap((course) => course.lessons.map((lesson) => ({ course, lesson })));
  const incomplete = lessons.filter(({ lesson }) => !completed.has(lesson.id));
  const remainingMinutes = incomplete.reduce((sum, { lesson }) => sum + (Number.parseInt(lesson.duration, 10) || 10), 0);
  const weeklyMinutes = Number(weeklyTime) * 60;
  const nextSteps: AdaptiveLearningStep[] = [];

  for (const { course, lesson } of incomplete.slice(0, 3)) {
    nextSteps.push({
      id: lesson.id,
      title: lesson.title,
      kind: "lesson",
      href: "/academy/lessons/" + encodeURIComponent(lesson.id),
      courseId: course.id,
    });
  }

  if (incomplete.length === 0 && !progress.completedInteractiveMissionIds.includes(plan.practiceRoom.id)) {
    nextSteps.push({
      id: plan.practiceRoom.id,
      title: plan.practiceRoom.title,
      kind: "practice",
      href: "/labs/missions?mission=" + encodeURIComponent(plan.practiceRoom.id),
    });
  } else if (incomplete.length === 0 && progress.completedInteractiveMissionIds.includes(plan.practiceRoom.id)) {
    for (const category of plan.challengeCategories) {
      nextSteps.push({
        id: category.slug,
        title: category.title + " challenge practice",
        kind: "challenge",
        href: "/ctf/category/" + encodeURIComponent(category.slug),
      });
    }
  }

  const allowedCategories = new Set(goalCategories[goal]);
  const relevantMisses = new Map<string, number>();
  for (const signal of history) {
    if (!allowedCategories.has(signal.category) || signal.is_correct !== false) continue;
    relevantMisses.set(signal.category, (relevantMisses.get(signal.category) ?? 0) + 1);
  }
  const optionalReviews = [...relevantMisses.entries()]
    .filter(([, count]) => count >= 2)
    .map(([category]) => {
      const course = plan.courses.find((item) => {
        const haystack = (item.id + " " + item.title + " " + item.description).toLowerCase();
        if (category === "web-security") return haystack.includes("web");
        if (category === "forensics") return haystack.includes("forensic");
        if (category === "cryptography") return haystack.includes("crypto");
        if (category === "ai-security") return haystack.includes("ai security") || haystack.includes("artificial intelligence");
        return false;
      });
      const lesson = course?.lessons[0];
      if (!lesson) return null;
      return {
        category,
        reason: "Repeated sample misses suggest an optional refresher may help; this is not a diagnosis of ability.",
        href: "/academy/lessons/" + encodeURIComponent(lesson.id),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const goalTitle = learningGoals.find((item) => item.id === goal)?.title ?? "Cybersecurity";
  return {
    goalTitle,
    completedLessons: lessons.length - incomplete.length,
    remainingLessons: incomplete.length,
    remainingMinutes,
    estimatedWeeks: Math.max(0, Math.ceil(remainingMinutes / weeklyMinutes)),
    nextSteps,
    optionalReviews,
  };
}
