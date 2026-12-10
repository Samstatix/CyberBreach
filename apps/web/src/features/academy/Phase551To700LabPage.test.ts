import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./Phase551To700LabPage.tsx",import.meta.url)),"utf8");
describe("Phase 551–700 expert open-source challenge range",()=>{
 it("defines all fifteen ten-phase workstreams and 150 challenge titles",()=>{
  for(const range of ["551–560","561–570","571–580","581–590","591–600","601–610","611–620","621–630","631–640","641–650","651–660","661–670","671–680","681–690","691–700"])expect(source).toContain('range:"'+range+'"');
  const titleBlocks=[...source.matchAll(/titles:\[([\s\S]*?)\]/g)];
  expect(titleBlocks).toHaveLength(15);
  expect(titleBlocks.reduce((sum,match)=>sum+(match[1].match(/"[^"]+"/g)||[]).length,0)).toBe(150);
 });
 it("includes step guides, setup, deliverables, notes and open-source references",()=>{
  for(const term of ["STEP-BY-STEP GUIDE","LAB SETUP &amp; SCOPE","REQUIRED SUBMISSION","OPEN-SOURCE LEARNING OPTIONS","MY RESEARCH NOTES","HARDCORE EXTENSIONS","Expert grading rubric"])expect(source).toContain(term);
  expect(source).toContain("https://github.com/");
 });
 it("keeps the curriculum authorised and isolated",()=>{
  expect(source).toContain("Authorised, isolated research only");
  expect(source).toContain("No challenge requires attacking public systems");
  expect(source).toContain("synthetic evidence");
 });
 it("provides searchable missions and review tracking",()=>{
  expect(source).toContain("setSearch");
  expect(source).toContain("setCompleted");
  expect(source).toContain("RESET CHECKLIST &amp; NOTES");
  expect(source).toContain("NEXT MISSION");
 });
});
