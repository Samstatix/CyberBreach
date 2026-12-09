import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./PhaseRoadmapPage.tsx",import.meta.url)),"utf8");
describe("Phase 401–500 roadmap",()=>{
 it("defines all ten workstreams",()=>{expect((source.match(/range:"4/g)||[]).length).toBe(10);});
 it("makes clear that roadmap items are not automatically completed",()=>{expect(source).toContain("not marked complete until");expect(source).toContain("ROADMAP");});
 it("links to programming tracks and public resources",()=>{expect(source).toContain("/academy/programming");expect(source).toContain("/academy/open-resources");});
});
