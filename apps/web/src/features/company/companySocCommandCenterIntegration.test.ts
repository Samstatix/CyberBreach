import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const page = readFileSync(fileURLToPath(new URL("./CompanyOperationsCommandCenterPage.tsx", import.meta.url)), "utf8");
const migration = readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230003_soc_sla_command_center.sql", import.meta.url)), "utf8").toLowerCase();

describe("Phase 20 SOC command centre integration", () => {
  it("loads operational overview and SLA queue for the selected workspace", () => {
    expect(page).toContain("get_company_workspace_operations_overview");
    expect(page).toContain("get_company_workspace_sla_overview");
    expect(page).toContain("Promise.all");
  });
  it("shows response breaches, resolution breaches, upcoming deadlines and unacknowledged items", () => {
    for (const label of ["RESPONSE BREACHES", "RESOLUTION BREACHES", "DUE WITHIN 1 HOUR", "UNACKNOWLEDGED"]) {
      expect(page).toContain(label);
    }
    expect(page).toContain("response_breached");
    expect(page).toContain("resolution_breached");
  });
  it("allows only workspace governance roles to change severity targets", () => {
    expect(page).toContain('["owner","admin","security_lead"].includes(workspace?.role||"")');
    expect(page).toContain("set_company_workspace_sla_policy");
    expect(page).toContain("SAVING");
  });
  it("provides links to the existing alert and incident workflows", () => {
    expect(page).toContain('"/company/alerts"');
    expect(page).toContain('"/company/incidents"');
  });
  it("uses bounded, workspace-scoped SLA policies and records governance changes", () => {
    expect(migration).toContain("primary key (workspace_id, severity)");
    expect(migration).toContain("enable row level security");
    expect(migration).toContain("sla.policy_updated");
    expect(migration).toContain("company_workspace_members");
  });
});
