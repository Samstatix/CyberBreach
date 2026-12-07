import type { RevisionCard } from "./revisionScheduler";

export type RevisionDailyTarget = 5 | 10 | 15;
export type RevisionRhythmPreferences = {
  dailyTarget: RevisionDailyTarget;
  activeDaysMask: number;
};

export const DEFAULT_REVISION_RHYTHM_PREFERENCES: RevisionRhythmPreferences = {
  dailyTarget: 5,
  activeDaysMask: 127,
};

export const REVISION_WEEKDAYS = [
  { label: "Mon", fullName: "Monday", bit: 1 },
  { label: "Tue", fullName: "Tuesday", bit: 2 },
  { label: "Wed", fullName: "Wednesday", bit: 4 },
  { label: "Thu", fullName: "Thursday", bit: 8 },
  { label: "Fri", fullName: "Friday", bit: 16 },
  { label: "Sat", fullName: "Saturday", bit: 32 },
  { label: "Sun", fullName: "Sunday", bit: 64 },
] as const;

export function normalizeRevisionRhythmPreferences(value: unknown): RevisionRhythmPreferences {
  if (!value || typeof value !== "object") return DEFAULT_REVISION_RHYTHM_PREFERENCES;
  const raw = value as Record<string, unknown>;
  const dailyTarget = Number(raw.daily_target ?? raw.dailyTarget);
  const activeDaysMask = Number(raw.active_days_mask ?? raw.activeDaysMask);
  return {
    dailyTarget: dailyTarget === 10 || dailyTarget === 15 ? dailyTarget : 5,
    activeDaysMask: Number.isInteger(activeDaysMask) && activeDaysMask >= 1 && activeDaysMask <= 127
      ? activeDaysMask
      : DEFAULT_REVISION_RHYTHM_PREFERENCES.activeDaysMask,
  };
}

export function isScheduledReviewDay(activeDaysMask: number, date = new Date()): boolean {
  const mondayFirstIndex = (date.getDay() + 6) % 7;
  const bit = 1 << mondayFirstIndex;
  return (activeDaysMask & bit) !== 0;
}

function localDateKey(value: Date): string {
  return value.getFullYear() + "-" +
    String(value.getMonth() + 1).padStart(2, "0") + "-" +
    String(value.getDate()).padStart(2, "0");
}

export function countReviewsToday(cards: RevisionCard[], now = new Date()): number {
  const today = localDateKey(now);
  return cards.filter((card) => card.lastReviewedAt && Number.isFinite(Date.parse(card.lastReviewedAt)) &&
    localDateKey(new Date(card.lastReviewedAt)) === today
  ).length;
}

export function getRemainingDailyReviews(
  preferences: RevisionRhythmPreferences,
  cards: RevisionCard[],
  now = new Date(),
): number {
  return Math.max(0, preferences.dailyTarget - countReviewsToday(cards, now));
}

export function getSelectedWeekdays(activeDaysMask: number): string[] {
  return REVISION_WEEKDAYS.filter((day) => (activeDaysMask & day.bit) !== 0).map((day) => day.fullName);
}

export function toggleReviewDay(activeDaysMask: number, bit: number): number {
  if (![1, 2, 4, 8, 16, 32, 64].includes(bit)) return activeDaysMask;
  const next = (activeDaysMask & bit) !== 0 ? activeDaysMask & ~bit : activeDaysMask | bit;
  return next === 0 ? activeDaysMask : next;
}
