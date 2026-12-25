-- Phase 27.2 verification: run after migrations 008–012.
-- Checks the workspace-authorized ATT&CK coverage reporting RPC.

do $$
declare v_oid oid;
begin
 select p.oid into v_oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname='get_company_workspace_attack_coverage'
  and p.prosecdef
  and exists(select 1 from unnest(coalesce(p.proconfig,array[]::text[])) as settings(setting) where setting like 'search_path=%');
 if v_oid is null then raise exception 'Missing ATT&CK coverage SECURITY DEFINER RPC or fixed search_path';end if;
 if has_function_privilege('anon',v_oid,'execute') then raise exception 'Anonymous execution unexpectedly granted on ATT&CK coverage RPC';end if;
 if not has_function_privilege('authenticated',v_oid,'execute') then raise exception 'Authenticated execution not granted on ATT&CK coverage RPC';end if;
end $$;

select p.proname,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname='get_company_workspace_attack_coverage';

-- Result shape is exercised for the active user's workspace in application tests/staging.
