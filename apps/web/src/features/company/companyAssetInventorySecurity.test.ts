import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612030001_company_asset_inventory.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 82 tenant-scoped asset inventory security",()=>{
 it("creates RLS-protected tenant tables and revokes direct browser access",()=>{
  for(const table of ["company_workspace_assets","company_workspace_asset_events","company_workspace_asset_links"]){
   expect(migration).toContain("create table if not exists public."+table);
   expect(migration).toContain("alter table public."+table+" enable row level security");
  }
  expect(migration).toContain("from public,anon,authenticated");
 });
 it("restricts asset values to explicit supported classifications",()=>{
  expect(migration).toContain("criticality in ('critical','high','medium','low')");
  expect(migration).toContain("data_classification in ('restricted','confidential','internal','public')");
  expect(migration).toContain("status in ('active','maintenance','retired','under-review')");
 });
 it("uses authenticated role-checked RPCs and same-workspace record links",()=>{
  for(const fn of ["get_company_workspace_assets","create_company_workspace_asset","update_company_workspace_asset","link_company_workspace_asset_record"]){
   expect(migration).toContain("function public."+fn);
   expect(migration).toContain("grant execute on function public."+fn);
  }
  expect(migration).toContain("foreign key(workspace_id,risk_id)");
  expect(migration).toContain("foreign key(workspace_id,evidence_id)");
  expect(migration).toContain("foreign key(workspace_id,incident_id)");
  expect(migration).toContain("not in ('owner','admin','security_lead','analyst')");
 });
 it("keeps the feature metadata-only and prevents duplicate link audit events",()=>{
  expect(migration).toContain("get diagnostics v_inserted = row_count");
  expect(migration).toContain("if v_inserted=0 then return true");
  expect(migration).not.toContain("http://");
  expect(migration).not.toContain("https://");
 });
});
