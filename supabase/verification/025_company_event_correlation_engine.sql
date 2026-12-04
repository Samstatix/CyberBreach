-- Phase 89 event correlation verification.
select c.relname,c.relrowsecurity,has_table_privilege('anon',c.oid,'select') anon_can_select,has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('company_workspace_correlation_rules','company_workspace_correlation_matches');
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_can_execute,has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('create_company_workspace_correlation_rule','get_company_workspace_correlation_rules','set_company_workspace_correlation_rule_enabled','evaluate_company_workspace_correlation_rules') order by p.proname;
-- Expected: RLS enabled, no direct browser SELECT, authenticated governance management, trigger-only evaluator.
