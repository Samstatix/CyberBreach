-- Phase 86 SIEM integration framework verification.
select c.relname as table_name,c.relrowsecurity as rls_enabled,
 has_table_privilege('anon',c.oid,'select') as anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_workspace_siem_integrations';
select p.proname as function_name,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute,
 has_function_privilege('service_role',p.oid,'execute') as service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'create_company_workspace_siem_integration','get_company_workspace_siem_integrations',
 'disable_company_workspace_siem_integration','get_company_workspace_siem_adapter'
) order by p.proname;
-- Expected: integration table RLS enabled and no direct browser SELECT.
-- Profile create/list/disable are authenticated-only; adapter lookup is service-role-only.
