import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040011_company_soc_analytics.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 95 SOC analytics contracts",()=>{
it("exposes analytics through an authenticated workspace-scoped RPC",()=>{expect(migration).toContain("get_company_workspace_soc_analytics");expect(migration).toContain("auth.uid()");expect(migration).toContain("workspace_id=p_workspace_id");expect(migration).toContain("to authenticated");});
it("restricts analytics to authorized workspace roles",()=>{expect(migration).toContain("('owner','admin','security_lead','analyst','auditor')");});
it("aggregates open and critical alerts and event recency",()=>{expect(migration).toContain("open_alerts");expect(migration).toContain("critical_alerts");expect(migration).toContain("events_24h");expect(migration).toContain("alerts_7d");});
it("limits trends and asset summaries to bounded windows",()=>{expect(migration).toContain("interval '14 days'");expect(migration).toContain("interval '30 days'");expect(migration).toContain("limit 10");});
it("does not grant public or anonymous access",()=>{expect(migration).toContain("revoke all on function public.get_company_workspace_soc_analytics(uuid) from public,anon");});
});
