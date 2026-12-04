import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040003_company_edr_integration_framework.sql",import.meta.url)),"utf8").toLowerCase();
const edge=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/edr-adapter/index.ts",import.meta.url)),"utf8");
const normalizers=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/edr-adapter/normalizers.ts",import.meta.url)),"utf8");
describe("Phase 87 EDR integration security",()=>{
it("uses tenant-scoped RLS profiles with no direct browser grants",()=>{expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");expect(migration).toContain("foreign key(workspace_id,source_id)");});
it("limits EDR profile management to governance roles",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("disable_company_workspace_edr_integration");});
it("restricts adapter lookup to service role and active EDR source credentials",()=>{expect(migration).toContain("coalesce(auth.role(),'')<>'service_role'");expect(migration).toContain("s.source_type='edr'");expect(migration).toContain("s.key_digest=extensions.digest(p_api_key,'sha256')");});
it("supports only the four configured endpoint providers",()=>{for(const p of ["crowdstrike","defender","sentinelone","wazuh"])expect(migration).toContain("'"+p+"'");});
it("verifies signed, fresh webhook requests before ingest",()=>{expect(edge).toContain("crypto.subtle.importKey");expect(edge).toContain("MAX_SKEW=300");expect(edge).toContain("Webhook signature verification failed");});
it("bounds payload size and batch count",()=>{expect(edge).toContain("MAX_BODY=64*1024");expect(edge).toContain("events.length>100");});
it("normalizes endpoint provider payloads into the canonical ingestion RPC",()=>{for(const n of ["normalizeDefender","normalizeCrowdStrike","normalizeSentinelOne","normalizeWazuhEdr"])expect(normalizers).toContain(n);expect(edge).toContain("ingest_company_workspace_security_event");});
});
