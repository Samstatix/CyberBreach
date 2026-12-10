import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./ProgrammingPathwaysPage.tsx",import.meta.url)),"utf8");
describe("programming pathways",()=>{
 it("covers seven practical language and engineering tracks",()=>{for(const id of ["python","bash","powershell","javascript","c","sql","gitdevops"])expect(source).toContain('id:"'+id+'"');});
 it("includes project outcomes and source references",()=>{expect(source).toContain("portfolio project");expect(source).toContain("Original learning resources");expect(source).toContain("active.project");});
 it("links learners to the Python playground and resource catalogue",()=>{expect(source).toContain("/academy/python-workshop");expect(source).toContain("/academy/open-resources");});
});
