import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612010014_company_workspaces.sql",import.meta.url)),"utf8").toLowerCase();
const verification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/014_company_workspaces.sql",import.meta.url)),"utf8").toLowerCase();
describe("Phase 60 company workspace security contract",()=>{
 it("enables RLS and revokes direct browser access for all tenant tables",()=>{for(const table of ["company_workspaces","company_workspace_members","company_workspace_invitations","company_workspace_audit_log"]){expect(migration).toContain("alter table public."+table+" enable row level security");}expect(migration).toContain("from public,anon,authenticated");});
 it("uses authenticated RPCs and denies anonymous execution",()=>{for(const fn of ["create_company_workspace","get_my_company_workspaces","create_company_invitation","accept_company_invitation","get_company_workspace_audit","get_company_workspace_members","transfer_company_workspace_ownership"]){expect(migration).toContain("revoke all on function public."+fn);expect(migration).toContain("to authenticated");}});
 it("stores only a digest of invitation codes and checks invited email",()=>{expect(migration).toContain("extensions.digest(v_code,'sha256')");expect(migration).toContain("lower(v_email)");expect(migration).toContain("lower(v_email)<>v_invite.email");});
 it("uses explicit workspace roles and approval boundaries",()=>{for(const role of ["owner","admin","security_lead","analyst","auditor","member"])expect(migration).toContain("'"+role+"'");expect(migration).toContain("only the workspace owner can invite another admin");expect(migration).toContain("only the current workspace owner can transfer ownership");});
 it("documents verification of RLS, privileges and RPC grants",()=>{expect(verification).toContain("relrowsecurity");expect(verification).toContain("has_table_privilege");expect(verification).toContain("has_function_privilege");expect(verification).toContain("transfer_company_workspace_ownership");});
});
