import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040002_company_siem_integration_framework.sql",import.meta.url)),"utf8").toLowerCase();
const edge=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/siem-adapter/index.ts",import.meta.url)),"utf8");
const normalizers=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/siem-adapter/normalizers.ts",import.meta.url)),"utf8");
describe("Phase 86 SIEM integration security contracts",()=>{
 it("stores tenant-scoped integration profiles with RLS and no direct browser access",()=>{expect(migration).toContain("company_workspace_siem_integrations");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");expect(migration).toContain("foreign key(workspace_id,source_id)");});
 it("limits profile management to workspace governance roles",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("disable_company_workspace_siem_integration");});
 it("restricts adapter lookup to service role and requires a matching active source",()=>{expect(migration).toContain("coalesce(auth.role(),'')<>'service_role'");expect(migration).toContain("s.key_digest=extensions.digest(p_api_key,'sha256')");expect(migration).toContain("s.enabled and s.revoked_at is null");expect(migration).toContain("i.enabled");});
 it("supports only the four approved SIEM providers",()=>{for(const provider of ["splunk","sentinel","elastic","wazuh"])expect(migration).toContain("'"+provider+"'");});
 it("verifies HMAC and rejects stale timestamps before adapter lookup",()=>{expect(edge).toContain("crypto.subtle.importKey");expect(edge).toContain("MAX_CLOCK_SKEW_SECONDS");expect(edge).toContain("Webhook signature verification failed");});
 it("bounds raw payloads and event batches",()=>{expect(edge).toContain("MAX_BODY_BYTES=64*1024");expect(edge).toContain("events.length>100");});
 it("normalizes vendor-specific event formats without vendor credentials",()=>{for(const provider of ["normalizeSplunk","normalizeSentinel","normalizeElastic","normalizeWazuh"])expect(normalizers).toContain("function "+provider);expect(edge).toContain("ingest_company_workspace_security_event");});
});
