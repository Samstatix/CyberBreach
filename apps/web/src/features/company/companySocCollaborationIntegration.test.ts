import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const migration = readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230002_soc_case_collaboration.sql", import.meta.url)), "utf8").toLowerCase();
const page = readFileSync(fileURLToPath(new URL("./CompanyIncidentManagementPage.tsx", import.meta.url)), "utf8");

describe("Phase 19 SOC collaboration integration", () => {
  it("loads workspace members and incident-specific collaboration history", () => {
    expect(page).toContain('get_company_workspace_members');
    expect(page).toContain('get_company_workspace_incident_collaboration');
    expect(page).toContain('setComments(result.comments||[])');
    expect(page).toContain('setHandovers(result.handovers||[])');
  });
  it("derives a workspace analyst workload view from assigned active cases", () => {
    expect(page).toContain("const workload=useMemo(");
    expect(page).toContain('i.owner_id===member.user_id&&i.status!=="closed"');
    expect(page).toContain('assigned.filter(i=>i.severity==="p1").length');
    expect(page).toContain("Analyst workload");
  });
  it("posts threaded comments through the tenant-scoped RPC", () => {
    expect(page).toContain('add_company_workspace_incident_comment');
    expect(page).toContain('p_parent_comment_id:replyTo');
    expect(page).toContain('POST COMMENT');
  });
  it("hands cases to eligible workspace members and refreshes the incident", () => {
    expect(page).toContain('handover_company_workspace_incident');
    expect(page).toContain('members.filter(m=>["owner","admin","security_lead","analyst"].includes(m.role)');
    expect(page).toContain('await loadIncidents();await loadCollaboration();');
    expect(page).toContain('HAND OVER CASE');
  });
  it("records comments and handovers as append-only collaboration history", () => {
    expect(migration).toContain("create table if not exists public.company_workspace_incident_comments");
    expect(migration).toContain("create table if not exists public.company_workspace_incident_handovers");
    expect(migration).toContain("incident.comment_added");
    expect(migration).toContain("incident.handed_over");
    expect(migration).toContain("insert into public.company_workspace_audit_log");
  });
});
