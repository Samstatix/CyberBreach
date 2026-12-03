-- Phase 84 SOC alert management verification.
select c.relname as table_name,c.relrowsecurity as rls_enabled,
 has_table_privilege('anon',c.oid,'select') as anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('company_workspace_alerts','company_workspace_alert_events')
order by c.relname;
select p.proname as function_name,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_workspace_alerts','create_company_workspace_alert',
 'update_company_workspace_alert','convert_company_workspace_alert_to_incident'
) order by p.proname;
-- Expected: RLS enabled; direct SELECT false; RPC execution false for anon and true for authenticated.
