import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040010_company_attack_surface_management.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 94 attack surface management contracts",()=>{
it("stores tenant-scoped exposures with RLS and no direct browser access",()=>{expect(migration).toContain("company_workspace_attack_surface_exposures");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("validates exposure types, addresses, ports and risk scores",()=>{expect(migration).toContain("p_exposure_type not in");expect(migration).toContain("v_value::inet");expect(migration).toContain("p_port not between 1 and 65535");expect(migration).toContain("p_risk_score not between 0 and 100");});
it("enforces workspace asset and owner boundaries",()=>{expect(migration).toContain("where workspace_id=p_workspace_id and id=p_asset_id");expect(migration).toContain("exposure owner must be a current workspace member");});
it("creates a high-priority SOC alert for critical public exposure",()=>{expect(migration).toContain("p_risk_score>=90 and coalesce(p_public_facing,true)");expect(migration).toContain("critical external exposure");});
it("audits exposure reviews and limits roles",()=>{expect(migration).toContain("attack_surface.exposure_reviewed");expect(migration).toContain("('owner','admin','security_lead','analyst')");});
});
