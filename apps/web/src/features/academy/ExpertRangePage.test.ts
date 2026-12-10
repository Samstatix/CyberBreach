import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./ExpertRangePage.tsx",import.meta.url)),"utf8");
describe("expert research range",()=>{
 it("covers ten specialist tracks and ten roadmap workstreams",()=>{
  for(const name of ["Advanced Web & API Research","Reverse Engineering & Program Analysis","Memory Safety & Binary Security","Cryptographic Protocol Research","Enterprise Identity Attack-Path Analysis","Cloud & Kubernetes Attack-Path Defence","Advanced DFIR & Memory Forensics","Malware & Threat Research","Detection Engineering & Purple Team","Vulnerability Research & Exploitability Assessment"])expect(source).toContain(name);
  for(const range of ["501–510","511–520","521–530","531–540","541–550","551–560","561–570","571–580","581–590","591–600"])expect(source).toContain(range);
 });
 it("documents scope and draft publication gates",()=>{expect(source).toContain("Authorised research only");expect(source).toContain("12</strong>");expect(source).toContain("private answers and walkthroughs");});
 it("provides search and CTF category navigation",()=>{expect(source).toContain("setQuery");expect(source).toContain('"/ctf/"+track.category');});
});
