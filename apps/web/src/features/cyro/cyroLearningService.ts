import { supabase } from "../../lib/supabase";
import type { LearningExperience, LearningGoal, WeeklyTime } from "../academy/learningPaths";
import type { DiagnosticCategory } from "./diagnosticAssessment";
import { diagnosticQuestions } from "./diagnosticAssessment";
import type { CyroSkillCheckSignal } from "./adaptiveLearningEngine";

export type CyroAdaptivePreferences = {
  learningGoal: LearningGoal;
  experienceLevel: LearningExperience;
  weeklyTime: WeeklyTime;
};

export const DEFAULT_CYRO_ADAPTIVE_PREFERENCES: CyroAdaptivePreferences = {
  learningGoal: "defense",
  experienceLevel: "new",
  weeklyTime: "4",
};

const learningGoals = new Set<LearningGoal>(["defense", "web", "offensive", "investigation", "engineering"]);
const experienceLevels = new Set<LearningExperience>(["new", "some", "experienced"]);
const weeklyTimes = new Set<WeeklyTime>(["2", "4", "7"]);
const diagnosticCategories = new Set<DiagnosticCategory>([
  "networking", "linux", "web-security", "cryptography", "forensics", "ai-security",
]);

export function normalizeCyroAdaptivePreferences(value: unknown): CyroAdaptivePreferences {
  if (!value || typeof value !== "object") return DEFAULT_CYRO_ADAPTIVE_PREFERENCES;
  const raw = value as Record<string, unknown>;
  return {
    learningGoal: learningGoals.has(raw.learning_goal as LearningGoal)
      ? raw.learning_goal as LearningGoal
      : DEFAULT_CYRO_ADAPTIVE_PREFERENCES.learningGoal,
    experienceLevel: experienceLevels.has(raw.experience_level as LearningExperience)
      ? raw.experience_level as LearningExperience
      : DEFAULT_CYRO_ADAPTIVE_PREFERENCES.experienceLevel,
    weeklyTime: weeklyTimes.has(String(raw.weekly_time_hours) as WeeklyTime)
      ? String(raw.weekly_time_hours) as WeeklyTime
      : DEFAULT_CYRO_ADAPTIVE_PREFERENCES.weeklyTime,
  };
}

export async function loadCyroAdaptivePreferences(userId: string): Promise<CyroAdaptivePreferences> {
  if (!supabase) throw new Error("CYRO account preferences are not configured.");
  const { data, error } = await supabase
    .from("cyro_adaptive_learning_preferences")
    .select("learning_goal, experience_level, weekly_time_hours")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? normalizeCyroAdaptivePreferences(data) : DEFAULT_CYRO_ADAPTIVE_PREFERENCES;
}

export async function saveCyroAdaptivePreferences(
  userId: string,
  preferences: CyroAdaptivePreferences,
): Promise<void> {
  if (!supabase) throw new Error("CYRO account preferences are not configured.");
  const { error } = await supabase
    .from("cyro_adaptive_learning_preferences")
    .upsert({
      user_id: userId,
      learning_goal: preferences.learningGoal,
      experience_level: preferences.experienceLevel,
      weekly_time_hours: Number(preferences.weeklyTime),
      updated_at: new Date().toISOString(),
    });
  if (error) throw error;
}

export async function recordCyroSkillCheck(answers: Record<string, string>): Promise<void> {
  if (!supabase) throw new Error("CYRO account history is not configured.");
  const complete = diagnosticQuestions.every((question) =>
    typeof answers[question.id] === "string" &&
    question.options.some((option) => option.id === answers[question.id])
  );
  if (!complete) throw new Error("Complete all six questions before saving this self-check.");

  const payload = diagnosticQuestions.map((question) => ({
    question_id: question.id,
    selected_option: answers[question.id],
  }));
  const { error } = await supabase.rpc("record_cyro_skill_check", { p_answers: payload });
  if (error) throw error;
}

export async function loadCyroSkillCheckHistory(userId: string): Promise<CyroSkillCheckSignal[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("cyro_skill_check_attempts")
    .select("category, is_correct, attempted_at")
    .eq("user_id", userId)
    .order("attempted_at", { ascending: false })
    .limit(30);
  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const category = row.category as DiagnosticCategory;
    if (!diagnosticCategories.has(category) || typeof row.is_correct !== "boolean" || typeof row.attempted_at !== "string") {
      return [];
    }
    return [{ category, is_correct: row.is_correct, attempted_at: row.attempted_at }];
  });
}
