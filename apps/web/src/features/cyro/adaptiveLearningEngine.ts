import {
  buildLearningPlan,
  learningGoals,
  type LearningExperience,
  type LearningGoal,
  type WeeklyTime,
} from "../academy/learningPaths";
import type { PlayerProgress } from "../progression/progressionService";
import { buildRemediationSuggestions } from "./remediationPlanner";
import { getChallengesForCategory } from "../ctf/challengeCatalog";
import type { DiagnosticCategory } from "./diagnosticAssessment";

export type CyroSkillCheckSignal = {
  category: DiagnosticCategory;
  is_correct: boolean;
  attempted_at: string;
};

export type AdaptivePlanStep = {
  id: string;
  kind: "lesson" | "practice" | "challenge";
  title: string;
  subtitle: string;
  reason: string;
  href: string;
  estimatedMinutes?: number;
};

export type AdaptiveReviewSuggestion = {
  category: DiagnosticCategory;
  courseTitle: string;
  lessonTitle: string;
  lessonId: string;
  reason: string;
};

export type AdaptiveStudyPlan = {
  title: string;
  summary: string;
  goalTitle: string;
  experience: LearningExperience;
  weeklyTime: WeeklyTime;
  completedLessons: number;
  totalLessons: number;
  remainingLessons: number;
  remainingMinutes: number;
  estimatedWeeks: number;
  nextSteps: AdaptivePlanStep[];
  optionalReviews: AdaptiveReviewSuggestion[];
  practiceCompleteInThisBrowser: boolean;
  solvedChallengesInRecommendedCategories: number;
  availableChallengesInRecommendedCategories: number;
};

type ProgressInput = Pick<
  PlayerProgress,
  "completedLessonIds" | "solvedChallengeSlugs" | "completedInteractiveMissionIds"
>;

const categoryGoalFit: Record<DiagnosticCategory, LearningGoal[]> = {
  networking: ["defense", "web", "engineering"],
  linux: ["defense", "investigation", "engineering"],
  "web-security": ["web", "offensive"],
  cryptography: ["engineering", "offensive"],
  forensics: ["defense", "investigation"],
  "ai-security": ["engineering"],
};

function repeatedReviewCategories(
  history: CyroSkillCheckSignal[],
  goal: LearningGoal,
): DiagnosticCategory[] {
  const byCategory = new Map<DiagnosticCategory, CyroSkillCheckSignal[]>();
  for (const item of [...history].sort((a, b) => Date.parse(b.attempted_at) - Date.parse(a.attempted_at))) {
    const records = byCategory.get(item.category) ?? [];
    if (records.length < 3) records.push(item);
    byCategory.set(item.category, records);
  }

  return [...byCategory.entries()]
    .filter(([category, records]) =>
      categoryGoalFit[category].includes(goal) &&
      records.length >= 2 &&
      records.filter((item) => !item.is_correct).length >= 2
    )
    .map(([category]) => category);
}

function lessonMinutes(duration: string): number {
  const parsed = Number.parseInt(duration, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
}

export function buildAdaptiveStudyPlan(
  goal: LearningGoal,
  experience: LearningExperience,
  weeklyTime: WeeklyTime,
  progress: ProgressInput,
  recentSkillChecks: CyroSkillCheckSignal[] = [],
): AdaptiveStudyPlan {
  const base = buildLearningPlan(goal, experience, weeklyTime);
  const completed = new Set(progress.completedLessonIds);
  const allLessons = base.courses.flatMap((course) =>
    course.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      courseId: course.id,
      courseTitle: course.title,
      duration: lesson.duration,
    }))
  );
  const completedLessons = allLessons.filter((lesson) => completed.has(lesson.id)).length;
  const remaining = allLessons.filter((lesson) => !completed.has(lesson.id));
  const remainingMinutes = remaining.reduce((sum, lesson) => sum + lessonMinutes(lesson.duration), 0);
  const weeklyMinutes = Number(weeklyTime) * 60;
  const estimatedWeeks = remaining.length === 0 ? 0 : Math.max(1, Math.ceil(remainingMinutes / weeklyMinutes));

  const reviewCandidates = repeatedReviewCategories(recentSkillChecks, goal)
    .flatMap((category) => buildRemediationSuggestions([{ category, correct: false }]))
    .map((suggestion) => ({
      category: suggestion.category,
      courseTitle: suggestion.courseTitle,
      lessonTitle: suggestion.lessonTitle,
      lessonId: suggestion.lessonId,
      reason: "Recent short self-checks have included repeated missed samples in this area. This is an optional refresher signal, not a diagnosis or proof of a knowledge gap.",
    }));

  const nextSteps: AdaptivePlanStep[] = remaining.slice(0, 3).map((lesson, index) => ({
    id: lesson.id,
    kind: "lesson",
    title: lesson.title,
    subtitle: lesson.courseTitle,
    reason: index === 0
      ? "This is the next incomplete lesson in your chosen learning sequence."
      : "Continue in prerequisite order after the previous lesson.",
    href: "/academy/lessons/" + lesson.id,
    estimatedMinutes: lessonMinutes(lesson.duration),
  }));

  const practiceComplete = progress.completedInteractiveMissionIds.includes(base.practiceRoom.id);
  let solvedChallenges = 0;
  let availableChallenges = 0;
  for (const category of base.challengeCategories) {
    const published = getChallengesForCategory(category.slug);
    availableChallenges += category.publishedChallengeCount;
    solvedChallenges += published.filter((challenge) => progress.solvedChallengeSlugs.includes(challenge.slug)).length;
  }
  const optionalReviews = reviewCandidates.filter((suggestion) =>
    !nextSteps.some((step) => step.id === suggestion.lessonId)
  );

  if (nextSteps.length === 0 && !practiceComplete) {
    nextSteps.push({
      id: "practice:" + base.practiceRoom.id,
      kind: "practice",
      title: base.practiceRoom.title,
      subtitle: base.practiceRoom.discipline,
      reason: "Your recommended Academy sequence is complete. Apply the ideas in this safe, guided simulation next.",
      href: "/labs/missions?mission=" + base.practiceRoom.id,
    });
  } else if (nextSteps.length === 0 && practiceComplete && base.challengeCategories.length > 0) {
    const category = base.challengeCategories[0];
    nextSteps.push({
      id: "challenge:" + category.slug,
      kind: "challenge",
      title: category.title + " challenges",
      subtitle: "Optional CTF practice",
      reason: "You have completed the recommended lessons and this browser's guided practice record. Try an optional challenge when you feel ready.",
      href: "/ctf/" + category.slug,
    });
  }

  const title = "Your adaptive " + base.title.replace(/^Your /, "").toLowerCase();
  const summary = remaining.length > 0
    ? "CYRO keeps your chosen goal and weekly pace, then moves the next incomplete lessons to the front. You can change direction whenever you want."
    : practiceComplete
      ? "Your selected Academy sequence and this browser's recommended practice room are complete. Your next optional step is an appropriate CTF category."
      : "Your selected Academy sequence is complete. Apply what you learned in the recommended guided practice room before moving to optional challenges.";

  return {
    title,
    summary,
    goalTitle: learningGoals.find((item) => item.id === goal)?.title ?? "Cybersecurity",
    experience,
    weeklyTime,
    completedLessons,
    totalLessons: allLessons.length,
    remainingLessons: remaining.length,
    remainingMinutes,
    estimatedWeeks,
    nextSteps,
    optionalReviews,
    practiceCompleteInThisBrowser: practiceComplete,
    solvedChallengesInRecommendedCategories: solvedChallenges,
    availableChallengesInRecommendedCategories: availableChallenges,
  };
}
