-- Phase 26.2 verification: run after migrations 009 and 010.
-- Fails fast on missing RLS, public table access, unsafe RPC grants or missing tenant constraints.

do $$
declare
 v_table text;
 v_function text;
 v_oid oid;
 v_count integer;
begin
 foreach v_table in array array[
  'company_workspace_threat_cases',
  'company_workspace_threat_case_campaigns',
  'company_workspace_threat_case_evidence'
 ] loop
  select c.oid into v_oid from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname=v_table and c.relkind='r' and c.relrowsecurity;
  if v_oid is null then raise exception 'Missing table or RLS disabled: %',v_table;end if;
  if has_table_privilege('anon',v_oid,'select') or has_table_privilege('authenticated',v_oid,'select') then
   raise exception 'Direct SELECT privilege unexpectedly granted on %',v_table;
  end if;
 end loop;

 select count(*) into v_count from pg_constraint c
 join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace
 where n.nspname='public' and c.contype='f'
 and t.relname in ('company_workspace_threat_case_campaigns','company_workspace_threat_case_evidence');
 if v_count<3 then raise exception 'Expected at least 3 tenant-scoped foreign keys; found %',v_count;end if;

 foreach v_function in array array[
  'get_company_workspace_threat_cases',
  'create_company_workspace_threat_case',
  'update_company_workspace_threat_case',
  'link_company_workspace_threat_case_campaign',
  'add_company_workspace_threat_case_evidence'
 ] loop
  select p.oid into v_oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=v_function and p.prosecdef
   and exists(select 1 from unnest(coalesce(p.proconfig,array[]::text[])) as settings(setting) where setting like 'search_path=%');
  if v_oid is null then raise exception 'Missing SECURITY DEFINER RPC or fixed search_path: %',v_function;end if;
  if has_function_privilege('anon',v_oid,'execute') then raise exception 'Anonymous execution unexpectedly granted: %',v_function;end if;
  if not has_function_privilege('authenticated',v_oid,'execute') then raise exception 'Authenticated execution not granted: %',v_function;end if;
 end loop;
end $$;

select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_cases','company_workspace_threat_case_campaigns','company_workspace_threat_case_evidence'
) order by c.relname;

select p.proname,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_workspace_threat_cases','create_company_workspace_threat_case',
 'update_company_workspace_threat_case','link_company_workspace_threat_case_campaign',
 'add_company_workspace_threat_case_evidence'
) order by p.proname;

select status,severity,count(*) case_count
from public.company_workspace_threat_cases
group by status,severity order by status,severity;

select evidence_type,reliability,count(*) evidence_count
from public.company_workspace_threat_case_evidence
group by evidence_type,reliability order by evidence_type,reliability;
