-- Phase 28.2 verification: run after migrations 006, 009, 011 and 015.
-- Confirms tenant boundaries, RLS, restricted direct access and secured RPC contracts.

do $$
declare v_table oid;v_fn oid;v_name text;
begin
 select c.oid into v_table from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='company_workspace_alert_enrichments'
  and c.relkind='r' and c.relrowsecurity;
 if v_table is null then raise exception 'Alert enrichment table missing or RLS disabled';end if;
 if has_table_privilege('anon',v_table,'select') or has_table_privilege('authenticated',v_table,'select') then
  raise exception 'Direct browser SELECT unexpectedly granted on alert enrichments';end if;
 if not exists(select 1 from pg_constraint where conrelid=v_table and contype='f'
  and pg_get_constraintdef(oid) like '%(workspace_id, alert_id)%') then
  raise exception 'Alert enrichment tenant-scoped alert foreign key missing';end if;
 foreach v_name in array array[
  'enrich_company_workspace_alert(uuid,uuid)',
  'get_company_workspace_alert_enrichment(uuid,uuid)'
 ] loop
  v_fn:=to_regprocedure('public.'||v_name);
  if v_fn is null then raise exception 'Required enrichment RPC missing: %',v_name;end if;
  if not (select prosecdef from pg_proc where oid=v_fn) then
   raise exception 'Enrichment RPC must be SECURITY DEFINER: %',v_name;end if;
  if not exists(select 1 from unnest(coalesce((select proconfig from pg_proc where oid=v_fn),array[]::text[])) s
   where s like 'search_path=%') then raise exception 'Enrichment RPC search_path is not fixed: %',v_name;end if;
  if has_function_privilege('anon',v_fn,'execute') or not has_function_privilege('authenticated',v_fn,'execute') then
   raise exception 'Enrichment RPC grants are incorrect: %',v_name;end if;
 end loop;
 if not exists(select 1 from pg_proc where oid='public.enrich_company_workspace_alert(uuid,uuid)'::regprocedure
  and prosrc ilike '%company_workspace_threat_matches%'
  and prosrc ilike '%company_workspace_detection_matches%'
  and prosrc ilike '%company_workspace_threat_campaign_techniques%'
  and prosrc ilike '%company_workspace_threat_correlations%') then
  raise exception 'Enrichment RPC does not join all expected evidence sources';end if;
end $$;

select risk_tier,count(*) as snapshots,round(avg(risk_score),1) as average_score
from public.company_workspace_alert_enrichments
group by risk_tier order by case risk_tier when 'critical' then 1 when 'high' then 2 when 'moderate' then 3 else 4 end;
