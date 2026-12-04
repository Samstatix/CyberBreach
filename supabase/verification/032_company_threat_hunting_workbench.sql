-- Phase 96 threat hunting verification.
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_can_execute,has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='search_company_workspace_security_events';
-- Expected: anon denied, authenticated allowed with internal workspace role checks and bounded pagination.
