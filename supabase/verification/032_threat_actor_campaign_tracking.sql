-- Phase 26 verification: run after Phase 25 and Phase 26 migrations.
-- Fail-fast security and schema assertions, followed by diagnostic summaries.

do $$
declare
 v_count integer;
 v_table text;
 v_function text;
 v_oid oid;
begin
 foreach v_table in array array[
  'company_workspace_threat_actors',
  'company_workspace_threat_campaigns',
  'company_workspace_threat_campaign_indicators',
  'company_workspace_threat_campaign_techniques',
  'company_workspace_threat_campaign_events'
 ] loop
  select c.oid into v_oid
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname=v_table and c.relkind='r' and c.relrowsecurity;
  if v_oid is null then raise exception 'Missing table or RLS disabled: %',v_table; end if;
  if has_table_privilege('anon',v_oid,'select') or has_table_privilege('authenticated',v_oid,'select') then
   raise exception 'Direct SELECT privilege unexpectedly granted on %',v_table;
  end if;
 end loop;

 select count(*) into v_count
 from pg_constraint c
 join pg_class t on t.oid=c.conrelid
 join pg_namespace n on n.oid=t.relnamespace
 where n.nspname='public' and c.contype='f'
 and t.relname in (
  'company_workspace_threat_campaigns',
  'company_workspace_threat_campaign_indicators',
  'company_workspace_threat_campaign_techniques',
  'company_workspace_threat_campaign_events'
 );
 if v_count<6 then raise exception 'Expected at least 6 workspace-scoped foreign keys; found %',v_count; end if;

 foreach v_function in array array[
  'get_company_workspace_threat_actor_campaigns',
  'create_company_workspace_threat_actor',
  'create_company_workspace_threat_campaign',
  'link_company_workspace_threat_campaign_indicator',
  'link_company_workspace_threat_campaign_technique',
  'add_company_workspace_threat_campaign_event',
  'update_company_workspace_threat_campaign'
 ] loop
  select p.oid into v_oid
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname=v_function and p.prosecdef
   and exists(select 1 from unnest(coalesce(p.proconfig,array[]::text[])) as settings(setting) where setting like 'search_path=%');
  if v_oid is null then raise exception 'Missing SECURITY DEFINER RPC or fixed search_path: %',v_function; end if;
  if has_function_privilege('anon',v_oid,'execute') then raise exception 'Anonymous execution unexpectedly granted: %',v_function; end if;
  if not has_function_privilege('authenticated',v_oid,'execute') then raise exception 'Authenticated execution not granted: %',v_function; end if;
 end loop;
end $$;

select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_actors','company_workspace_threat_campaigns',
 'company_workspace_threat_campaign_indicators','company_workspace_threat_campaign_techniques',
 'company_workspace_threat_campaign_events'
) order by c.relname;

select p.proname,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_workspace_threat_actor_campaigns','create_company_workspace_threat_actor',
 'create_company_workspace_threat_campaign','link_company_workspace_threat_campaign_indicator',
 'link_company_workspace_threat_campaign_technique','add_company_workspace_threat_campaign_event',
 'update_company_workspace_threat_campaign'
) order by p.proname;

select status,attribution_level,count(*) campaign_count
from public.company_workspace_threat_campaigns
group by status,attribution_level order by status,attribution_level;

select relationship,count(*) relationship_count
from public.company_workspace_threat_campaign_indicators
group by relationship order by relationship;

-- Composite workspace foreign keys reject mixed-workspace references.
-- Attribution and evidence constraints are enforced by the write RPCs.
