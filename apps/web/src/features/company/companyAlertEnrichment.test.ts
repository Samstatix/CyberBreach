import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230015_alert_enrichment_risk_prioritization.sql",import.meta.url)),"utf8").toLowerCase();
const verification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/038_alert_enrichment_risk_prioritization.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanySocAlertsPage.tsx",import.meta.url)),"utf8");

describe("Phase 28.2 alert enrichment and risk prioritization",()=>{
 it("stores immutable evidence snapshots in a workspace-scoped RLS table",()=>{
  expect(migration).toContain("company_workspace_alert_enrichments");
  expect(migration).toContain("foreign key(workspace_id,alert_id)");
  expect(migration).toContain("enable row level security");
  expect(migration).toContain("from public,anon,authenticated");
 });
 it("only considers enabled, unexpired indicators matched to the selected alert",()=>{
  expect(migration).toContain("company_workspace_threat_matches");
  expect(migration).toContain("i.enabled and (i.expires_at is null or i.expires_at>now())");
  expect(migration).toContain("count(distinct i.id)");
 });
 it("enriches from campaigns, ATT&CK techniques, enabled detections and current correlations",()=>{
  expect(migration).toContain("company_workspace_threat_campaign_indicators");
  expect(migration).toContain("company_workspace_threat_campaign_techniques");
  expect(migration).toContain("company_workspace_detection_matches");
  expect(migration).toContain("and r.enabled");
  expect(migration).toContain("company_workspace_threat_correlations");
  expect(migration).toContain("c.status<>'dismissed'");
  expect(migration).toContain("c.is_current");
 });
 it("uses a bounded explainable heuristic and explicitly disclaims probability or attribution",()=>{
  expect(migration).toContain("v_base:=case v_alert.severity");
  expect(migration).toContain("least(100,greatest(0");
  expect(migration).toContain("confidence_method");
  expect(migration).toContain("not a probability");
  expect(migration).toContain("not proof");
 });
 it("generates actionable recommendations without automatically changing alert severity or executing response actions",()=>{
  expect(migration).toContain("v_recommendations:=jsonb_build_array");
  expect(migration).toContain("company_workspace_alert_events");
  expect(migration).toContain("company_workspace_audit_log");
  expect(migration).not.toContain("update public.company_workspace_alerts set severity");
  expect(migration).not.toContain("execute_company_workspace_playbook_run");
 });
 it("requires workspace roles for enrichment and permits auditor read-only access",()=>{
  expect(migration).toContain("('owner','admin','security_lead','analyst')");
  expect(migration).toContain("('owner','admin','security_lead','analyst','auditor')");
  expect(migration).toContain("enrich_company_workspace_alert(uuid,uuid)");
  expect(migration).toContain("get_company_workspace_alert_enrichment(uuid,uuid)");
 });
 it("integrates analyst-triggered enrichment and transparent scoring in the SOC alert profile",()=>{
  expect(page).toContain("enrich_company_workspace_alert");
  expect(page).toContain("get_company_workspace_alert_enrichment");
  expect(page).toContain("RUN ENRICHMENT");
  expect(page).toContain("HEURISTIC RISK SCORE");
  expect(page).toContain("not a probability");
 });
 it("provides fail-fast verification for grants, RLS and evidence-source joins",()=>{
  expect(verification).toContain("has_table_privilege");
  expect(verification).toContain("has_function_privilege");
  expect(verification).toContain("company_workspace_threat_matches");
  expect(verification).toContain("company_workspace_detection_matches");
  expect(verification).toContain("company_workspace_threat_correlations");
 });
});
