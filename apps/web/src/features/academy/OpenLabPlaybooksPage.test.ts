import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source=readFileSync(fileURLToPath(new URL("./OpenLabPlaybooksPage.tsx",import.meta.url)),"utf8");
describe("Open-source lab integration playbooks",()=>{
 it("integrates twenty real upstream lab projects",()=>{
  for(const project of ["OWASP Juice Shop","OWASP crAPI","Game of Active Directory (GOAD)","Rhino Security Labs CloudGoat","Kubernetes Goat","Security Onion","Volatility 3 + MemLabs","Ghidra + Crackmes","AFL++ + Sanitizer Fuzzing","OWASP IoTGoat","Damn Vulnerable DeFi","DVAP / LLM Security Testbed"])expect(source).toContain(project);
  for(const project of ["Wazuh SIEM & XDR","MISP Threat Intelligence Platform","Velociraptor Endpoint DFIR","OWASP ZAP Web Security Testing","Semgrep + Gitleaks + Trivy Pipeline","Prowler Cloud Security Assessment","CTFd Challenge Hosting","Falco + Kyverno Kubernetes Defence"])expect(source).toContain(project);
  expect((source.match(/\{id:"/g)||[]).length+(source.match(/\\"id\\":\\"/g)||[]).length).toBe(20);
 });
 it("includes deployment, original missions, evidence and expert extensions",()=>{
  for(const term of ["DEPLOYMENT &amp; PREPARATION","ORIGINAL CYBERBREACH MISSIONS","REQUIRED EVIDENCE","EXPERT EXTENSIONS","OPEN UPSTREAM PROJECT"])expect(source).toContain(term);
 });
 it("states safety, isolation, cost and licensing boundaries",()=>{
  for(const term of ["Read the upstream licence","intentionally vulnerable","production","Never use real funds","real credentials"])expect(source).toContain(term);
 });
});
