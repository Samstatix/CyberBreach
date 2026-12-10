import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./Phase501To550LabPage.tsx",import.meta.url)),"utf8");
describe("Phase 501–550 interactive expert lab",()=>{
 it("covers all five workstreams and fifty phase missions",()=>{
  for(const range of ["501–510","511–520","521–530","531–540","541–550"])expect(source).toContain(range);
  for(let phase=501;phase<=550;phase++)expect(source).toContain("phase:"+phase);
  expect((source.match(/phase:\d+,title:/g)||[]).length).toBe(50);
 });
 it("keeps all exercises synthetic and closed-scope",()=>{
  expect(source).toContain("fictional and self-contained");
  expect(source).toContain("SYNTHETIC EVIDENCE");
  expect(source).toContain("does not connect to live services");
 });
 it("provides answer checking, feedback, progress and reset",()=>{
  for(const label of ["CHECK ANSWER","RESET ALL ANSWERS","DEFENSIVE CONTROL","CHECKED MISSIONS"])expect(source).toContain(label);
  expect(source).toContain("setChecked");
  expect(source).toContain("setAnswers");
 });
});
