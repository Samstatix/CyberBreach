-- Phase 23 ATT&CK catalogue verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_attack_technique_catalog';

select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_attack_technique_catalog','validate_company_attack_technique_ids'
) order by p.proname;

select technique_id,name,parent_technique_id,is_subtechnique,catalogue_version
from public.company_attack_technique_catalog
order by technique_id;

-- Expected: RLS enabled; no direct anon/authenticated SELECT.
-- anon cannot execute either RPC; authenticated can execute both.
-- Starter seed currently contains 26 curated records and is not the complete ATT&CK catalogue.
-- Runtime tests should verify that known IDs pass and unknown/deprecated/revoked IDs fail
-- both the validation RPC and assessment-write trigger.
