-- Phase 24 live threat connector verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_connectors','company_workspace_threat_connector_runs'
) order by c.relname;

select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute,
 has_function_privilege('service_role',p.oid,'execute') service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'create_company_workspace_threat_connector',
 'get_company_workspace_threat_connectors',
 'set_company_workspace_threat_connector_enabled',
 'ingest_company_workspace_connector_batch'
) order by p.proname;

select provider,enabled,sync_interval_minutes,last_sync_status,last_synced_at
from public.company_workspace_threat_connectors order by created_at desc;

select provider,status,count(*) run_count,
 sum(records_received) received,sum(records_created_or_updated) accepted,sum(records_rejected) rejected
from public.company_workspace_threat_connector_runs
group by provider,status order by provider,status;

-- Expected:
-- * Both tables have RLS enabled and no direct anon/authenticated SELECT grants.
-- * The three workspace RPCs are executable by authenticated users (membership checks apply).
-- * The internal connector ingestion RPC is executable by service_role only.
-- * Verify analyst/auditor cannot configure or sync; they may only view metadata.
-- * Confirm secrets exist in Edge Function secret configuration; do not query or print secret values.
