import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040006_company_threat_intelligence.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 90 threat intelligence security contracts",()=>{
it("stores tenant-scoped indicators and event matches with RLS",()=>{expect(migration).toContain("company_workspace_threat_indicators");expect(migration).toContain("company_workspace_threat_matches");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("validates IOC types and hash formats",()=>{expect(migration).toContain("p_indicator_type='md5'");expect(migration).toContain("p_indicator_type='sha1'");expect(migration).toContain("p_indicator_type='sha256'");expect(migration).toContain("p_indicator_type='ip'");});
it("extracts only explicitly named IOC fields from event payloads",()=>{expect(migration).toContain("company_extract_event_iocs");expect(migration).toContain("'source_ip'");expect(migration).toContain("'sha256'");expect(migration).toContain("'email_address'");});
it("requires confidence and expiration checks before enrichment",()=>{expect(migration).toContain("confidence>=50");expect(migration).toContain("expires_at>now()");});
it("generates alerts only for high-risk and high-confidence matches",()=>{expect(migration).toContain("risk_score>=85 and v_indicator.confidence>=80");expect(migration).toContain("threat_intel.match");expect(migration).toContain("threat_intel.alert_created");});
it("limits indicator management to governance roles and keeps trigger evaluator private",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("revoke all on function public.enrich_company_workspace_event_with_threat_intel() from public,anon,authenticated");});
});
