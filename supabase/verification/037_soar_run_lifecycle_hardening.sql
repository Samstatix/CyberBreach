-- Phase 28.1 SOAR lifecycle verification; run after migrations 007, 008 and 014.

do $$
declare v_table oid;v_fn oid;
begin
 select c.oid into v_table from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='company_workspace_playbook_runs';
 if v_table is null then raise exception 'SOAR run table is missing';end if;
 if not exists(select 1 from information_schema.columns
  where table_schema='public' and table_name='company_workspace_playbook_runs'
   and column_name='expires_at' and is_nullable='NO') then
  raise exception 'SOAR run expiry column is missing or nullable';end if;
 if has_table_privilege('anon',v_table,'select') or has_table_privilege('authenticated',v_table,'select') then
  raise exception 'Direct browser SELECT unexpectedly granted on SOAR runs';end if;
 foreach v_fn in array array[
  'expire_company_workspace_playbook_runs(uuid)'::regprocedure::oid,
  'cancel_company_workspace_playbook_run(uuid,uuid,text)'::regprocedure::oid
 ] loop
  if not has_function_privilege('authenticated',v_fn,'execute') then
   raise exception 'Authenticated role cannot execute SOAR lifecycle RPC';end if;
  if has_function_privilege('anon',v_fn,'execute') then
   raise exception 'Anonymous role can execute SOAR lifecycle RPC';end if;
 end loop;
 select p.oid into v_fn from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname='guard_company_workspace_playbook_run_expiry'
  and p.prorettype='trigger'::regtype;
 if v_fn is null then raise exception 'SOAR expiry guard trigger function missing';end if;
 if not exists(select 1 from pg_trigger where tgname='company_workspace_playbook_run_expiry_guard' and not tgisinternal) then
  raise exception 'SOAR expiry guard trigger missing';end if;
end $$;

select status,count(*) as run_count,min(expires_at) as earliest_expiry
from public.company_workspace_playbook_runs
group by status order by status;

select p.proname,has_function_privilege('anon',p.oid,'execute') anon_can_execute,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in (
 'request_company_workspace_playbook_run',
 'expire_company_workspace_playbook_runs',
 'cancel_company_workspace_playbook_run'
) order by p.proname;
