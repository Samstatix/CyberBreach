-- Phase 124 verification — private CYRO spaced-repetition scheduler.
do $$
declare
  v_function_count integer;
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.cyro_revision_cards'::regclass
      and relrowsecurity
  ) then
    raise exception 'CYRO revision cards must have RLS enabled';
  end if;

  if has_table_privilege('anon', 'public.cyro_revision_cards', 'select')
     or has_table_privilege('anon', 'public.cyro_revision_cards', 'insert')
     or has_table_privilege('anon', 'public.cyro_revision_cards', 'update')
     or has_table_privilege('anon', 'public.cyro_revision_cards', 'delete') then
    raise exception 'Anonymous role must not access revision cards';
  end if;

  if not has_table_privilege('authenticated', 'public.cyro_revision_cards', 'select')
     or has_table_privilege('authenticated', 'public.cyro_revision_cards', 'insert')
     or has_table_privilege('authenticated', 'public.cyro_revision_cards', 'update')
     or has_table_privilege('authenticated', 'public.cyro_revision_cards', 'delete') then
    raise exception 'Authenticated learners must have read-only direct access to revision cards';
  end if;

  if not exists (
    select 1 from pg_policy
    where polrelid = 'public.cyro_revision_cards'::regclass
      and polcmd = 'r'
      and pg_get_expr(polqual, polrelid) like '%auth.uid()%'
  ) then
    raise exception 'Revision cards require an owner-scoped read policy';
  end if;

  if has_function_privilege('anon', 'public.add_cyro_revision(text)', 'execute')
     or has_function_privilege('anon', 'public.record_cyro_revision_review(text,text)', 'execute')
     or has_function_privilege('anon', 'public.set_cyro_revision_paused(text,boolean)', 'execute')
     or has_function_privilege('anon', 'public.remove_cyro_revision(text)', 'execute') then
    raise exception 'Anonymous role must not execute revision RPCs';
  end if;

  if not has_function_privilege('authenticated', 'public.add_cyro_revision(text)', 'execute')
     or not has_function_privilege('authenticated', 'public.record_cyro_revision_review(text,text)', 'execute')
     or not has_function_privilege('authenticated', 'public.set_cyro_revision_paused(text,boolean)', 'execute')
     or not has_function_privilege('authenticated', 'public.remove_cyro_revision(text)', 'execute') then
    raise exception 'Authenticated role must execute the revision RPCs';
  end if;

  select count(*) into v_function_count
  from pg_proc
  where pronamespace = 'public'::regnamespace
    and proname in (
      'add_cyro_revision',
      'record_cyro_revision_review',
      'set_cyro_revision_paused',
      'remove_cyro_revision'
    )
    and prosecdef;

  if v_function_count <> 4 then
    raise exception 'All four revision RPCs must be security definer functions';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.cyro_revision_cards'::regclass
      and conname = 'cyro_revision_user_lesson_unique'
  ) then
    raise exception 'A learner may have only one card per Academy lesson';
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
  and tablename = 'cyro_revision_cards';

select
  proname,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in (
    'add_cyro_revision',
    'record_cyro_revision_review',
    'set_cyro_revision_paused',
    'remove_cyro_revision'
  )
order by proname;
