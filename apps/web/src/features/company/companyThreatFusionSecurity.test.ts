import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const sql=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230004_threat_intelligence_fusion.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatFusionPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");

describe("Phase 21 threat intelligence fusion",()=>{
 it("stores workspace-scoped assessments linked to existing IOC records",()=>{
  expect(sql).toContain("company_workspace_threat_assessments");
  expect(sql).toContain("foreign key (workspace_id, indicator_id)");
  expect(sql).toContain("unique (workspace_id, indicator_id)");
 });
 it("enables RLS and revokes direct browser table access",()=>{
  expect(sql).toContain("enable row level security");
  expect(sql).toContain("revoke all on public.company_workspace_threat_assessments from public,anon,authenticated");
 });
 it("requires workspace membership for overview and assessment writes",()=>{
  expect(sql).toContain("auth.uid()");
  expect(sql).toContain("company_workspace_members");
  expect(sql).toContain("('owner','admin','security_lead','analyst','auditor')");
  expect(sql).toContain("('owner','admin','security_lead','analyst')");
 });
 it("validates ATT&CK identifier syntax, count, confidence and verified rationale",()=>{
  expect(sql).toContain("^t[0-9]{4}(\\.[0-9]{3})?$");
  expect(sql).toContain("between 0 and 100");
  expect(sql).toContain("a maximum of 20 att&ck technique ids");
  expect(sql).toContain("verified assessment requires a rationale");
 });
 it("records every analyst assessment in the workspace audit log",()=>{
  expect(sql).toContain("company_workspace_audit_log");
  expect(sql).toContain("threat_intel.assessment_saved");
 });
 it("reports IOC sightings and assessment coverage without claiming compromise",()=>{
  for(const metric of ["active_indicators","total_sightings","sightings_24h","unassessed_indicators","verified_assessments"])expect(sql).toContain(metric);
  expect(sql).toContain("company_workspace_threat_matches");
  expect(page).toContain("An IOC match is an investigative lead, not proof of compromise");
 });
 it("routes the fusion center and exposes it from the IOC library",()=>{
  expect(app).toContain('path="company/threat-fusion"');
  expect(page).toContain("upsert_company_workspace_threat_assessment");
 });
 it("provides auditor read-only and analyst assessment workflows",()=>{
  expect(page).toContain("canAssess(workspace.role)");
  expect(page).toContain("read-only access");
  expect(sql).toContain("get_company_workspace_threat_fusion_overview");
 });
});
