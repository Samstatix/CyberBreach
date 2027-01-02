import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040013_company_compliance_control_mapping.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 97 compliance control mapping contracts",()=>{
it("stores tenant-scoped controls and assessment history with RLS",()=>{expect(migration).toContain("company_workspace_compliance_controls");expect(migration).toContain("company_workspace_compliance_assessments");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("supports only the five approved frameworks",()=>{for(const f of ["iso27001","nist-csf","cis-controls","soc2","pci-dss"])expect(migration).toContain("'"+f+"'");});
it("validates status, evidence and workspace ownership",()=>{expect(migration).toContain("partially-implemented");expect(migration).toContain("control owner must be a current workspace member");});
it("records every assessment transition and audit event",()=>{expect(migration).toContain("previous_status");expect(migration).toContain("compliance.control_assessed");});
it("limits write access to governance roles",()=>{expect(migration).toContain("('owner','admin','security_lead')");});
});
