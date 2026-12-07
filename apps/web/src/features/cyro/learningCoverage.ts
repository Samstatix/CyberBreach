import { academyCourses } from "../academy/academyContent";

export type CourseCoverage = {
  courseId: string;
  title: string;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  status: "not-started" | "in-progress" | "completed";
};

export type LearningTrackCoverage = {
  id: string;
  title: string;
  description: string;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  completedCourses: number;
  totalCourses: number;
  courses: CourseCoverage[];
};

export type LearningCoverageMap = {
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  completedCourses: number;
  totalCourses: number;
  tracks: LearningTrackCoverage[];
  unmappedCourseIds: string[];
};

export const learningCoverageTracks = [
  { id: "foundations", title: "Core foundations", description: "The shared building blocks behind every cybersecurity discipline.", courseIds: ["cybersecurity-fundamentals", "networking-essentials", "linux-foundations"] },
  { id: "web", title: "Web and application security", description: "Understand browser/server behaviour, application controls and responsible testing.", courseIds: ["web-security-foundations", "professional-bug-bounty"] },
  { id: "assessment", title: "Assessment and security automation", description: "Plan authorised security assessments and use code to make repeatable security work more reliable.", courseIds: ["security-assessment-methodology", "python-for-security-automation"] },
  { id: "defense", title: "Defensive operations", description: "Monitor systems, investigate alerts and coordinate defensive improvement.", courseIds: ["soc-siem-operations", "purple-team-operations"] },
  { id: "investigation", title: "Investigation and forensics", description: "Work from evidence, timelines and careful digital investigation.", courseIds: ["digital-forensics-foundations", "osint-foundations", "malware-threat-intelligence"] },
  { id: "engineering", title: "Security engineering", description: "Build deeper foundations in cryptography and AI security.", courseIds: ["cryptography-foundations", "ai-security-foundations"] },
  { id: "reverse", title: "Reverse engineering and low-level security", description: "Study executable structure, binary behaviour and vulnerability research.", courseIds: ["reverse-engineering-foundations", "binary-exploitation-foundations", "reverse-engineering-research"] },
  { id: "capstone", title: "Applied capstone", description: "Bring knowledge together in a structured professional project.", courseIds: ["professional-capstone"] },
] as const;

export function buildLearningCoverageMap(completedLessonIds: string[]): LearningCoverageMap {
  const completed = new Set(completedLessonIds);
  const assigned = new Set<string>();
  const tracks = learningCoverageTracks.map((track) => {
    const courses = track.courseIds.flatMap((courseId) => {
      const course = academyCourses.find((item) => item.id === courseId);
      if (!course) return [];
      assigned.add(courseId);
      const completedLessons = course.lessons.filter((lesson) => completed.has(lesson.id)).length;
      const totalLessons = course.lessons.length;
      const percentage = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
      return [{
        courseId,
        title: course.title,
        completedLessons,
        totalLessons,
        percentage,
        status: completedLessons === 0
          ? "not-started" as const
          : completedLessons === totalLessons
            ? "completed" as const
            : "in-progress" as const,
      }];
    });
    const completedLessons = courses.reduce((sum, course) => sum + course.completedLessons, 0);
    const totalLessons = courses.reduce((sum, course) => sum + course.totalLessons, 0);
    return {
      id: track.id,
      title: track.title,
      description: track.description,
      completedLessons,
      totalLessons,
      percentage: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
      completedCourses: courses.filter((course) => course.status === "completed").length,
      totalCourses: courses.length,
      courses,
    };
  });
  const allCourses = tracks.flatMap((track) => track.courses);
  const completedLessons = allCourses.reduce((sum, course) => sum + course.completedLessons, 0);
  const totalLessons = allCourses.reduce((sum, course) => sum + course.totalLessons, 0);
  return {
    completedLessons,
    totalLessons,
    percentage: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
    completedCourses: allCourses.filter((course) => course.status === "completed").length,
    totalCourses: allCourses.length,
    tracks,
    unmappedCourseIds: academyCourses.filter((course) => !assigned.has(course.id)).map((course) => course.id),
  };
}
