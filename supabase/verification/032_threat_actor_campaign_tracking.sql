-- Phase 26 verification: run after Phase 25 and Phase 26 migrations.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in (
 'company_workspace_threat_actors','company_workspace_threat_campaigns',
 'company_workspace_threat_campaign_indicators','company_workspace_threat_campaign_techniques',
 'company_workspace_threat_campaign_events'
) order by c.relname;

select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname like '%company_workspace_threat_%'
 and (p.proname like '%actor_campaigns%' or p.proname like '%threat_actor%'
  or p.proname like '%threat_campaign%')
order by p.proname;

select status,attribution_level,count(*) campaign_count
from public.company_workspace_threat_campaigns
group by status,attribution_level order by status,attribution_level;

select relationship,count(*) relationship_count
from public.company_workspace_threat_campaign_indicators
group by relationship order by relationship;

-- Expected:
-- * All five tables have RLS enabled and no direct anon/authenticated SELECT grants.
-- * Read and write RPCs are authenticated and enforce workspace membership.
-- * Actor/campaign/indicator references cannot cross workspace boundaries.
-- * Attribution remains explicitly assessed with a rationale.
