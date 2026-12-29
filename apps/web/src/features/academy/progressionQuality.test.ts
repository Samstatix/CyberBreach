import {describe,it,expect} from "vitest";
import {academyCourses} from "./academyContent";
import {buildLearningPlan,learningGoals} from "./learningPaths";
import {drills} from "../ctf/EvidencePractice";
import {getPublishedChallenges} from "../ctf/challengeCatalog";
describe("learning quality",()=>{
 it("provides ordered practice and an easy bridge for each goal",()=>{
  for(const goal of learningGoals){
   const plan=buildLearningPlan(goal.id,"new","4");
   expect(plan.courses.some(c=>c.id==="ctf-foundations")).toBe(true);
   const levels=plan.practiceSequence.map(m=>m.level);
   expect([...new Set(levels)]).toEqual(["FOUNDATION","INTERMEDIATE","ADVANCED"]);
   expect(levels).toEqual([...levels].sort((a,b)=>["FOUNDATION","INTERMEDIATE","ADVANCED"].indexOf(a)-["FOUNDATION","INTERMEDIATE","ADVANCED"].indexOf(b)));
  }
  for(const category of new Set(getPublishedChallenges().map(c=>c.category))){
   expect(drills[category].length).toBeGreaterThanOrEqual(2);
   for(const row of drills[category])expect(row.every(value=>value.trim().length>0)).toBe(true);
  }
 });
 it("avoids systematic answer-length cues in either direction",()=>{
  const lessons=academyCourses.flatMap(c=>c.lessons);
  for(const sign of [1,-1]){
   const giveaways=lessons.filter(l=>{
    const key=l.options.find(o=>o.id===l.correctOption)!;
    return l.options.filter(o=>o!==key).every(o=>sign*(key.label.length-o.label.length)>0);
   });
   expect(giveaways.length/lessons.length).toBeLessThan(0.45);
  }
 });
});
