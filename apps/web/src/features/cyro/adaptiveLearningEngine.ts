import { buildLearningPlan, learningGoals, type LearningGoal, type LearningExperience, type WeeklyTime } from "../academy/learningPaths";
import type { PlayerProgress } from "../progression/progressionService";

export type CyroSkillCheckSignal = {
  category: string;
  is_correct: boolean;
  attempted_at: string;
};

export type AdaptiveStudyStep = {
  kind: "lesson" | "practice" | "challenge";
  id: string;
  title: string;
  href: string;
  reason: string;
};

export type AdaptiveReview = {
  category: string;
  title: string;
  reason: string;
  href: string;
};

export type AdaptiveStudyPlan = {
  goalTitle: string;
  completedLessons: number;
  remainingLessons: number;
  remainingMinutes: number;
  estimatedWeeks: number;
  nextSteps: AdaptiveStudyStep[];
  optionalReviews: AdaptiveReview[];
};

const relevantSignals: Record<LearningGoal, string[]> = {
  defense: ["incident-response", "siem", "network-security", "cloud-security"],
  web: ["web-security", "application-security", "api-security"],
  offensive: ["web-security", "application-security", "api-security"],
  investigation: ["digital-forensics", "osint", "threat-intelligence"],
  engineering: ["ai-security", "cryptography", "reverse-engineering", "secure-coding"],
};

function optionalReviews(goal: LearningGoal, history: CyroSkillCheckSignal[]): AdaptiveReview[] {
  const relevant = new Set(relevantSignals[goal]);
  const misses = new Map<string, number>();
  for (const signal of history) {
    if (!signal || signal.is_correct !== false || !relevant.has(signal.category)) continue;
    misses.set(signal.category, (misses.get(signal.category) ?? 0) + 1);
  }
  return [...misses.entries()]
    .filter(([, count]) => count >= 2)
    .map(([category]) => ({
      category,
      title: category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) + " refresher",
      reason: "You missed more than one recent sample question in this area. This is a small practice signal, not a diagnosis of your ability or a measure of mastery.",
      href: "/academy",
    }));
}

export function buildAdaptiveStudyPlan(
  goal: LearningGoal,
  experience: LearningExperience,
  weeklyTime: WeeklyTime,
  progress: PlayerProgress,
  history: CyroSkillCheckSignal[] = [],
): AdaptiveStudyPlan {
  const plan = buildLearningPlan(goal, experience, weeklyTime);
  const completed = new Set(progress.completedLessonIds);
  const allLessons = plan.courses.flatMap((course) => course.lessons);
  const incomplete = allLessons.filter((lesson) => !completed.has(lesson.id));
  const completedCount = allLessons.length - incomplete.length;
  const remainingMinutes = incomplete.reduce((total, lesson) => total + (Number.parseInt(lesson.duration, 10) || 10), 0);
  const estimatedWeeks = Math.max(1, Math.ceil(remainingMinutes / (Number(weeklyTime) * 60)));
  const nextSteps: AdaptiveStudyStep[] = [];

  const nextLesson = incomplete[0];
  if (nextLesson) {
    nextSteps.push({
      kind: "lesson",
      id: nextLesson.id,
      title: nextLesson.title,
      href: "/academy/lessons/" + encodeURIComponent(nextLesson.id),
      reason: "Continue with the first incomplete lesson in your chosen learning path.",
    });
  } else if (!progress.completedInteractiveMissionIds.includes(plan.practiceRoom.id)) {
    nextSteps.push({
      kind: "practice",
      id: plan.practiceRoom.id,
      title: plan.practiceRoom.title,
      href: "/labs/missions?mission=" + encodeURIComponent(plan.practiceRoom.id),
      reason: "Your selected Academy sequence is complete. Apply the concepts in a guided practice room.",
    });
  } else {
    const category = plan.challengeCategories[0];
    if (category) {
      nextSteps.push({
        kind: "challenge",
        id: category.slug,
        title: category.title,
        href: "/ctf/" + encodeURIComponent(category.slug),
        reason: "Your recommended practice room is recorded. Try a challenge in the same discipline.",
      });
    }
  }

  return {
    goalTitle: learningGoals.find((item) => item.id === goal)?.title ?? "Cybersecurity",
    completedLessons: completedCount,
    remainingLessons: incomplete.length,
    remainingMinutes,
    estimatedWeeks,
    nextSteps,
    optionalReviews: optionalReviews(goal, history),
  };
}
