import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const migration = readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230002_soc_case_collaboration.sql", import.meta.url)), "utf8").toLowerCase();

describe("Phase 19 SOC collaboration security", () => {
  it("creates tenant-bound comments and handover records with RLS", () => {
    expect(migration).toContain("create table if not exists public.company_workspace_incident_comments");
    expect(migration).toContain("create table if not exists public.company_workspace_incident_handovers");
    expect(migration).toContain("alter table public.company_workspace_incident_comments enable row level security");
    expect(migration).toContain("alter table public.company_workspace_incident_handovers enable row level security");
    expect(migration).toContain("foreign key (workspace_id, incident_id)");
  });
  it("revokes direct table access and grants only authenticated RPC execution", () => {
    expect(migration).toContain("from public, anon, authenticated");
    expect(migration).toContain("grant execute on function public.get_company_workspace_incident_collaboration");
    expect(migration).toContain("grant execute on function public.add_company_workspace_incident_comment");
    expect(migration).toContain("grant execute on function public.handover_company_workspace_incident");
  });
  it("requires workspace membership and role checks for collaboration reads and writes", () => {
    for (const fn of ["get_company_workspace_incident_collaboration", "add_company_workspace_incident_comment", "handover_company_workspace_incident"]) {
      const start = migration.indexOf("create or replace function public." + fn);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(migration.slice(start, start + 7000)).toContain("auth.uid()");
      expect(migration.slice(start, start + 7000)).toContain("company_workspace_members");
    }
  });
  it("restricts comments and handover recipients to authorized analyst roles", () => {
    expect(migration).toContain("('owner','admin','security_lead','analyst')");
    expect(migration).toContain("recipient must be an active workspace owner, admin, security lead or analyst");
  });
  it("enforces incident-local threaded replies and bounded comment text", () => {
    expect(migration).toContain("parent_comment_id");
    expect(migration).toContain("length(v_body) < 1 or length(v_body) > 3000");
    expect(migration).toContain("parent comment must belong to this incident and workspace");
  });
  it("updates the assigned analyst and writes a complete handover history", () => {
    expect(migration).toContain("set owner_id = p_to_owner_id, updated_at = now()");
    expect(migration).toContain("incident.handed_over");
    expect(migration).toContain("from_owner_id");
    expect(migration).toContain("to_owner_id");
    expect(migration).toContain("insert into public.company_workspace_audit_log");
  });
  it("writes comments to the case timeline and workspace audit log", () => {
    expect(migration).toContain("incident.comment_added");
    expect(migration).toContain("insert into public.company_workspace_incident_events");
    expect(migration).toContain("insert into public.company_workspace_audit_log");
  });
});
