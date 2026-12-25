-- Phase 25 automated threat intelligence verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_indicator_history','company_workspace_threat_indicator_sources'
) order by c.relname;

select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute,
 has_function_privilege('service_role',p.oid,'execute') service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'claim_due_company_workspace_threat_connectors',
 'get_company_workspace_threat_intelligence_scores',
 'get_company_workspace_threat_indicator_history',
 'ingest_company_workspace_connector_batch'
) order by p.proname;

select provider,enabled,sync_interval_minutes,last_sync_status,
 consecutive_failures,last_attempt_at,next_sync_at
from public.company_workspace_threat_connectors order by next_sync_at;

select provider,status,count(*) run_count,
 sum(records_received) received,sum(records_created_or_updated) accepted,sum(records_rejected) rejected
from public.company_workspace_threat_connector_runs
group by provider,status order by provider,status;

select event_type,count(*) history_rows,max(observed_at) latest_observation
from public.company_workspace_threat_indicator_history
group by event_type order by event_type;

-- Scheduler setup check (after installing Cron SQL):
select jobid,jobname,schedule,active from cron.job
where jobname='cyberbreach-threat-connector-scheduler';
select status,count(*) run_count,max(start_time) latest_run
from cron.job_run_details
where jobid=(select jobid from cron.job where jobname='cyberbreach-threat-connector-scheduler')
group by status;

-- Expected:
-- * History/provenance tables have RLS enabled and no direct anon/authenticated SELECT grants.
-- * Claim RPC is service_role only; score/history RPCs are authenticated and membership checked.
-- * Successful connector syncs reset failure count and use the configured interval.
-- * Failures schedule a bounded retry; disabled connectors are never claimed.
-- * The scheduler cron job is present and reports successful invocations after deployment.
