export type RevisionRating = "again" | "hard" | "good" | "easy";
export type RevisionStatus = "active" | "paused";

export type RevisionCard = {
  lessonId: string;
  dueAt: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  lastReviewedAt: string | null;
  lastRating: RevisionRating | null;
  status: RevisionStatus;
  createdAt: string;
  updatedAt: string;
};

const ratings = new Set<RevisionRating>(["again", "hard", "good", "easy"]);

function boundedInteger(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, Math.round(value)));
}

export function createRevisionCard(lessonId: string, createdAt = new Date().toISOString()): RevisionCard {
  const dueAt = new Date(Date.parse(createdAt) + 24 * 60 * 60 * 1000);
  if (!lessonId || !Number.isFinite(dueAt.getTime())) throw new Error("A valid lesson and timestamp are required.");
  return {
    lessonId,
    dueAt: dueAt.toISOString(),
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    lastReviewedAt: null,
    lastRating: null,
    status: "active",
    createdAt,
    updatedAt: createdAt,
  };
}

/**
 * A transparent, SM-2-inspired schedule. Ratings describe the learner's recall
 * experience for this review, not a measured ability or mastery level.
 */
export function calculateNextRevision(
  card: RevisionCard,
  rating: RevisionRating,
  reviewedAt = new Date().toISOString(),
): RevisionCard {
  if (!ratings.has(rating)) throw new Error("Choose a valid revision rating.");
  const timestamp = Date.parse(reviewedAt);
  if (!Number.isFinite(timestamp)) throw new Error("A valid review timestamp is required.");
  if (card.status !== "active") throw new Error("Resume this revision card before reviewing it.");

  let intervalDays = card.intervalDays;
  let easeFactor = card.easeFactor;
  let repetitions = card.repetitions;
  let lapses = card.lapses;

  if (rating === "again") {
    intervalDays = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    repetitions = 0;
    lapses += 1;
  } else if (rating === "hard") {
    intervalDays = repetitions === 0 ? 1 : repetitions === 1 ? 2 : Math.ceil(intervalDays * 1.2);
    easeFactor = Math.max(1.3, easeFactor - 0.15);
    repetitions += 1;
  } else if (rating === "good") {
    intervalDays = repetitions === 0 ? 1 : repetitions === 1 ? 3 : Math.round(intervalDays * easeFactor);
    repetitions += 1;
  } else {
    intervalDays = repetitions === 0 ? 3 : repetitions === 1 ? 5 : Math.round(intervalDays * (easeFactor + 0.3));
    easeFactor = Math.min(3.5, easeFactor + 0.15);
    repetitions += 1;
  }

  intervalDays = boundedInteger(intervalDays, 1, 180);
  const dueAt = new Date(timestamp + intervalDays * 24 * 60 * 60 * 1000).toISOString();
  return {
    ...card,
    dueAt,
    intervalDays,
    easeFactor: Math.round(easeFactor * 100) / 100,
    repetitions,
    lapses,
    lastReviewedAt: reviewedAt,
    lastRating: rating,
    updatedAt: reviewedAt,
  };
}

export function pauseRevisionCard(card: RevisionCard, paused: boolean, updatedAt = new Date().toISOString()): RevisionCard {
  const timestamp = Date.parse(updatedAt);
  if (!Number.isFinite(timestamp)) throw new Error("A valid update timestamp is required.");
  return {
    ...card,
    status: paused ? "paused" : "active",
    dueAt: !paused && Date.parse(card.dueAt) < timestamp ? updatedAt : card.dueAt,
    updatedAt,
  };
}

export function normalizeRevisionCard(value: unknown): RevisionCard | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const rating = typeof raw.last_rating === "string" && ratings.has(raw.last_rating as RevisionRating)
    ? raw.last_rating as RevisionRating
    : null;
  const status = raw.status === "paused" ? "paused" : raw.status === "active" ? "active" : null;
  const lessonId = typeof raw.lesson_id === "string" ? raw.lesson_id : "";
  const dueAt = typeof raw.due_at === "string" ? raw.due_at : "";
  const createdAt = typeof raw.created_at === "string" ? raw.created_at : "";
  const updatedAt = typeof raw.updated_at === "string" ? raw.updated_at : "";
  if (!lessonId || !Number.isFinite(Date.parse(dueAt)) || !status ||
      !Number.isFinite(Date.parse(createdAt)) || !Number.isFinite(Date.parse(updatedAt))) return null;
  return {
    lessonId,
    dueAt,
    intervalDays: boundedInteger(Number(raw.interval_days) || 1, 1, 180),
    easeFactor: Math.min(3.5, Math.max(1.3, Number(raw.ease_factor) || 2.5)),
    repetitions: boundedInteger(Number(raw.repetitions) || 0, 0, 10000),
    lapses: boundedInteger(Number(raw.lapses) || 0, 0, 10000),
    lastReviewedAt: typeof raw.last_reviewed_at === "string" ? raw.last_reviewed_at : null,
    lastRating: rating,
    status,
    createdAt,
    updatedAt,
  };
}

export function sortRevisionCards(cards: RevisionCard[]): RevisionCard[] {
  return [...cards].sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
}
