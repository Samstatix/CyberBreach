-- Phase 122 verification — persistent learner workspace security boundary.
do $$
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.learner_workspace_records'::regclass
      and relrowsecurity
  ) then
    raise exception 'learner_workspace_records must have RLS enabled';
  end if;

  if has_table_privilege('anon', 'public.learner_workspace_records', 'select')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'select')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'insert')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'update')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'delete') then
    raise exception 'Browser roles must not access learner workspace table directly';
  end if;

  if has_function_privilege('anon', 'public.get_my_learner_workspace(text)', 'execute')
     or has_function_privilege('anon', 'public.save_my_learner_workspace(text,jsonb,bigint)', 'execute') then
    raise exception 'Anonymous role must not execute learner workspace RPCs';
  end if;

  if not has_function_privilege('authenticated', 'public.get_my_learner_workspace(text)', 'execute')
     or not has_function_privilege('authenticated', 'public.save_my_learner_workspace(text,jsonb,bigint)', 'execute') then
    raise exception 'Authenticated role must be able to execute learner workspace RPCs';
  end if;
end;
$$;

select
  polname,
  polcmd,
  pg_get_expr(polqual, polrelid) as using_expression,
  pg_get_expr(polwithcheck, polrelid) as check_expression
from pg_policy
where polrelid = 'public.learner_workspace_records'::regclass;

select
  proname,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('get_my_learner_workspace', 'save_my_learner_workspace');
