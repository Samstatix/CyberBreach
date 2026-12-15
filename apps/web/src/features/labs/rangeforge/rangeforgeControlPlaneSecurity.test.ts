import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const migration = readFileSync(
  fileURLToPath(new URL("../../../../../../supabase/migrations/202612130001_rangeforge_control_plane.sql", import.meta.url)),
  "utf8",
).toLowerCase();
const verification = readFileSync(
  fileURLToPath(new URL("../../../../../../supabase/verification/039_rangeforge_control_plane.sql", import.meta.url)),
  "utf8",
).toLowerCase();
const runtime = readFileSync(
  fileURLToPath(new URL("../../../../../../supabase/tests/rangeforge_control_plane_runtime.sql", import.meta.url)),
  "utf8",
).toLowerCase();
const page = readFileSync(
  fileURLToPath(new URL("../RangeForgePage.tsx", import.meta.url)),
  "utf8",
).toLowerCase();

describe("RangeForge persistent control-plane security contract", () => {
  it("keeps all control-plane tables behind RLS and denies direct role access", () => {
    for (const table of [
      "rangeforge_settings",
      "rangeforge_templates",
      "rangeforge_sessions",
      "rangeforge_worker_bindings",
      "rangeforge_jobs",
      "rangeforge_session_events",
    ]) {
      expect(migration).toContain("alter table public." + table + " enable row level security");
      expect(migration).toContain("revoke all on public." + table + " from public, anon, authenticated, service_role");
    }
  });

  it("defaults the runtime and every template to disabled", () => {
    expect(migration).toContain("enabled boolean not null default false");
    expect(migration).toContain("max_global_sessions integer not null default 0");
    expect(migration).toContain("values (true, false, 0, 1, 60, 10, 30, 5)");
    expect(migration).toContain("'linux-foundations-microvm'");
    expect(migration).toContain("30," + String.fromCharCode(10) + "  false");
  });

  it("uses owner-scoped idempotent session requests and bounded learner RPCs", () => {
    expect(migration).toContain("create table if not exists public.rangeforge_workers");
    expect(migration).toContain("create or replace function public.rangeforge_worker_heartbeat(");
    expect(migration).toContain("last_heartbeat_at > now() - interval '90 seconds'");
    expect(migration).toContain("create or replace function public.rangeforge_get_status()");
    expect(migration).toContain("grant execute on function public.rangeforge_get_status() to authenticated");
    expect(migration).toContain("unique (owner_id, request_key)");
    expect(migration).toContain("idempotency key was reused for a different request");
    expect(migration).toContain("where s.id = p_session_id and s.owner_id = p_owner_id");
    expect(migration).toContain("grant execute on function public.rangeforge_create_session(text, integer, text) to authenticated");
    expect(migration).toContain("grant execute on function public.rangeforge_terminate_session(uuid) to authenticated");
  });

  it("keeps worker RPCs service-role-only and hashes short-lived lease tokens", () => {
    for (const fn of [
      "rangeforge_claim_jobs(integer, integer)",
      "rangeforge_renew_job_lease(uuid, text, integer)",
      "rangeforge_complete_job(uuid, text, boolean, text, text, boolean, text)",
      "rangeforge_expire_sessions(integer)",
    ]) {
      expect(migration).toContain("revoke all on function public." + fn);
    }
    expect(migration).toContain("grant execute on function public.rangeforge_claim_jobs(integer, integer) to service_role");
    expect(migration).toContain("grant execute on function public.rangeforge_renew_job_lease(uuid, text, integer) to service_role");
    expect(migration).toContain("grant execute on function public.rangeforge_complete_job(uuid, text, boolean, text, text, boolean, text)" + String.fromCharCode(10) + "  to service_role");
    expect(migration).toContain("extensions.digest(v_token, 'sha256')");
    expect(migration).toContain("extensions.digest(p_lease_token, 'sha256')");
    expect(migration).toContain("lease_expires_at <= now()");
  });

  it("locks session rows before job rows in claim and completion paths", () => {
    const claim = migration.slice(
      migration.indexOf("create or replace function public.rangeforge_claim_jobs("),
      migration.indexOf("create or replace function public.rangeforge_renew_job_lease("),
    );
    const complete = migration.slice(
      migration.indexOf("create or replace function public.rangeforge_complete_job("),
      migration.indexOf("create or replace function public.rangeforge_expire_sessions("),
    );
    expect(claim.indexOf("for update of s skip locked")).toBeGreaterThanOrEqual(0);
    expect(claim.indexOf("for update of s skip locked")).toBeLessThan(claim.indexOf("for update of j skip locked"));
    expect(complete.indexOf("from public.rangeforge_sessions")).toBeLessThan(complete.lastIndexOf("for update"));
    expect(complete).toContain(
      "from public.rangeforge_jobs" + String.fromCharCode(10) + "  where id = p_job_id" + String.fromCharCode(10) + "  for update",
    );
  });

  it("requires cleanup reconciliation before retrying a failed provision", () => {
    expect(migration).toContain("never retry provisioning while a prior attempt may have left a resource");
    expect(migration).toContain("cleanup_reconciliation_enqueued");
    expect(migration).toContain("provider idempotency key");
    expect(migration).toContain("elsif v_job.job_type = 'terminate' and p_cleanup_verified");
    expect(migration).toContain("cleanup_verified_at = now()");
  });

  it("cancels queued work when the platform or selected template is disabled", () => {
    expect(migration).toContain("not v_settings.enabled");
    expect(migration).toContain(
      "not exists (" + String.fromCharCode(10) + "          select 1 from public.rangeforge_templates as t",
    );
    expect(migration).toContain("rangeforge_disabled_before_worker_claim");
  });

  it("keeps the learner console on authenticated RPCs and hides launch controls while disabled", () => {
    expect(page).toContain('supabase.rpc("rangeforge_get_status")');
    expect(page).toContain('supabase.rpc("rangeforge_list_sessions"');
    expect(page).toContain('supabase.rpc("rangeforge_create_session"');
    expect(page).toContain('supabase.rpc("rangeforge_terminate_session"');
    expect(page).toContain("!status?.enabled");
    expect(page).toContain("status.worker_ready");
    expect(page).toContain("90 seconds");
    expect(page).toContain("no virtual machines or containers will be started");
    expect(page).not.toContain("service_role");
    expect(page).not.toContain("provider_session_ref");
  });

  it("ships structural and PostgreSQL runtime tests for the critical lifecycle", () => {
    expect(verification).toContain("has_table_privilege");
    expect(verification).toContain("has_function_privilege");
    expect(verification).toContain("worker claim must lock session rows before job rows");
    expect(runtime).toContain("default rangeforge status unexpectedly exposes an enabled launch target");
    expect(runtime).toContain("fresh worker heartbeat was not reflected in learner status");
    expect(runtime).toContain("stale worker unexpectedly claimed a job");
    expect(runtime).toContain("cross-account session lookup unexpectedly succeeded");
    expect(runtime).toContain("expired worker token unexpectedly completed a job");
    expect(runtime).toContain("unverified cleanup incorrectly released capacity");
    expect(runtime).toContain("global disable incorrectly blocked cleanup");
    expect(runtime).toContain("rangeforge runtime control-plane tests passed");
  });
});
