import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const sql=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230006_attack_reference_catalogue.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyAttackCataloguePage.tsx",import.meta.url)),"utf8");
const fusion=readFileSync(fileURLToPath(new URL("./CompanyThreatFusionPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");

describe("Phase 23 ATT&CK reference catalogue",()=>{
 it("creates a versioned catalogue with technique metadata and parent links",()=>{
  expect(sql).toContain("company_attack_technique_catalog");
  expect(sql).toContain("parent_technique_id");
  expect(sql).toContain("catalogue_version");
  expect(sql).toContain("detection_guidance");
 });
 it("seeds parent techniques before their sub-techniques",()=>{
  expect(sql.indexOf("('t1059',")).toBeGreaterThanOrEqual(0);
  expect(sql.indexOf("('t1059.001'")).toBeGreaterThan(sql.indexOf("('t1059',"));
  expect(sql.indexOf("('t1566.001'")).toBeGreaterThan(sql.indexOf("('t1566',"));
 });
 it("protects catalogue table and exposes bounded authenticated RPCs",()=>{
  expect(sql).toContain("enable row level security");
  expect(sql).toContain("revoke all on public.company_attack_technique_catalog from public,anon,authenticated");
  expect(sql).toContain("grant execute on function public.get_company_attack_technique_catalog");
  expect(sql).toContain("p_limit not between 1 and 200");
 });
 it("validates known and unknown technique IDs",()=>{
  expect(sql).toContain("validate_company_attack_technique_ids");
  expect(sql).toContain("'unknown',v_unknown");
  expect(sql).toContain("not c.revoked and not c.deprecated");
 });
 it("enforces catalogue validation at database write time",()=>{
  expect(sql).toContain("enforce_company_attack_technique_catalogue");
  expect(sql).toContain("before insert or update of technique_ids");
  expect(fusion).toContain("validate_company_attack_technique_ids");
  expect(fusion).toContain("Unknown or inactive ATT&CK IDs");
 });
 it("provides catalogue search, tactic filters and canonical reference links",()=>{
  expect(page).toContain("p_search");
  expect(page).toContain("p_tactic");
  expect(page).toContain("selected.url");
  expect(page).toContain("detection_guidance");
 });
 it("routes catalogue page and links it from threat intelligence workflows",()=>{
  expect(app).toContain('path="company/attack-catalogue"');
  expect(fusion).toContain("/company/attack-catalogue");
 });
});
