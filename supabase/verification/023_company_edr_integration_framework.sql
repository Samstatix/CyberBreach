-- Phase 87 EDR integration privilege verification.
select c.relname as table_name,c.relrowsecurity as rls_enabled,
 has_table_privilege('anon',c.oid,'select') as anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_workspace_edr_integrations';
select p.proname as function_name,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute,
 has_function_privilege('service_role',p.oid,'execute') as service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('create_company_workspace_edr_integration','get_company_workspace_edr_integrations','disable_company_workspace_edr_integration','get_company_workspace_edr_adapter') order by p.proname;
-- Expected: no direct browser SELECT. Authenticated management RPCs; service-role-only adapter lookup.
