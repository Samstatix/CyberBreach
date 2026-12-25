-- Phase 28.4: verify automated connector ingestion cannot bypass IOC quarantine.
do $$
declare v_obs oid;v_fn oid;v_name text;
begin
 if to_regclass('public.company_workspace_threat_feed_observations') is null then
  raise exception 'Phase 28.3 feed observation table is missing';end if;
 if not exists(select 1 from information_schema.columns
  where table_schema='public' and table_name='company_workspace_threat_feed_observations' and column_name='expires_at') then
  raise exception 'Provider expiry column is missing';end if;
 if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname='company_workspace_threat_feed_observations' and c.relrowsecurity) then
  raise exception 'Feed observation RLS is disabled';end if;
 v_fn:=to_regprocedure('public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)');
 if v_fn is null then raise exception 'Legacy connector RPC unexpectedly missing; review migration state';end if;
 if not has_function_privilege('service_role',v_fn,'execute')
  or has_function_privilege('authenticated',v_fn,'execute')
  or has_function_privilege('anon',v_fn,'execute') then
  raise exception 'Legacy compatibility RPC grants are incorrect';end if;
 if not exists(select 1 from pg_proc where oid=v_fn
  and prosrc ilike '%stage_company_workspace_connector_batch%'
  and prosrc not ilike '%ingest_company_workspace_threat_feed_batch%') then
  raise exception 'Legacy connector RPC does not safely delegate to quarantine';end if;
 v_fn:=to_regprocedure('public.stage_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)');
 if v_fn is null then raise exception 'Quarantined connector staging RPC is missing';end if;
 if not (select prosecdef from pg_proc where oid=v_fn) then
  raise exception 'Connector staging RPC must be SECURITY DEFINER';end if;
 if has_function_privilege('anon',v_fn,'execute')
  or has_function_privilege('authenticated',v_fn,'execute')
  or not has_function_privilege('service_role',v_fn,'execute') then
  raise exception 'Connector staging RPC grants are incorrect';end if;
 if not exists(select 1 from pg_proc where oid=v_fn
  and prosrc ilike '%stage_company_workspace_threat_feed_batch%'
  and prosrc not ilike '%ingest_company_workspace_threat_feed_batch%') then
  raise exception 'Connector staging RPC bypasses the quarantine function';end if;
 v_fn:='public.review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text)'::regprocedure;
 if not exists(select 1 from pg_proc where oid=v_fn
  and prosrc ilike '%company_workspace_threat_indicator_sources%'
  and prosrc ilike '%expires_at%') then
  raise exception 'Approval does not preserve expiry and approved-source provenance';end if;
 foreach v_name in array array[
  'stage_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)',
  'stage_company_workspace_threat_feed_batch(uuid,uuid,jsonb)',
  'review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text)'
 ] loop
  v_fn:=to_regprocedure('public.'||v_name);
  if v_fn is null then raise exception 'Required Phase 28.4 RPC missing: %',v_name;end if;
  if not exists(select 1 from unnest(coalesce((select proconfig from pg_proc where oid=v_fn),array[]::text[])) c where c like 'search_path=%') then
   raise exception 'RPC search_path is not fixed: %',v_name;end if;
 end loop;
end $$;

select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') as anon_select,
 has_table_privilege('authenticated',c.oid,'select') as authenticated_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_feed_observations','company_workspace_threat_feed_batches'
) order by c.relname;

select p.proname,
 has_function_privilege('anon',p.oid,'execute') as anon_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_execute,
 has_function_privilege('service_role',p.oid,'execute') as service_role_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'ingest_company_workspace_connector_batch','stage_company_workspace_connector_batch',
 'stage_company_workspace_threat_feed_batch','review_company_workspace_threat_feed_observation'
) order by p.proname;
