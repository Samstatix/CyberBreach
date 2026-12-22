import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const migration = readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230003_soc_sla_command_center.sql", import.meta.url)), "utf8").toLowerCase();

describe("Phase 20 SOC SLA command-centre security", () => {
  it("stores workspace-scoped severity policies with bounded targets", () => {
    expect(migration).toContain("company_workspace_sla_policies");
    expect(migration).toContain("primary key (workspace_id, severity)");
    expect(migration).toContain("response_minutes between 1 and 10080");
    expect(migration).toContain("resolution_minutes >= response_minutes");
  });
  it("enables RLS and revokes direct browser table access", () => {
    expect(migration).toContain("enable row level security");
    expect(migration).toContain("revoke all on public.company_workspace_sla_policies from public, anon, authenticated");
  });
  it("combines incident and alert queues without losing their source type", () => {
    expect(migration).toContain("from public.company_workspace_incidents");
    expect(migration).toContain("from public.company_workspace_alerts");
    expect(migration).toContain("'incident'::text as item_type");
    expect(migration).toContain("'alert'::text");
  });
  it("calculates response and resolution breaches from severity policy targets", () => {
    expect(migration).toContain("response_due_at");
    expect(migration).toContain("resolution_due_at");
    expect(migration).toContain("response_breached");
    expect(migration).toContain("resolution_breached");
    expect(migration).toContain("due_within_hour");
  });
  it("requires authenticated workspace membership for dashboard reads", () => {
    const start = migration.indexOf("create or replace function public.get_company_workspace_sla_overview");
    const end = migration.indexOf("create or replace function public.set_company_workspace_sla_policy");
    const fn = migration.slice(start, end);
    expect(fn).toContain("auth.uid()");
    expect(fn).toContain("company_workspace_members");
    expect(fn).toContain("('owner','admin','security_lead','analyst','auditor')");
  });
  it("limits policy changes to workspace governance roles and audits every update", () => {
    const start = migration.indexOf("create or replace function public.set_company_workspace_sla_policy");
    const fn = migration.slice(start);
    expect(fn).toContain("('owner','admin','security_lead')");
    expect(fn).toContain("insert into public.company_workspace_audit_log");
    expect(fn).toContain("sla.policy_updated");
  });
  it("grants only authenticated execution of the two RPCs", () => {
    expect(migration).toContain("grant execute on function public.get_company_workspace_sla_overview(uuid) to authenticated");
    expect(migration).toContain("grant execute on function public.set_company_workspace_sla_policy(uuid,text,integer,integer) to authenticated");
  });
});
