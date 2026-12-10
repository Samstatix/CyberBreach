import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const page=readFileSync(fileURLToPath(new URL("./FoundationsArcadePage.tsx",import.meta.url)),"utf8");
const arena=readFileSync(fileURLToPath(new URL("../ctf/CTFArenaPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");
describe("Foundations Arcade",()=>{
 it("contains twelve zero-to-one missions across five domains",()=>{
  for(const domain of ["linux","network","web","soc","python"])expect(page).toContain('domain:"'+domain+'"');
  expect((page.match(/\{id:"/g)||[]).length).toBe(12);
 });
 it("teaches through hints, explanations, retries and expert twists",()=>{
  for(const term of ["hint:","explain:","expert:","NEED A HINT?","TRY AGAIN","UNLOCK EXPERT TWIST"])expect(page).toContain(term);
 });
 it("does not require sign-in or use live targets",()=>{
  expect(page).toContain("NO ACCOUNT REQUIRED");
  expect(page).toContain("no live targets");
  expect(page).toContain("Practice-only scoring");
 });
 it("is linked from the CTF Arena and app router",()=>{
  expect(arena).toContain("/ctf/foundations-arcade");
  expect(app).toContain('path="ctf/foundations-arcade"');
 });
});
