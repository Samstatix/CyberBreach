import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612260001_phase_28_4_quarantined_connector_ingestion.sql",import.meta.url)),"utf8").toLowerCase();
const edge=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/sync-threat-connector/index.ts",import.meta.url)),"utf8");
const connectorPage=readFileSync(fileURLToPath(new URL("./CompanyThreatConnectorsPage.tsx",import.meta.url)),"utf8");
const feedPage=readFileSync(fileURLToPath(new URL("./CompanyThreatFeedPage.tsx",import.meta.url)),"utf8");

describe("Phase 28.4 quarantined live connector integration",()=>{
 it("revokes the legacy service-role connector path that promoted feed IOCs directly",()=>{
  expect(migration).toContain("create or replace function public.ingest_company_workspace_connector_batch");
  expect(migration).toContain("return public.stage_company_workspace_connector_batch");
  expect(migration).toContain("from public,anon,authenticated,service_role");
 });
 it("stages provider observations through the Phase 28.3 quarantine RPC",()=>{
  expect(migration).toContain("public.stage_company_workspace_threat_feed_batch(p_workspace_id,v_connector.source_id,p_records)");
  expect(migration).not.toContain("public.ingest_company_workspace_threat_feed_batch");
  expect(edge).toContain('rpc("stage_company_workspace_connector_batch"');
 });
 it("preserves provider expiry, rejects stale indicators and bounds approved lifetime",()=>{
  expect(migration).toContain("add column if not exists expires_at timestamptz");
  expect(migration).toContain("invalid expiry timestamp");
  expect(migration).toContain("indicator is already expired");
  expect(migration).toContain("interval '90 days'");
  expect(migration).not.toContain("expires_at=case when public.company_workspace_threat_indicators.expires_at");
  expect(migration).toContain("'expires_at',o.expires_at");
  expect(feedPage).toContain("Provider expiry:");
 });
 it("creates source corroboration only after governance approval",()=>{
  expect(migration).toContain("insert into public.company_workspace_threat_indicator_sources");
  expect(migration).toContain("threat_feed.indicator_approved");
  expect(migration).toContain("status='approved'");
 });
 it("keeps the connector staging wrapper service-role only",()=>{
  expect(migration).toContain("auth.role() is distinct from 'service_role'");
  expect(migration).toContain("grant execute on function public.stage_company_workspace_connector_batch");
  expect(migration).toContain("to service_role");
 });
 it("rejects untrusted origins, malformed authorization and oversized request bodies",()=>{
  expect(edge).toContain("origin!==allowedOrigin");
  expect(edge).toContain("auth.match(/^Bearer");
  expect(edge).toContain("Request body exceeds 4 KB");
  expect(edge).toContain("bodyReader=req.body?.getReader()");
  expect(edge).toContain("Content-Type must be application/json");
  expect(edge).not.toContain('Access-Control-Allow-Origin": Deno.env.get("CONNECTOR_ALLOWED_ORIGIN") ?? "*"');
 });
 it("bounds external provider responses and prevents redirect-based host changes",()=>{
  expect(edge).toContain('redirect:"error"');
  expect(edge).toContain("5*1024*1024");
  expect(edge).toContain("reader.cancel()");
  expect(edge).toContain("Provider returned malformed JSON.");
  expect(edge).toContain("AbortSignal.timeout(20000)");
 });
 it("displays connector collection as staged for analyst review, not active IOC creation",()=>{
  expect(connectorPage).toContain("staged for analyst review");
  expect(connectorPage).toContain("staged for review");
  expect(connectorPage).toContain("analyst quarantine before activation");
 });
});
