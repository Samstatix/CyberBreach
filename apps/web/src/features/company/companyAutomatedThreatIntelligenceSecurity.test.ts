import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230008_automated_threat_intelligence_operations.sql",import.meta.url)),"utf8").toLowerCase();
const sync=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/sync-threat-connector/index.ts",import.meta.url)),"utf8");
const scheduler=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/schedule-threat-connectors/index.ts",import.meta.url)),"utf8");
const cron=readFileSync(fileURLToPath(new URL("../../../../../supabase/scheduling/phase25_threat_connector_cron.sql",import.meta.url)),"utf8");
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatConnectorsPage.tsx",import.meta.url)),"utf8");
describe("Phase 25 automated threat intelligence",()=>{
 it("claims due connectors with service-role-only access and skip-locked concurrency",()=>{
  expect(migration).toContain("claim_due_company_workspace_threat_connectors");
  expect(migration).toContain("auth.role() is distinct from 'service_role'");
  expect(migration).toContain("for update skip locked");
  expect(migration).toContain("to service_role");
 });
 it("supports bounded automatic runs and retry metadata",()=>{
  expect(migration).toContain("next_sync_at");
  expect(migration).toContain("consecutive_failures");
  expect(sync).toContain("Math.pow(2");
  expect(scheduler).toContain("p_limit:2");
  expect(scheduler).toContain("token!==serviceKey");
 });
 it("records append-only indicator history and observation metadata",()=>{
  expect(migration).toContain("company_workspace_threat_indicator_history");
  expect(migration).toContain("first_seen_at");
  expect(migration).toContain("last_seen_at");
  expect(migration).toContain("observation_count");
  expect(migration).toContain("append_company_threat_indicator_history");
 });
 it("preserves multi-source provenance for corroboration",()=>{
  expect(migration).toContain("company_workspace_threat_indicator_sources");
  expect(migration).toContain("average_source_trust");
  expect(migration).toContain("source_count");
 });
 it("uses a transparent directional intelligence score",()=>{
  expect(migration).toContain("i.confidence*0.35");
  expect(migration).toContain("avg_trust,50)*0.25");
  expect(migration).toContain("freshness_score");
  expect(migration).toContain("intelligence_score");
 });
 it("normalizes IPv4 aliases to the existing IOC ip type",()=>{
  expect(sync).toContain('return "ip"');
  expect(migration).toContain("v_type in ('ipv4','ip-address')");
 });
 it("keeps scheduled service authentication out of frontend code and uses Vault for cron",()=>{
  expect(scheduler).toContain("SUPABASE_SERVICE_ROLE_KEY");
  expect(cron).toContain("vault.decrypted_secrets");
  expect(cron).toContain("cron.schedule");
  expect(page).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
 });
 it("exposes score data and next scheduled sync in the connector UI",()=>{
  expect(page).toContain("get_company_workspace_threat_intelligence_scores");
  expect(page).toContain("next_sync_at");
  expect(page).toContain("Highest-scoring indicators");\n  expect(page).toContain("get_company_workspace_threat_indicator_history");\n  expect(page).toContain("VIEW HISTORY");
 });
});
