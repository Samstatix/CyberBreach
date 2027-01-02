-- Phase 98 security exception governance verification.
select c.relname,c.relrowsecurity,has_table_privilege('anon',c.oid,'select') anon_select,has_table_privilege('authenticated',c.oid,'select') authenticated_select
from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='company_workspace_security_exceptions';
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_exec,has_function_privilege('authenticated',p.oid,'execute') authenticated_exec
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('request_company_workspace_security_exception','review_company_workspace_security_exception','revoke_company_workspace_security_exception','get_company_workspace_security_exceptions') order by p.proname;
-- Expected: RLS on, no direct browser SELECT, authenticated RPCs, explicit workspace role checks, requester cannot approve own request, maximum 180-day expiry.
