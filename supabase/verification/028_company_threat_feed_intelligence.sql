-- Phase 22 threat-feed permission and RLS verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') as anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_sources','company_workspace_threat_feed_runs'
) order by c.relname;

select p.proname,
 has_function_privilege('anon',p.oid,'execute') as anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'create_company_workspace_threat_source',
 'get_company_workspace_threat_sources',
 'set_company_workspace_threat_source_enabled',
 'ingest_company_workspace_threat_feed_batch',
 'get_company_workspace_threat_feed_runs'
) order by p.proname;

-- Expected:
-- * Both tables have RLS enabled.
-- * anon and authenticated have no direct SELECT privileges on either table.
-- * anon cannot execute any RPC; authenticated can execute the RPCs.
-- * Runtime tests must verify that source writes/imports are denied to analyst,
--   auditor and member roles, and that cross-workspace access is denied.
