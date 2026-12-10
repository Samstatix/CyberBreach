import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./OpenResourceLibraryPage.tsx",import.meta.url)),"utf8");
describe("open learning resource library",()=>{
 it("links to original publishers and a broad cross-section of public resources",()=>{
  for(const url of ["https://docs.python.org/3/tutorial/","https://portswigger.net/web-security","https://owasp.org/www-project-web-security-testing-guide/","https://attack.mitre.org/","https://cfreds.nist.gov/","https://github.com/Orange-Cyberdefense/GOAD","https://github.com/sonuoffsec/DVAP","https://github.com/AFLplusplus/AFLplusplus","https://github.com/OWASP/IoTGoat","https://github.com/theredguild/damn-vulnerable-defi"])expect(source).toContain(url);
  expect((source.match(/\{name:/g)||[]).length).toBeGreaterThanOrEqual(160);
 });
 it("supports search and two filters",()=>{expect(source).toContain("setQuery");expect(source).toContain("setCategory");expect(source).toContain("setKind");expect(source).toContain("visible.length");});
 it("explains attribution and licence caveats",()=>{expect(source).toContain("Free access does not grant redistribution rights");expect(source).toContain("Credit: {item.credit}");});
});
