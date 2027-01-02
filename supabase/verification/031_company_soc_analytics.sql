-- Phase 95 SOC analytics verification.
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_can_execute,has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='get_company_workspace_soc_analytics';
-- Expected: anon cannot execute; authenticated can execute; function enforces workspace membership and role.
