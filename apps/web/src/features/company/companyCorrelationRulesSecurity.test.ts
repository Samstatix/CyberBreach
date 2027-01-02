import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040005_company_event_correlation_engine.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 89 correlation engine contracts",()=>{
it("stores tenant-scoped rules and deduplicated correlation windows",()=>{expect(migration).toContain("company_workspace_correlation_rules");expect(migration).toContain("company_workspace_correlation_matches");expect(migration).toContain("unique(workspace_id,rule_id,asset_tag,window_start)");expect(migration).toContain("enable row level security");});
it("bounds event thresholds, time windows and source diversity",()=>{expect(migration).toContain("minimum_events between 2 and 100");expect(migration).toContain("window_minutes between 1 and 60");expect(migration).toContain("minimum_distinct_sources between 1 and 20");});
it("uses same-workspace and same-asset time-window correlation",()=>{expect(migration).toContain("workspace_id=new.workspace_id and asset_tag=new.asset_tag");expect(migration).toContain("date_bin(make_interval(mins=>v_rule.window_minutes)");});
it("requires matching event types and severities",()=>{expect(migration).toContain("new.event_type=any(event_types)");expect(migration).toContain("new.severity=any(severity_in)");});
it("creates auditable SOC alerts after a threshold is met",()=>{expect(migration).toContain("insert into public.company_workspace_alerts");expect(migration).toContain("correlation.rule_matched");expect(migration).toContain("correlation.alert_created");});
it("restricts rule management to governance roles and hides the trigger evaluator",()=>{expect(migration).toContain("('owner','admin','security_lead')");expect(migration).toContain("revoke all on function public.evaluate_company_workspace_correlation_rules() from public,anon,authenticated");});
});
