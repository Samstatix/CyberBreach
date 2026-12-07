-- Phase 123 verification — CYRO adaptive learning data.
do $$
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.cyro_adaptive_learning_preferences'::regclass
      and relrowsecurity
  ) then
    raise exception 'CYRO adaptive preferences must have RLS enabled';
  end if;

  if not exists (
    select 1 from pg_class
    where oid = 'public.cyro_skill_check_attempts'::regclass
      and relrowsecurity
  ) then
    raise exception 'CYRO skill-check history must have RLS enabled';
  end if;

  if has_table_privilege('anon', 'public.cyro_adaptive_learning_preferences', 'select')
     or has_table_privilege('anon', 'public.cyro_adaptive_learning_preferences', 'insert')
     or has_table_privilege('anon', 'public.cyro_adaptive_learning_preferences', 'update')
     or has_table_privilege('anon', 'public.cyro_adaptive_learning_preferences', 'delete') then
    raise exception 'Anonymous role must not access CYRO adaptive preferences';
  end if;

  if not has_table_privilege('authenticated', 'public.cyro_adaptive_learning_preferences', 'select')
     or not has_table_privilege('authenticated', 'public.cyro_adaptive_learning_preferences', 'insert')
     or not has_table_privilege('authenticated', 'public.cyro_adaptive_learning_preferences', 'update')
     or not has_table_privilege('authenticated', 'public.cyro_adaptive_learning_preferences', 'delete') then
    raise exception 'Authenticated learners must manage their own adaptive preferences under RLS';
  end if;

  if has_table_privilege('anon', 'public.cyro_skill_check_attempts', 'select')
     or has_table_privilege('authenticated', 'public.cyro_skill_check_attempts', 'insert')
     or has_table_privilege('authenticated', 'public.cyro_skill_check_attempts', 'update')
     or has_table_privilege('authenticated', 'public.cyro_skill_check_attempts', 'delete')
     or not has_table_privilege('authenticated', 'public.cyro_skill_check_attempts', 'select') then
    raise exception 'Skill-check history must be read-only to authenticated learners';
  end if;

  if has_function_privilege('anon', 'public.record_cyro_skill_check(jsonb)', 'execute')
     or not has_function_privilege('authenticated', 'public.record_cyro_skill_check(jsonb)', 'execute') then
    raise exception 'Skill-check recorder must be authenticated-only';
  end if;

  if not exists (
    select 1 from pg_policy
    where polrelid = 'public.cyro_skill_check_attempts'::regclass
      and polcmd = 'r'
      and pg_get_expr(polqual, polrelid) like '%auth.uid()%'
  ) then
    raise exception 'Skill-check history requires an owner-scoped read policy';
  end if;
end;
$$;

select
  tablename,
  policyname,
  cmd,
  qual
from pg_policies
where schemaname = 'public'
  and tablename in ('cyro_adaptive_learning_preferences', 'cyro_skill_check_attempts');

select
  proname,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname = 'record_cyro_skill_check';
