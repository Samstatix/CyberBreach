-- Phase 28.3 verification: run after the threat feed registry and IOC migration,
-- then after 202612230016_threat_feed_quarantine_review.sql.
do $$
declare v_table oid;v_fn oid;v_name text;
begin
 if to_regclass('public.company_workspace_threat_sources') is null then
  raise exception 'Prerequisite threat feed source registry is missing';end if;
 if to_regclass('public.company_workspace_threat_indicators') is null then
  raise exception 'Prerequisite threat indicator library is missing';end if;
 select c.oid into v_table from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='company_workspace_threat_feed_observations'
  and c.relkind='r' and c.relrowsecurity;
 if v_table is null then raise exception 'Feed observation table missing or RLS disabled';end if;
 if has_table_privilege('anon',v_table,'select') or has_table_privilege('authenticated',v_table,'select') then
  raise exception 'Direct browser SELECT unexpectedly granted on feed observations';end if;
 select c.oid into v_table from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='company_workspace_threat_feed_batches'
  and c.relkind='r' and c.relrowsecurity;
 if v_table is null then raise exception 'Feed batch history table missing or RLS disabled';end if;
 if has_table_privilege('anon',v_table,'select') or has_table_privilege('authenticated',v_table,'select') then
  raise exception 'Direct browser SELECT unexpectedly granted on feed batch history';end if;
 if not exists(select 1 from pg_constraint where conrelid='public.company_workspace_threat_feed_observations'::regclass and contype='u'
  and pg_get_constraintdef(oid) like '%(workspace_id, source_id, indicator_type, value_norm)%') then
  raise exception 'Feed observation deduplication constraint missing';end if;
 foreach v_name in array array[
  'stage_company_workspace_threat_feed_batch(uuid,uuid,jsonb)',
  'get_company_workspace_threat_feed_review_queue(uuid,integer)',
  'get_company_workspace_threat_feed_batch_history(uuid,integer)',
  'review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text)'
 ] loop
  v_fn:=to_regprocedure('public.'||v_name);
  if v_fn is null then raise exception 'Required feed governance RPC missing: %',v_name;end if;
  if not (select prosecdef from pg_proc where oid=v_fn) then
   raise exception 'Feed governance RPC must be SECURITY DEFINER: %',v_name;end if;
  if not exists(select 1 from unnest(coalesce((select proconfig from pg_proc where oid=v_fn),array[]::text[])) s
   where s like 'search_path=%') then raise exception 'Feed governance RPC search_path is not fixed: %',v_name;end if;
  if has_function_privilege('anon',v_fn,'execute') or not has_function_privilege('authenticated',v_fn,'execute') then
   raise exception 'Feed governance RPC grants are incorrect: %',v_name;end if;
 end loop;
 if not exists(select 1 from pg_proc where oid='public.stage_company_workspace_threat_feed_batch(uuid,uuid,jsonb)'::regprocedure
  and prosrc ilike '%company_workspace_threat_sources%'
  and prosrc ilike '%trust_score%'
  and prosrc ilike '%status%pending%') then
  raise exception 'Feed staging RPC does not enforce source trust and quarantine';end if;
 if not exists(select 1 from pg_proc where oid='public.review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text)'::regprocedure
  and prosrc ilike '%company_workspace_threat_indicators%'
  and prosrc ilike '%status%approved%') then
  raise exception 'Feed review RPC does not promote approved indicators';end if;
end $$;

select status,count(*) as observations,count(distinct source_id) as sources
from public.company_workspace_threat_feed_observations
group by status order by status;
