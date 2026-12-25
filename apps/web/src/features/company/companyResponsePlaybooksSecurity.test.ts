import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040007_company_soar_playbook_framework.sql",import.meta.url)),"utf8").toLowerCase();
const lifecycle=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230014_soar_run_lifecycle_hardening.sql",import.meta.url)),"utf8").toLowerCase();
const lifecycleVerification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/037_soar_run_lifecycle_hardening.sql",import.meta.url)),"utf8");
const page=readFileSync(fileURLToPath(new URL("./CompanyResponsePlaybooksPage.tsx",import.meta.url)),"utf8");
describe("Phase 91 SOAR playbook security contracts",()=>{
it("stores tenant-scoped playbooks and execution requests with RLS",()=>{expect(migration).toContain("company_workspace_response_playbooks");expect(migration).toContain("company_workspace_playbook_runs");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("validates a bounded allow-list of internal response steps",()=>{expect(migration).toContain("is_valid_company_response_steps");expect(migration).toContain("coalesce(v_action,'') not in");expect(migration).toContain("coalesce(v_step->>'status','') not in");expect(migration).toContain("assign_alert");expect(migration).toContain("set_alert_status");expect(migration).toContain("add_triage_note");expect(migration).toContain("create_incident");});
it("requires governance role for playbook administration",()=>{expect(migration).toContain("('owner','admin','security_lead')");});
it("checks alert workspace, category and severity before creating a run",()=>{expect(migration).toContain("where workspace_id=p_workspace_id and id=p_alert_id");expect(migration).toContain("v_alert.category<>v_playbook.category");expect(migration).toContain("alert severity is below this playbook threshold");});
it("requires approval and queues requests rather than executing actions",()=>{expect(migration).toContain("response playbooks must require approval");expect(migration).toContain("'pending_approval'");expect(migration).toContain("playbook.requested");expect(migration).not.toContain("execute_company_workspace_playbook_step");});
it("prevents duplicate active or completed playbook runs",()=>{expect(migration).toContain("status in ('pending_approval','approved','running','completed')");});
it("expires pending and approved runs after a bounded 24-hour approval window",()=>{
 expect(lifecycle).toContain("expires_at timestamptz");
 expect(lifecycle).toContain("now()+interval '24 hours'");
 expect(lifecycle).toContain("status in ('pending_approval','approved') and expires_at<=now()");
 expect(lifecycle).toContain("guard_company_workspace_playbook_run_expiry");
});
it("serializes duplicate run requests for the same workspace, playbook and alert",()=>{
 expect(lifecycle).toContain("pg_advisory_xact_lock(hashtextextended");
 expect(lifecycle).toContain("perform public.expire_company_workspace_playbook_runs(p_workspace_id)");
 expect(lifecycle).toContain("status in ('pending_approval','approved','running','completed')");
});
it("supports reasoned cancellation of pending or approved runs with audit history",()=>{
 expect(lifecycle).toContain("cancel_company_workspace_playbook_run");
 expect(lifecycle).toContain("Only pending or approved, not-yet-executed runs can be cancelled");
 expect(lifecycle).toContain("'response_playbook.cancelled'");
 expect(lifecycle).toContain("'run.cancelled'");
});
it("shows expiry and cancellation actions in the SOAR run queue",()=>{
 expect(page).toContain("expire_company_workspace_playbook_runs");
 expect(page).toContain("cancel_company_workspace_playbook_run");
 expect(page).toContain("Approval expires:");
 expect(page).toContain("CANCEL RUN");
});
it("provides fail-fast verification for the SOAR lifecycle guard and RPC grants",()=>{
 expect(lifecycleVerification).toContain("company_workspace_playbook_run_expiry_guard");
 expect(lifecycleVerification).toContain("has_function_privilege");
 expect(lifecycleVerification).toContain("has_table_privilege");
});

});
