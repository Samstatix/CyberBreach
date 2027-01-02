import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040001_company_secure_event_ingestion.sql",import.meta.url)),"utf8").toLowerCase();
const edge=readFileSync(fileURLToPath(new URL("../../../../../supabase/functions/secure-event-ingest/index.ts",import.meta.url)),"utf8");
describe("Phase 85 secure event ingestion contracts",()=>{
 it("stores tenant-scoped event sources and events with RLS and no direct browser access",()=>{for(const table of ["company_workspace_event_sources","company_workspace_security_events"]){expect(migration).toContain("create table if not exists public."+table);expect(migration).toContain("alter table public."+table+" enable row level security");}expect(migration).toContain("from public,anon,authenticated");});
 it("stores only a SHA-256 digest of each generated API key",()=>{expect(migration).toContain("extensions.digest(v_key,'sha256')");expect(migration).toContain("key_digest bytea");expect(migration).toContain("'api_key',v_key");expect(migration).not.toContain("api_key text not null");});
 it("restricts event-source administration to workspace governance roles",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("revoke_company_workspace_event_source");});
 it("restricts the ingestion RPC to the Supabase service role",()=>{expect(migration).toContain("coalesce(auth.role(),'')<>'service_role'");expect(migration).toContain("to service_role");expect(migration).toContain("from public,anon,authenticated");});
 it("enforces idempotency, rate limits, payload size and event timestamp bounds",()=>{expect(migration).toContain("unique(workspace_id,source_id,external_id)");expect(migration).toContain(">=120");expect(migration).toContain("pg_column_size(p_payload)>12000");expect(migration).toContain("interval '90 days'");});
 it("verifies HMAC signatures and rejects stale webhook timestamps before ingestion",()=>{expect(edge).toContain("crypto.subtle.importKey");expect(edge).toContain("crypto.subtle.sign");expect(edge).toContain("MAX_CLOCK_SKEW_SECONDS");expect(edge).toContain("Webhook signature verification failed");});
 it("bounds the request body and validates a strict event schema",()=>{expect(edge).toContain("MAX_BODY_BYTES = 32 * 1024");expect(edge).toContain("parseEvent");expect(edge).toContain("application/json");});
 it("never enables anonymous event ingestion or exposes service role credentials to the browser",()=>{expect(edge).toContain("SUPABASE_SERVICE_ROLE_KEY");expect(edge).not.toContain("Access-Control-Allow-Origin");expect(migration).toContain("revoke all on function public.ingest_company_workspace_security_event");});
});
