import { describe, expect, it } from "vitest";
import {
  calculateNextRevision,
  createRevisionCard,
  normalizeRevisionCard,
  pauseRevisionCard,
  sortRevisionCards,
} from "./revisionScheduler";

const start = "2026-12-07T12:00:00.000Z";

describe("CYRO spaced-repetition scheduler", () => {
  it("creates a new card due the following day", () => {
    const card = createRevisionCard("web-request-response", start);
    expect(card.intervalDays).toBe(1);
    expect(card.dueAt).toBe("2026-12-08T12:00:00.000Z");
    expect(card.status).toBe("active");
  });

  it("schedules Again for one day, resets the repetition run and records a lapse", () => {
    const first = createRevisionCard("web-request-response", start);
    const reviewed = calculateNextRevision(first, "again", "2026-12-08T12:00:00.000Z");
    expect(reviewed.intervalDays).toBe(1);
    expect(reviewed.repetitions).toBe(0);
    expect(reviewed.lapses).toBe(1);
    expect(reviewed.easeFactor).toBe(2.3);
  });

  it("uses increasing intervals for Good and Easy recall", () => {
    const first = createRevisionCard("web-request-response", start);
    const good1 = calculateNextRevision(first, "good", "2026-12-08T12:00:00.000Z");
    const good2 = calculateNextRevision(good1, "good", "2026-12-09T12:00:00.000Z");
    const easy1 = calculateNextRevision(first, "easy", "2026-12-08T12:00:00.000Z");
    const easy2 = calculateNextRevision(easy1, "easy", "2026-12-11T12:00:00.000Z");
    expect(good1.intervalDays).toBe(1);
    expect(good2.intervalDays).toBe(3);
    expect(easy1.intervalDays).toBe(3);
    expect(easy2.intervalDays).toBe(5);
  });

  it("applies a gentler Hard interval and adjusts ease without making it negative", () => {
    const first = createRevisionCard("web-request-response", start);
    const hard1 = calculateNextRevision(first, "hard", "2026-12-08T12:00:00.000Z");
    const hard2 = calculateNextRevision(hard1, "hard", "2026-12-09T12:00:00.000Z");
    expect(hard1.intervalDays).toBe(1);
    expect(hard2.intervalDays).toBe(2);
    expect(hard2.easeFactor).toBe(2.2);
  });

  it("caps long intervals at 180 days and ease at 3.5", () => {
    const first = createRevisionCard("web-request-response", start);
    const mature = {
      ...first,
      intervalDays: 180,
      repetitions: 12,
      easeFactor: 3.5,
    };
    const reviewed = calculateNextRevision(mature, "easy", "2026-12-08T12:00:00.000Z");
    expect(reviewed.intervalDays).toBe(180);
    expect(reviewed.easeFactor).toBe(3.5);
  });

  it("pauses a card and makes an overdue card due immediately when resumed", () => {
    const first = createRevisionCard("web-request-response", start);
    const paused = pauseRevisionCard(first, true, "2026-12-09T12:00:00.000Z");
    const resumed = pauseRevisionCard(paused, false, "2026-12-10T12:00:00.000Z");
    expect(paused.status).toBe("paused");
    expect(resumed.status).toBe("active");
    expect(resumed.dueAt).toBe("2026-12-10T12:00:00.000Z");
  });

  it("normalizes only valid database cards", () => {
    const raw = {
      lesson_id: "web-request-response",
      due_at: "2026-12-08T12:00:00.000Z",
      interval_days: 1,
      ease_factor: "2.50",
      repetitions: 0,
      lapses: 0,
      last_reviewed_at: null,
      last_rating: null,
      status: "active",
      created_at: start,
      updated_at: start,
    };
    expect(normalizeRevisionCard(raw)?.lessonId).toBe("web-request-response");
    expect(normalizeRevisionCard({ ...raw, status: "unexpected" })).toBeNull();
  });

  it("orders the earliest due card first", () => {
    const first = createRevisionCard("later", "2026-12-08T12:00:00.000Z");
    const second = createRevisionCard("earlier", start);
    expect(sortRevisionCards([first, second]).map((card) => card.lessonId)).toEqual(["earlier", "later"]);
  });
});
