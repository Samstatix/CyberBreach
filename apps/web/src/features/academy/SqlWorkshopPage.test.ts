import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./SqlWorkshopPage.tsx",import.meta.url)),"utf8");
describe("SQL investigation workshop",()=>{
 it("includes progressive SQL missions",()=>{for(const id of ["select","filter","sort","aggregate","join","subquery","case","integrity"])expect(source).toContain('id:"'+id+'"');});
 it("uses fictional seeded data and a temporary in-memory database",()=>{expect(source).toContain("new SQL.Database()");expect(source).toContain("fictional records only");});
 it("isolates execution and documents runtime limits",()=>{expect(source).toContain('sandbox="allow-scripts"');expect(source).toContain("Content-Security-Policy");expect(source).toContain("parameterized queries");});
});
