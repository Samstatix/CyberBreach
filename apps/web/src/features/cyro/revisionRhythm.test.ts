import { describe, expect, it } from "vitest";
import {
  countReviewsToday,
  DEFAULT_REVISION_RHYTHM_PREFERENCES,
  getRemainingDailyReviews,
  getSelectedWeekdays,
  isScheduledReviewDay,
  normalizeRevisionRhythmPreferences,
  toggleReviewDay,
} from "./revisionRhythm";
import { createRevisionCard } from "./revisionScheduler";

describe("CYRO revision rhythm planner", () => {
  it("defaults to five reviews on every weekday", () => {
    expect(DEFAULT_REVISION_RHYTHM_PREFERENCES).toEqual({ dailyTarget: 5, activeDaysMask: 127 });
    expect(getSelectedWeekdays(127)).toHaveLength(7);
  });

  it("normalizes only supported daily targets and day masks", () => {
    expect(normalizeRevisionRhythmPreferences({ daily_target: 15, active_days_mask: 21 })).toEqual({
      dailyTarget: 15,
      activeDaysMask: 21,
    });
    expect(normalizeRevisionRhythmPreferences({ daily_target: 99, active_days_mask: 0 })).toEqual({
      dailyTarget: 5,
      activeDaysMask: 127,
    });
  });

  it("uses a Monday-first weekday mask", () => {
    const monday = new Date(2026, 11, 7, 12, 0, 0);
    const sunday = new Date(2026, 11, 13, 12, 0, 0);
    expect(isScheduledReviewDay(1, monday)).toBe(true);
    expect(isScheduledReviewDay(1, sunday)).toBe(false);
    expect(isScheduledReviewDay(64, sunday)).toBe(true);
  });

  it("counts reviews on the learner's local calendar day", () => {
    const now = new Date(2026, 11, 7, 18, 0, 0);
    const today = createRevisionCard("web-request-response", "2026-12-06T12:00:00.000Z");
    const yesterday = { ...today, lessonId: "web-cookies-sessions", lastReviewedAt: new Date(2026, 11, 6, 23, 59).toISOString() };
    const reviewedToday = { ...today, lastReviewedAt: new Date(2026, 11, 7, 1, 0).toISOString() };
    expect(countReviewsToday([today, yesterday, reviewedToday], now)).toBe(1);
  });

  it("calculates remaining daily review capacity without going below zero", () => {
    const now = new Date(2026, 11, 7, 18, 0, 0);
    const cards = Array.from({ length: 4 }, (_, index) => ({
      ...createRevisionCard("lesson-" + index, now.toISOString()),
      lastReviewedAt: now.toISOString(),
    }));
    expect(getRemainingDailyReviews({ dailyTarget: 5, activeDaysMask: 127 }, cards, now)).toBe(1);
    expect(getRemainingDailyReviews({ dailyTarget: 5, activeDaysMask: 127 }, [...cards, ...cards], now)).toBe(0);
  });

  it("allows changing selected days but never saves an empty weekly schedule", () => {
    expect(toggleReviewDay(127, 1)).toBe(126);
    expect(toggleReviewDay(1, 1)).toBe(1);
    expect(toggleReviewDay(1, 2)).toBe(3);
    expect(toggleReviewDay(127, 3)).toBe(127);
  });
});
