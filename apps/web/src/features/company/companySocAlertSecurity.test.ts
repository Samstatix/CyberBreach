import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612030003_company_soc_alert_management.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 84 tenant-scoped SOC alert management",()=>{
 it("creates RLS-protected alert and event tables and revokes direct access",()=>{for(const t of ["company_workspace_alerts","company_workspace_alert_events"]){expect(migration).toContain("create table if not exists public."+t);expect(migration).toContain("alter table public."+t+" enable row level security");}expect(migration).toContain("from public,anon,authenticated");});
 it("enforces same-workspace asset and incident references",()=>{expect(migration).toContain("foreign key(workspace_id,asset_id)");expect(migration).toContain("foreign key(workspace_id,incident_id)");});
 it("uses authenticated role-checked RPCs",()=>{for(const f of ["get_company_workspace_alerts","create_company_workspace_alert","update_company_workspace_alert","convert_company_workspace_alert_to_incident"]){expect(migration).toContain("function public."+f);expect(migration).toContain("grant execute on function public."+f);}expect(migration).toContain("not in ('owner','admin','security_lead','analyst')");});
 it("requires triage notes and records immutable event history",()=>{expect(migration).toContain("a triage note of 3–2000 characters is required");expect(migration).toContain("alert.updated");expect(migration).toContain("alert.escalated");});
 it("can escalate an alert into the existing incident workflow",()=>{expect(migration).toContain("create_company_workspace_incident(p_workspace_id");expect(migration).toContain("status='investigating'");});
 it("does not add network collection or scanning behavior",()=>{expect(migration).not.toContain("http://");expect(migration).not.toContain("https://");expect(migration).toContain("source in ('manual','siem','edr','cloud','email','network','other')");});
});
