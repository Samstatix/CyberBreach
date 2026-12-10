import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const page=readFileSync(fileURLToPath(new URL("./OpenToolchainForgePage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");
const academy=readFileSync(fileURLToPath(new URL("./AcademyPage.tsx",import.meta.url)),"utf8");
describe("Open Source Toolchain Forge",()=>{
 it("offers nine distinct job-aligned disciplines",()=>{
  for(const name of ["SOC & Incident Response","Network Detection & Engineering","Web & API Application Security","Digital Forensics & Incident Response","Threat Intelligence & OSINT","Cloud & Kubernetes Security","Malware Analysis & Reverse Engineering","DevSecOps & Supply Chain","CTF & Challenge Engineering"])expect(page).toContain(name);
 });
 it("provides three progressively harder mission modes",()=>{
  for(const level of ["New to this","I know the basics","Experienced practitioner"])expect(page).toContain(level);
  expect(page).toContain("beginner:");expect(page).toContain("intermediate:");expect(page).toContain("advanced:");
  expect(page).toContain("Your first mission");expect(page).toContain("Your expert assignment");
 });
 it("includes official open-source tool references across the security lifecycle",()=>{
  for(const tool of ["Wazuh","Sysmon","Velociraptor","Zeek","Suricata","Wireshark","OWASP Juice Shop","OWASP ZAP","Semgrep","Autopsy","Volatility 3","MISP","OpenCTI","Prowler","Falco","Ghidra","REMnux","Trivy","Syft","Grype","CTFd","CyberChef"])expect(page).toContain(tool);
  expect(page).toContain("SOURCE");expect(page).toContain("DOCUMENTATION");
 });
 it("adapts recommendations to starter, standard and workstation hardware",()=>{
  for(const tier of ["starter","standard","workstation"])expect(page).toContain(tier);
  expect(page).toContain("deferred for this hardware profile");
 });
 it("includes project outcomes and safe-use boundaries",()=>{
  expect(page).toContain("Portfolio outcome");expect(page).toContain("guardrail:");
  expect(page).toContain("never monitor networks without permission");
  expect(page).toContain("Never run unknown or live malware on a host");
 });
 it("is reachable from the app router and Academy landing page",()=>{
  expect(app).toContain('path="academy/toolchain-forge"');
  expect(academy).toContain('to="/academy/toolchain-forge"');
 });
});
