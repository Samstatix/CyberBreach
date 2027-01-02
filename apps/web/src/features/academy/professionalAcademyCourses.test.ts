import { describe, expect, it } from "vitest";
import { academyCourses, findCourse, findLesson } from "./academyContent";

const professionalCourseIds = [
  "reverse-engineering-research", "malware-threat-intelligence", "soc-siem-operations",
  "professional-bug-bounty", "purple-team-operations", "professional-capstone",
];

describe("Phase 48 professional Academy curriculum", () => {
  it("registers all six professional pathways with three lessons each", () => {
    for (const id of professionalCourseIds) {
      const course = findCourse(id);
      expect(course, id).toBeDefined();
      expect(course?.lessons).toHaveLength(3);
      expect(course?.outcomes.length).toBeGreaterThanOrEqual(3);
    }
  });
  it("uses unique course and lesson identifiers", () => {
    const courseIds = academyCourses.map((course) => course.id);
    const lessonIds = academyCourses.flatMap((course) => course.lessons.map((lesson) => lesson.id));
    expect(new Set(courseIds).size).toBe(courseIds.length);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
  });
  it("provides complete content, valid knowledge checks and sources for every new lesson", () => {
    for (const courseId of professionalCourseIds) {
      const course = findCourse(courseId)!;
      for (const lesson of course.lessons) {
        expect(lesson.objectives.length).toBeGreaterThanOrEqual(2);
        expect(lesson.blocks.length).toBeGreaterThanOrEqual(2);
        expect(lesson.keyTerms.length).toBeGreaterThanOrEqual(3);
        expect(lesson.workedExample.steps.length).toBeGreaterThanOrEqual(4);
        expect(lesson.options.some((option) => option.id === lesson.correctOption)).toBe(true);
        expect(lesson.feedback.length).toBeGreaterThan(30);
        expect(lesson.sources.length).toBeGreaterThanOrEqual(2);
        expect(lesson.sources.every((source) => source.url.startsWith("https://"))).toBe(true);
        expect(findLesson(lesson.id)?.course.id).toBe(courseId);
      }
    }
  });
});
