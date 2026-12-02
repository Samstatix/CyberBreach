import {describe,expect,it} from "vitest";
import {academyCourses,findCourse} from "./academyContent";
import {buildLearningPlan,learningGoals} from "./learningPaths";
describe("guided learning plan recommendations",()=>{
 it("provides a complete beginner route with foundations before specialization",()=>{
  const plan=buildLearningPlan("defense","new","4");
  expect(plan.courses.slice(0,3).map(course=>course.id)).toEqual(["cybersecurity-fundamentals","networking-essentials","linux-foundations"]);
  expect(plan.courses.length).toBeGreaterThanOrEqual(5);
  expect(plan.optionalFoundations).toHaveLength(0);
 });
 it("offers goal-specific paths for every learning interest",()=>{
  for(const goal of learningGoals){
   const plan=buildLearningPlan(goal.id,"some","4");
   expect(plan.courses.length).toBeGreaterThanOrEqual(3);
   expect(plan.courses[0].id).not.toBe("cybersecurity-fundamentals");
  }
 });
 it("keeps foundations available as optional refreshers for experienced learners",()=>{
  const plan=buildLearningPlan("web","experienced","7");
  expect(plan.optionalFoundations.map(course=>course.id)).toEqual(["cybersecurity-fundamentals","networking-essentials","linux-foundations"]);
 });
 it("references only existing courses and does not repeat courses",()=>{
  for(const goal of learningGoals){
   for(const experience of ["new","some","experienced"] as const){
    const plan=buildLearningPlan(goal.id,experience,"2");
    const ids=plan.courses.map(course=>course.id);
    expect(new Set(ids).size).toBe(ids.length);
    for(const course of ids)expect(findCourse(course)).toBeDefined();
   }
  }
  expect(academyCourses.length).toBeGreaterThanOrEqual(12);
 });
 it("estimates time from published lesson durations and selected weekly pace",()=>{
  const relaxed=buildLearningPlan("defense","new","2");
  const focused=buildLearningPlan("defense","new","7");
  expect(relaxed.totalMinutes).toBeGreaterThan(0);
  expect(relaxed.estimatedWeeks).toBeGreaterThanOrEqual(focused.estimatedWeeks);
  expect(relaxed.totalLessons).toBe(relaxed.courses.reduce((sum,course)=>sum+course.lessons.length,0));
 });
});
