-- Phase 27.1 verification: run after migrations 008-011.
-- Fail-fast checks for RLS, browser table grants and correlation RPC permissions.

do $$
declare
 v_oid oid;
 v_name text;
 v_count integer;
begin
 foreach v_name in array array['company_workspace_threat_correlations'] loop
  select c.oid into v_oid from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname=v_name and c.relkind='r' and c.relrowsecurity;
  if v_oid is null then raise exception 'Missing correlation table or RLS disabled: %',v_name;end if;
  if has_table_privilege('anon',v_oid,'select') or has_table_privilege('authenticated',v_oid,'select') then
   raise exception 'Direct SELECT privilege unexpectedly granted on %',v_name;end if;
 end loop;

 foreach v_name in array array[
  'get_company_workspace_threat_correlations',
  'refresh_company_workspace_threat_correlations',
  'review_company_workspace_threat_correlation'
 ] loop
  select p.oid into v_oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=v_name and p.prosecdef
   and exists(select 1 from unnest(coalesce(p.proconfig,array[]::text[])) as settings(setting) where setting like 'search_path=%');
  if v_oid is null then raise exception 'Missing SECURITY DEFINER RPC or fixed search_path: %',v_name;end if;
  if has_function_privilege('anon',v_oid,'execute') then raise exception 'Anonymous execution unexpectedly granted: %',v_name;end if;
  if not has_function_privilege('authenticated',v_oid,'execute') then raise exception 'Authenticated execution not granted: %',v_name;end if;
 end loop;

 select count(*) into v_count from pg_constraint c
 join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace
 where n.nspname='public' and t.relname='company_workspace_threat_correlations'
 and c.contype='u' and pg_get_constraintdef(c.oid) like '%workspace_id, correlation_key%';
 if v_count<1 then raise exception 'Missing workspace-scoped correlation idempotency constraint';end if;
end $$;

select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_workspace_threat_correlations';

select p.proname,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_workspace_threat_correlations',
 'refresh_company_workspace_threat_correlations',
 'review_company_workspace_threat_correlation'
) order by p.proname;

select correlation_type,status,is_current,count(*) finding_count,
 round(avg(confidence))::integer average_heuristic_score
from public.company_workspace_threat_correlations
group by correlation_type,status,is_current order by correlation_type,status,is_current;
