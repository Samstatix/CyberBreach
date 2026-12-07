import { describe, expect, it } from "vitest";
import { academyCourses } from "../academy/academyContent";
import { buildLearningCoverageMap, learningCoverageTracks } from "./learningCoverage";

describe("CYRO learning coverage map", () => {
  it("maps every Academy course exactly once", () => {
    const map = buildLearningCoverageMap([]);
    expect(map.unmappedCourseIds).toEqual([]);
    const assigned = learningCoverageTracks.flatMap((track) => [...track.courseIds]);
    expect(new Set(assigned).size).toBe(academyCourses.length);
    expect(assigned).toHaveLength(academyCourses.length);
  });

  it("starts with zero recorded coverage and no mastery claim", () => {
    const map = buildLearningCoverageMap([]);
    expect(map.completedLessons).toBe(0);
    expect(map.percentage).toBe(0);
    expect(map.completedCourses).toBe(0);
    expect(map.tracks.every((track) => track.courses.every((course) => course.status === "not-started"))).toBe(true);
  });

  it("calculates partial course and track coverage from completed lesson IDs", () => {
    const firstCourse = academyCourses[0];
    const completedIds = firstCourse.lessons.slice(0, 2).map((lesson) => lesson.id);
    const map = buildLearningCoverageMap(completedIds);
    const course = map.tracks.flatMap((track) => track.courses).find((item) => item.courseId === firstCourse.id);
    expect(course?.completedLessons).toBe(2);
    expect(course?.status).toBe("in-progress");
    expect(map.completedLessons).toBe(2);
  });

  it("marks a course complete only when every lesson is recorded complete", () => {
    const firstCourse = academyCourses[0];
    const map = buildLearningCoverageMap(firstCourse.lessons.map((lesson) => lesson.id));
    const course = map.tracks.flatMap((track) => track.courses).find((item) => item.courseId === firstCourse.id);
    expect(course?.status).toBe("completed");
    expect(course?.percentage).toBe(100);
    expect(map.completedCourses).toBe(1);
  });

  it("ignores unknown lesson IDs and never exceeds full coverage", () => {
    const allIds = academyCourses.flatMap((course) => course.lessons.map((lesson) => lesson.id));
    const map = buildLearningCoverageMap([...allIds, "made-up-lesson"]);
    expect(map.completedLessons).toBe(map.totalLessons);
    expect(map.percentage).toBe(100);
    expect(map.unmappedCourseIds).toEqual([]);
  });
});
