import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./OpenEcosystemPage.tsx",import.meta.url)),"utf8");
describe("Open Cybersecurity Ecosystem route",()=>{
 it("integrates both existing public resource and challenge engines",()=>{
  expect(source).toContain("OpenResourceIntegrationHub");
  expect(source).toContain("OpenResourceExpansion");
  expect(source).toContain("Open Cybersecurity Ecosystem");
 });
 it("explains attribution, upstream terms and original companion challenges",()=>{
  expect(source).toContain("licence");
  expect(source).toContain("dataset terms");
  expect(source).toContain("original companion challenges");
 });
});
