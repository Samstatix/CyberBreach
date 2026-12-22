import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const migration = readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230001_persistent_soc_intelligence_bridge.sql", import.meta.url)), "utf8").toLowerCase();

describe("Phase 18 persistent SOC intelligence bridge security", () => {
  it("stores intelligence bundles under a tenant-scoped incident foreign key", () => {
    expect(migration).toContain("create table if not exists public.company_workspace_incident_intelligence");
    expect(migration).toContain("foreign key (workspace_id, incident_id)");
    expect(migration).toContain("unique (workspace_id, source_case_id)");
    expect(migration).toContain("alter table public.company_workspace_incident_intelligence enable row level security");
  });
  it("blocks direct browser table access and exposes only authenticated RPCs", () => {
    expect(migration).toContain("revoke all on public.company_workspace_incident_intelligence from public, anon, authenticated");
    expect(migration).toContain("grant execute on function public.create_company_workspace_incident_from_intelligence");
    expect(migration).toContain("grant execute on function public.get_company_workspace_incident_intelligence");
    expect(migration).toContain("from public, anon");
  });
  it("requires authenticated membership and analyst-capable workspace roles for imports", () => {
    const start = migration.indexOf("create or replace function public.create_company_workspace_incident_from_intelligence");
    const section = migration.slice(start, start + 9000);
    expect(section).toContain("auth.uid()");
    expect(section).toContain("company_workspace_members");
    expect(section).toContain("('owner', 'admin', 'security_lead', 'analyst')");
  });
  it("validates practice-only payloads, schema version, bounded size and required graph fields", () => {
    expect(migration).toContain("pg_column_size(payload) <= 65536");
    expect(migration).toContain("p_payload->>'practiceonly' is distinct from 'true'");
    expect(migration).toContain("p_payload->>'schemaversion' is distinct from '1'");
    expect(migration).toContain("jsonb_typeof(p_payload->'graph') <> 'object'");
    expect(migration).toContain("jsonb_typeof(p_payload->'alertids') is distinct from 'array'");
    expect(migration).toContain("jsonb_typeof(p_payload->'evidencerequests') is distinct from 'array'");
    expect(migration).toContain("case when jsonb_typeof(p_payload->'alertids') = 'array' then jsonb_array_length(p_payload->'alertids') else 0 end");
    expect(migration).toContain("case when jsonb_typeof(p_payload->'evidencerequests') = 'array' then jsonb_array_length(p_payload->'evidencerequests') else 0 end");
  });
  it("makes repeated imports idempotent within a workspace", () => {
    expect(migration).toContain("where intel.workspace_id = p_workspace_id and intel.source_case_id = v_source_case_id");
    expect(migration).toContain("'created', false");
    expect(migration).toContain("unique (workspace_id, source_case_id)");
  });
  it("records import details in both incident timeline and workspace audit log", () => {
    expect(migration).toContain("'incident.intelligence_imported'");
    expect(migration).toContain("insert into public.company_workspace_incident_events");
    expect(migration).toContain("insert into public.company_workspace_audit_log");
    expect(migration).toContain("'phase17_soc_intelligence'");
  });
  it("allows authorized workspace readers to retrieve the full bundle", () => {
    const start = migration.indexOf("create or replace function public.get_company_workspace_incident_intelligence");
    const section = migration.slice(start);
    expect(section).toContain("('owner','admin','security_lead','analyst','auditor')");
    expect(section).toContain("where workspace_id = p_workspace_id and incident_id = p_incident_id");
  });
});
