-- Phase 126 verification — CYRO weekly review rhythm preferences.
do $$
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.cyro_revision_rhythm_preferences'::regclass
      and relrowsecurity
  ) then
    raise exception 'Revision rhythm preferences must have RLS enabled';
  end if;

  if has_table_privilege('anon', 'public.cyro_revision_rhythm_preferences', 'select')
     or has_table_privilege('anon', 'public.cyro_revision_rhythm_preferences', 'insert')
     or has_table_privilege('anon', 'public.cyro_revision_rhythm_preferences', 'update')
     or has_table_privilege('anon', 'public.cyro_revision_rhythm_preferences', 'delete') then
    raise exception 'Anonymous role must not access revision rhythm preferences';
  end if;

  if not has_table_privilege('authenticated', 'public.cyro_revision_rhythm_preferences', 'select')
     or has_table_privilege('authenticated', 'public.cyro_revision_rhythm_preferences', 'insert')
     or has_table_privilege('authenticated', 'public.cyro_revision_rhythm_preferences', 'update')
     or has_table_privilege('authenticated', 'public.cyro_revision_rhythm_preferences', 'delete') then
    raise exception 'Authenticated learners must have read-only direct access to rhythm preferences';
  end if;

  if not exists (
    select 1 from pg_policy
    where polrelid = 'public.cyro_revision_rhythm_preferences'::regclass
      and polcmd = 'r'
      and pg_get_expr(polqual, polrelid) like '%auth.uid()%'
  ) then
    raise exception 'Rhythm preferences require an owner-scoped read policy';
  end if;

  if has_function_privilege('anon', 'public.save_cyro_revision_rhythm_preferences(smallint,smallint)', 'execute')
     or not has_function_privilege('authenticated', 'public.save_cyro_revision_rhythm_preferences(smallint,smallint)', 'execute') then
    raise exception 'Rhythm preference save RPC must be authenticated-only';
  end if;

  if not exists (
    select 1 from pg_proc
    where pronamespace = 'public'::regnamespace
      and proname = 'save_cyro_revision_rhythm_preferences'
      and prosecdef
  ) then
    raise exception 'Rhythm preference RPC must be security definer';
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
  and tablename = 'cyro_revision_rhythm_preferences';

select
  proname,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname = 'save_cyro_revision_rhythm_preferences';
