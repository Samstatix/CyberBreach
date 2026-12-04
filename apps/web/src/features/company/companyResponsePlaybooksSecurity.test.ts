import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040007_company_soar_playbook_framework.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 91 SOAR playbook security contracts",()=>{
it("stores tenant-scoped playbooks and execution requests with RLS",()=>{expect(migration).toContain("company_workspace_response_playbooks");expect(migration).toContain("company_workspace_playbook_runs");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("validates a bounded allow-list of internal response steps",()=>{expect(migration).toContain("is_valid_company_response_steps");expect(migration).toContain("assign_alert");expect(migration).toContain("set_alert_status");expect(migration).toContain("add_triage_note");expect(migration).toContain("create_incident");});
it("requires governance role for playbook administration",()=>{expect(migration).toContain("('owner','admin','security_lead')");});
it("checks alert workspace, category and severity before creating a run",()=>{expect(migration).toContain("where workspace_id=p_workspace_id and id=p_alert_id");expect(migration).toContain("v_alert.category<>v_playbook.category");expect(migration).toContain("alert severity is below this playbook threshold");});
it("queues requests for approval rather than executing actions",()=>{expect(migration).toContain("'pending_approval'");expect(migration).toContain("playbook.requested");expect(migration).not.toContain("execute_company_workspace_playbook_step");});
it("prevents duplicate active or completed playbook runs",()=>{expect(migration).toContain("status in ('pending_approval','approved','running','completed')");});
});
