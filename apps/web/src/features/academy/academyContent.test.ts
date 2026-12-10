import { describe, expect, it } from "vitest";
import { academyCourses, findCourse, findLesson, getCyroLessonContext } from "./academyContent";

describe("CyberBreach Academy curriculum", () => {
  it("includes the extended web, cryptography, forensics and AI learning paths", () => {
    expect(academyCourses.length).toBeGreaterThanOrEqual(12);
    expect(findCourse("security-assessment-methodology")?.lessons).toHaveLength(6);
    expect(findCourse("python-for-security-automation")?.lessons).toHaveLength(13);
    const totalLessons = academyCourses.reduce((total, course) => total + course.lessons.length, 0);
    expect(totalLessons).toBeGreaterThanOrEqual(28);
  });

  it("covers practical Python standard-library automation modules", () => {
    const ids = findCourse("python-for-security-automation")?.lessons.map((lesson) => lesson.id) ?? [];
    for (const id of ["python-standard-library-filesystem","python-command-line-logging","python-json-csv-data","python-hashing-secrets","python-networking-standard-library","python-subprocess-safe-automation","python-databases-archives","python-testing-concurrency"]) expect(ids).toContain(id);
  });

  it("uses unique course and lesson identifiers", () => {
    const courseIds = academyCourses.map((course) => course.id);
    const lessonIds = academyCourses.flatMap((course) => course.lessons.map((lesson) => lesson.id));

    expect(new Set(courseIds).size).toBe(courseIds.length);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
  });

  it("gives every lesson objectives, teaching content and a knowledge check", () => {
    for (const course of academyCourses) {
      expect(course.lessons.length).toBeGreaterThan(0);
      for (const lesson of course.lessons) {
        expect(lesson.objectives.length).toBeGreaterThan(0);
        expect(lesson.blocks.length).toBeGreaterThan(0);
        expect(lesson.keyTerms.length).toBeGreaterThan(0);
        expect(lesson.options.length).toBeGreaterThanOrEqual(2);
        expect(lesson.options.some((option) => option.id === lesson.correctOption)).toBe(true);
        expect(lesson.feedback.length).toBeGreaterThan(20);
      }
    }
  });

  it("resolves each lesson to exactly one parent course", () => {
    for (const course of academyCourses) {
      expect(findCourse(course.id)?.title).toBe(course.title);
      for (const lesson of course.lessons) {
        const result = findLesson(lesson.id);
        expect(result?.course.id).toBe(course.id);
        expect(result?.lesson.id).toBe(lesson.id);
      }
    }
  });

  it("provides CYRO with lesson teaching content but never quiz answers", () => {
    for (const course of academyCourses) {
      for (const lesson of course.lessons) {
        const context = getCyroLessonContext(lesson.id);
        expect(context?.title).toBe(lesson.title);
        expect(context?.objectives).toEqual(lesson.objectives);
        expect(context?.blocks.length).toBeGreaterThan(0);
        expect(context).not.toHaveProperty("question");
        expect(context).not.toHaveProperty("options");
        expect(context).not.toHaveProperty("correctOption");
        expect(context).not.toHaveProperty("feedback");
      }
    }
    expect(getCyroLessonContext("not-a-real-lesson")).toBeUndefined();
  });

  it("uses secure external reference URLs", () => {
    for (const course of academyCourses) {
      for (const lesson of course.lessons) {
        for (const source of lesson.sources) {
          expect(source.url.startsWith("https://")).toBe(true);
        }
      }
    }
  });
});
