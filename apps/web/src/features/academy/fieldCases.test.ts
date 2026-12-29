import {it,expect} from "vitest";
import {tracks,matchesEvidence} from "./fieldCases";
it("has a single passing pair and feedback for each case",()=>{
 for(const t of tracks){
  expect(t.url.startsWith("https://")).toBe(true);
  expect(t.cases.length).toBeGreaterThanOrEqual(3);
  for(const [, ,options,key,why] of t.cases){
   expect(new Set(options).size).toBe(4);
   expect(why.length).toBeGreaterThan(30);
   let count=0;
   for(let i=0;i<4;i++)for(let j=0;j<i;j++)if(matchesEvidence([i,j],key))count++;
   expect(count).toBe(1);
   expect(matchesEvidence([...key,0],key)).toBe(false);
  }
 }
});
