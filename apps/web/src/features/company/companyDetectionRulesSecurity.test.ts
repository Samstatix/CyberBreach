import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040004_company_detection_rules_engine.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 88 detection engine security contracts",()=>{
it("stores tenant-scoped rules and matches with RLS and no direct table grants",()=>{expect(migration).toContain("company_workspace_detection_rules");expect(migration).toContain("company_workspace_detection_matches");expect(migration).toContain("enable row level security");expect(migration).toContain("from public,anon,authenticated");});
it("validates a bounded allow-listed condition DSL",()=>{expect(migration).toContain("is_valid_company_detection_conditions");expect(migration).toContain("'severity_in','event_type_in','asset_tag_contains','title_contains','description_contains'");expect(migration).toContain("jsonb_array_length(v_value)>20");});
it("limits rule creation and mutation to governance roles",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("detection rule limit reached");});
it("evaluates rules only for newly inserted events",()=>{expect(migration).toContain("after insert on public.company_workspace_security_events");expect(migration).toContain("where workspace_id=new.workspace_id and enabled");});
it("automatically creates auditable SOC alerts and idempotent match records",()=>{expect(migration).toContain("insert into public.company_workspace_alerts");expect(migration).toContain("detection.rule_matched");expect(migration).toContain("on conflict(workspace_id,rule_id,event_id) do nothing");});
it("does not expose trigger evaluation as an authenticated RPC",()=>{expect(migration).toContain("revoke all on function public.evaluate_company_workspace_detection_rules() from public,anon,authenticated");});
});
