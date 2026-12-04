import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040008_company_soar_approval_execution.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 92 SOAR approval and execution contracts",()=>{
it("stores an append-only execution event trail with RLS",()=>{expect(migration).toContain("company_workspace_playbook_run_events");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("requires independent governance approval",()=>{expect(migration).toContain("v_run.requested_by=v_user");expect(migration).toContain("four-eyes control");expect(migration).toContain("v_run.status<>'pending_approval'");});
it("requires the independent approver to execute the approved run",()=>{expect(migration).toContain("v_run.reviewed_by is distinct from v_user");expect(migration).toContain("v_run.status<>'approved'");});
it("revalidates the immutable playbook snapshot before execution",()=>{expect(migration).toContain("is_valid_company_response_steps(v_run.playbook_snapshot->'steps')");});
it("only executes the four allow-listed internal actions",()=>{for(const action of ["assign_alert","set_alert_status","add_triage_note","create_incident"])expect(migration).toContain("v_action='"+action+"'");expect(migration).toContain("no external");});
it("records completed steps and audit events",()=>{expect(migration).toContain("step.completed");expect(migration).toContain("run.completed");expect(migration).toContain("response_playbook.completed");});
});
