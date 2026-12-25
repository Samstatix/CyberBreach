-- Phase 27.3 verification: run after migrations 008–013.
-- Fail-fast checks for RLS, direct grants and governance-controlled RPCs.

do $$
declare v_oid oid;v_name text;
begin
 select c.oid into v_oid from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='company_workspace_detection_rule_techniques'
  and c.relkind='r' and c.relrowsecurity;
 if v_oid is null then raise exception 'Detection technique mapping table missing or RLS disabled';end if;
 if has_table_privilege('anon',v_oid,'select') or has_table_privilege('authenticated',v_oid,'select') then
  raise exception 'Direct browser SELECT privilege unexpectedly granted on detection technique mappings';end if;
 foreach v_name in array array[
  'map_company_detection_rule_to_technique',
  'record_company_detection_technique_validation',
  'get_company_workspace_detection_coverage'
 ] loop
  select p.oid into v_oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=v_name and p.prosecdef
   and exists(select 1 from unnest(coalesce(p.proconfig,array[]::text[])) as settings(setting) where setting like 'search_path=%');
  if v_oid is null then raise exception 'Missing SECURITY DEFINER RPC or fixed search_path: %',v_name;end if;
  if has_function_privilege('anon',v_oid,'execute') then raise exception 'Anonymous execution unexpectedly granted: %',v_name;end if;
  if not has_function_privilege('authenticated',v_oid,'execute') then raise exception 'Authenticated execution not granted: %',v_name;end if;
 end loop;
end $$;

select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_workspace_detection_rule_techniques';

select p.proname,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'map_company_detection_rule_to_technique',
 'record_company_detection_technique_validation',
 'get_company_workspace_detection_coverage'
) order by p.proname;

select validation_status,count(*) mapping_count
from public.company_workspace_detection_rule_techniques
group by validation_status order by validation_status;
