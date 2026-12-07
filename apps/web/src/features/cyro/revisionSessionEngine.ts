import { findLesson } from "../academy/academyContent";
import { sortRevisionCards, type RevisionCard } from "./revisionScheduler";

export type RevisionSessionItem = {
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  question: string;
  options: Array<{ id: string; label: string }>;
};

export type RevisionAnswerResult = {
  correct: boolean;
  correctOption: string;
  explanation: string;
};

export function buildRevisionSession(
  cards: RevisionCard[],
  now = Date.now(),
  limit = 10,
): RevisionSessionItem[] {
  const safeLimit = Math.min(20, Math.max(1, Math.trunc(limit) || 10));
  return sortRevisionCards(cards.filter((card) =>
    card.status === "active" && Date.parse(card.dueAt) <= now
  ))
    .slice(0, safeLimit)
    .flatMap((card) => {
      const found = findLesson(card.lessonId);
      if (!found || !found.lesson.question || !found.lesson.options.length) return [];
      return [{
        lessonId: card.lessonId,
        lessonTitle: found.lesson.title,
        courseTitle: found.course.title,
        question: found.lesson.question,
        options: found.lesson.options.map((option) => ({ id: option.id, label: option.label })),
      }];
    });
}

export function evaluateRevisionAnswer(lessonId: string, selectedOption: string): RevisionAnswerResult | null {
  const found = findLesson(lessonId);
  if (!found || !selectedOption || !found.lesson.options.some((option) => option.id === selectedOption)) return null;
  return {
    correct: selectedOption === found.lesson.correctOption,
    correctOption: found.lesson.correctOption,
    explanation: found.lesson.feedback,
  };
}
