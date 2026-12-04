import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040012_company_threat_hunting_workbench.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 96 threat hunting contracts",()=>{
it("uses an authenticated tenant-scoped search RPC",()=>{expect(migration).toContain("search_company_workspace_security_events");expect(migration).toContain("auth.uid()");expect(migration).toContain("workspace_id=p_workspace_id");expect(migration).toContain("to authenticated");});
it("restricts search to authorized workspace roles",()=>{expect(migration).toContain("('owner','admin','security_lead','analyst','auditor')");});
it("bounds pagination and search ranges",()=>{expect(migration).toContain("p_limit not between 1 and 100");expect(migration).toContain("p_offset not between 0 and 10000");expect(migration).toContain("interval '90 days'");});
it("uses fixed allow-listed filters and parameterized text matching",()=>{expect(migration).toContain("p_severity not in");expect(migration).toContain("position(lower(v_query)");expect(migration).toContain("p_event_type");});
it("denies anonymous execution",()=>{expect(migration).toContain("revoke all on function public.search_company_workspace_security_events");});
});
