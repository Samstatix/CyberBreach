-- Phase 85 secure event ingestion verification.
select c.relname as table_name,c.relrowsecurity as rls_enabled,
 has_table_privilege('anon',c.oid,'select') as anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('company_workspace_event_sources','company_workspace_security_events')
order by c.relname;
select p.proname as function_name,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute,
 has_function_privilege('service_role',p.oid,'execute') as service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'create_company_workspace_event_source','get_company_workspace_event_sources',
 'revoke_company_workspace_event_source','ingest_company_workspace_security_event'
) order by p.proname;
-- Expected: RLS enabled, no direct browser SELECT; ingestion RPC callable only by service_role.
