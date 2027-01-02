import { describe, expect, it } from "vitest";
import { academyCourses, findCourse, findLesson, getCyroLessonContext } from "./academyContent";

describe("CyberBreach Academy curriculum", () => {
  it("includes the extended web, cryptography, forensics and AI learning paths", () => {
    expect(academyCourses.length).toBeGreaterThanOrEqual(17);
    expect(findCourse("security-assessment-methodology")?.lessons).toHaveLength(6);
    expect(findCourse("python-for-security-automation")?.lessons).toHaveLength(4);
    const totalLessons = academyCourses.reduce((total, course) => total + course.lessons.length, 0);
    expect(totalLessons).toBeGreaterThanOrEqual(55);
  });

  it("publishes all previously authored foundation courses and the 12-lesson CTF starter path", () => {
    for (const id of [
      "web-security-foundations", "cryptography-foundations",
      "digital-forensics-foundations", "ai-security-foundations",
      "reverse-engineering-foundations", "binary-exploitation-foundations",
      "osint-foundations",
    ]) expect(findCourse(id), id).toBeDefined();

    const ctf = findCourse("ctf-foundations");
    expect(ctf?.lessons).toHaveLength(12);
    expect(ctf?.lessons.map((lesson) => lesson.id)).toEqual([
      "ctf-web-request-triage", "ctf-web-authorization-matrix",
      "ctf-crypto-bytes-and-encodings", "ctf-crypto-hash-integrity",
      "ctf-re-file-identification", "ctf-re-control-flow-tracing",
      "ctf-pwn-buffer-boundaries", "ctf-pwn-mitigation-basics",
      "ctf-forensics-time-normalization", "ctf-forensics-chain-of-custody",
      "ctf-osint-source-provenance", "ctf-osint-metadata-limits",
    ]);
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
