import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const sql=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230007_live_threat_feed_connectors.sql",import.meta.url)),"utf8").toLowerCase();
const edge=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/sync-threat-connector/index.ts",import.meta.url)),"utf8");
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatConnectorsPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");
describe("Phase 24 live threat connectors",()=>{
 it("creates workspace-scoped connector and run registries",()=>{
  expect(sql).toContain("company_workspace_threat_connectors");
  expect(sql).toContain("company_workspace_threat_connector_runs");
  expect(sql).toContain("foreign key(workspace_id,source_id)");
 });
 it("restricts provider configuration and ingestion to governance roles",()=>{
  expect(sql).toContain("owner','admin','security_lead");
  expect(sql).toContain("v_role is null");
  expect(edge).toContain('["owner","admin","security_lead"]');
 });
 it("keeps provider credentials in server environment only",()=>{
  expect(edge).toContain('Deno.env.get("OTX_API_KEY")');
  expect(edge).toContain('Deno.env.get("THREATFOX_AUTH_KEY")');
  expect(edge).toContain('Deno.env.get("URLHAUS_AUTH_KEY")');
  expect(page).not.toContain("OTX_API_KEY=");
  expect(page).not.toContain("THREATFOX_AUTH_KEY=");
  expect(page).not.toContain("URLHAUS_AUTH_KEY=");
 });
 it("protects internal ingestion RPC with service role grant only",()=>{
  expect(sql).toContain("auth.role() is distinct from 'service_role'");
  expect(sql).toContain("revoke all on function public.ingest_company_workspace_connector_batch");
  expect(sql).toContain("to service_role");
  expect(sql).toContain("p_actor_id");
 });
 it("restores initiating user identity before existing membership-checked ingestion",()=>{
  expect(sql).toContain("set_config('request.jwt.claim.sub',p_actor_id::text,true)");
  expect(sql).toContain("public.ingest_company_workspace_threat_feed_batch");
  expect(sql).toContain("connector owner no longer has permission");
 });
 it("records empty successful syncs and connector run counters",()=>{
  expect(sql).toContain("jsonb_array_length(p_records)=0");
  expect(sql).toContain("last_sync_status='completed'");
  expect(sql).toContain("records_created_or_updated");
 });
 it("validates the JWT and workspace membership before calling providers",()=>{
  expect(edge).toContain("userClient.auth.getUser(token)");
  expect(edge).toContain("company_workspace_members");
  expect(edge).toContain("company_workspace_threat_connectors");
  expect(edge).toContain("AbortSignal.timeout(20000)");
  expect(edge).toContain("out.length>=500");
  expect(edge).toContain("unexpected response");
  expect(edge).toContain("query_status");
 });
 it("uses supported providers and routes normalized indicators through secure ingestion",()=>{
  expect(edge).toContain("otx.alienvault.com/api/v1/pulses/subscribed");
  expect(edge).toContain("urlhaus-api.abuse.ch/v1/urls/recent/");
  expect(edge).toContain('method:"GET"');
  expect(edge).toContain("threatfox-api.abuse.ch/api/v1/");
  expect(edge).toContain("ingest_company_workspace_connector_batch");
 });
 it("does not implement automatic containment",()=>{
  expect(edge).not.toContain("block_ip");
  expect(edge).not.toContain("disable_account");
 });
 it("routes the connector UI and offers manual sync",()=>{
  expect(app).toContain('path="company/threat-connectors"');
  expect(page).toContain('functions.invoke("sync-threat-connector"');
  expect(page).toContain("SYNC NOW");
 });
});
