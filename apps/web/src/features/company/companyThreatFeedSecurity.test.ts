import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const sql=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230005_threat_feed_intelligence_engine.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatFeedPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");

describe("Phase 22 threat feed intelligence engine",()=>{
 it("creates workspace-scoped source and ingestion run tables",()=>{
  expect(sql).toContain("company_workspace_threat_sources");
  expect(sql).toContain("company_workspace_threat_feed_runs");
  expect(sql).toContain("foreign key(workspace_id,source_id)");
 });
 it("enables RLS and revokes direct browser access",()=>{
  expect(sql).toContain("alter table public.company_workspace_threat_sources enable row level security");
  expect(sql).toContain("alter table public.company_workspace_threat_feed_runs enable row level security");
  expect(sql).toContain("revoke all on public.company_workspace_threat_sources,public.company_workspace_threat_feed_runs from public,anon,authenticated");
 });
 it("limits source governance and ingestion to authorized workspace roles",()=>{
  expect(sql).toContain("('owner','admin','security_lead')");
  expect(sql).toContain("('owner','admin','security_lead','analyst','auditor')");
  expect(sql).toContain("company_workspace_members");
 });
 it("bounds normalized batch size and validates array payloads",()=>{
  expect(sql).toContain("jsonb_typeof(p_records)<>'array'");
  expect(sql).toContain("v_received>500");
  expect(sql).toContain("between 1 and 500");
 });
 it("caps IOC confidence by configured source trust score",()=>{
  expect(sql).toContain("least(coalesce(nullif(v_record->>'confidence','')::integer,50),v_source.trust_score)");
 });
 it("records per-record failures and run outcomes",()=>{
  expect(sql).toContain("exception when others then");
  expect(sql).toContain("records_created_or_updated");
  expect(sql).toContain("records_rejected");
  expect(sql).toContain("threat_feed.batch_ingested");
 });
 it("reuses the existing IOC validation and deduplication RPC",()=>{
  expect(sql).toContain("create_company_workspace_threat_indicator");
  expect(sql).toContain("company_workspace_threat_indicators");
 });
 it("does not fetch arbitrary source URLs",()=>{
  expect(sql).not.toContain("http_get(");
  expect(sql).not.toContain("dblink");
  expect(page).toContain("No external connection has been made");
  expect(page).toContain("No URL is fetched");
 });
 it("routes the feed engine and links it from the IOC library",()=>{
  expect(app).toContain('path="company/threat-feeds"');
  expect(page).toContain("ingest_company_workspace_threat_feed_batch");
  expect(page).toContain("get_company_workspace_threat_feed_runs");
 });
});
