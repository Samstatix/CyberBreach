import {it,expect} from "vitest";
import {workTracks,makeCase} from "./workCases";
import {findCourse} from "./academyContent";
it("links every role and generates solvable, reproducible exercises",()=>{
 workTracks.forEach((track,i)=>{
  expect(findCourse(track.course)).toBeDefined();
  expect(track.rules.length).toBe(3);
  for(let stage=0;stage<3;stage++)for(let v=0;v<10;v++){
   const task=makeCase(i,stage,v);
   expect(task.expected.length).toBeGreaterThan(0);
   expect(task.expected.length).toBeLessThan(8);
   expect(task).toEqual(makeCase(i,stage,v));
   expect(new Set(task.rows.map(r=>r.id)).size).toBe(8);
  }
 });
});
it("keeps role-specific decision boundaries explicit",()=>{
 expect(workTracks[1].rules[2][3](60,40,1)).toBe(false);
 expect(workTracks[1].rules[2][3](60,41,1)).toBe(true);
 expect(workTracks[3].rules[2][3](5,50,1)).toBe(false);
 expect(workTracks[3].rules[2][3](6,50,1)).toBe(true);
});
