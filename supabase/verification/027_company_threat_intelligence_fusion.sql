-- Phase 21 threat intelligence fusion verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_can_select,
 has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='company_workspace_threat_assessments';

select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'get_company_workspace_threat_fusion_overview',
 'upsert_company_workspace_threat_assessment'
) order by p.proname;

-- Expected: RLS enabled; no direct anon/authenticated table SELECT;
-- anon cannot execute either RPC; authenticated execution is granted.
-- Runtime tests must additionally verify workspace isolation and role denials.
