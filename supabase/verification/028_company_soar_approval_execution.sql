-- Phase 92 SOAR approval and execution verification.
select c.relname,c.relrowsecurity,has_table_privilege('anon',c.oid,'select') anon_can_select,has_table_privilege('authenticated',c.oid,'select') authenticated_can_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='company_workspace_playbook_run_events';
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_can_execute,has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('review_company_workspace_playbook_run','execute_company_workspace_playbook_run','get_company_workspace_playbook_runs') order by p.proname;
-- Expected: RLS and no direct browser SELECT; authenticated RPCs enforce governance, four-eyes and approver-only execution.
