-- Phase 123 — CYRO intelligence and adaptive learning signals.
-- Store only learner-selected planning preferences and server-derived category outcomes.
-- No raw chat transcripts, selected answers, flags, or inferred ability are persisted.

create table if not exists public.cyro_adaptive_learning_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  learning_goal text not null default 'defense'
    check (learning_goal in ('defense', 'web', 'offensive', 'investigation', 'engineering')),
  experience_level text not null default 'new'
    check (experience_level in ('new', 'some', 'experienced')),
  weekly_time_hours smallint not null default 4
    check (weekly_time_hours in (2, 4, 7)),
  updated_at timestamptz not null default now()
);

alter table public.cyro_adaptive_learning_preferences enable row level security;

drop policy if exists "cyro_adaptive_preferences_read_own"
  on public.cyro_adaptive_learning_preferences;
create policy "cyro_adaptive_preferences_read_own"
  on public.cyro_adaptive_learning_preferences
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "cyro_adaptive_preferences_insert_own"
  on public.cyro_adaptive_learning_preferences;
create policy "cyro_adaptive_preferences_insert_own"
  on public.cyro_adaptive_learning_preferences
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "cyro_adaptive_preferences_update_own"
  on public.cyro_adaptive_learning_preferences;
create policy "cyro_adaptive_preferences_update_own"
  on public.cyro_adaptive_learning_preferences
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "cyro_adaptive_preferences_delete_own"
  on public.cyro_adaptive_learning_preferences;
create policy "cyro_adaptive_preferences_delete_own"
  on public.cyro_adaptive_learning_preferences
  for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.cyro_adaptive_learning_preferences from public, anon;
grant select, insert, update, delete
  on public.cyro_adaptive_learning_preferences to authenticated;

create table if not exists public.cyro_skill_check_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in (
    'networking', 'linux', 'web-security', 'cryptography', 'forensics', 'ai-security'
  )),
  question_id text not null check (question_id in (
    'net-01', 'linux-01', 'web-01', 'crypto-01', 'forensics-01', 'ai-01'
  )),
  is_correct boolean not null,
  question_set_version smallint not null default 1 check (question_set_version > 0),
  attempted_at timestamptz not null default now(),
  constraint cyro_skill_check_question_category_match check (
    (question_id = 'net-01' and category = 'networking') or
    (question_id = 'linux-01' and category = 'linux') or
    (question_id = 'web-01' and category = 'web-security') or
    (question_id = 'crypto-01' and category = 'cryptography') or
    (question_id = 'forensics-01' and category = 'forensics') or
    (question_id = 'ai-01' and category = 'ai-security')
  )
);

create index if not exists cyro_skill_check_user_time_idx
  on public.cyro_skill_check_attempts (user_id, attempted_at desc);

alter table public.cyro_skill_check_attempts enable row level security;

drop policy if exists "cyro_skill_check_read_own"
  on public.cyro_skill_check_attempts;
create policy "cyro_skill_check_read_own"
  on public.cyro_skill_check_attempts
  for select to authenticated
  using (user_id = auth.uid());

-- Learners may read their own derived history, but cannot manufacture or edit results.
revoke all on public.cyro_skill_check_attempts from public, anon, authenticated;
grant select on public.cyro_skill_check_attempts to authenticated;

create or replace function public.record_cyro_skill_check(p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_question_id text;
  v_selected_option text;
  v_category text;
  v_correct_option text;
  v_seen text[] := array[]::text[];
  v_recorded integer := 0;
  v_attempted_at timestamptz := now();
  v_recent_attempt boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then
    raise exception 'Skill-check answers must be a JSON array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_answers) <> 6 then
    raise exception 'A complete six-question skill check is required' using errcode = '22023';
  end if;
  if octet_length(p_answers::text) > 4096 then
    raise exception 'Skill-check payload is too large' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-skill-check', 0)
  );
  select exists (
    select 1 from public.cyro_skill_check_attempts as recent
    where recent.user_id = v_user_id
      and recent.attempted_at > now() - interval '10 seconds'
  ) into v_recent_attempt;
  if v_recent_attempt then
    raise exception 'Please wait a few seconds before submitting another self-check' using errcode = 'P0001';
  end if;

  for v_item in
    select value from jsonb_array_elements(p_answers) as answer(value)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Skill-check answer must be an object' using errcode = '22023';
    end if;

    v_question_id := v_item ->> 'question_id';
    v_selected_option := v_item ->> 'selected_option';

    if v_question_id is null or v_selected_option is null
       or v_selected_option not in ('a', 'b', 'c') then
      raise exception 'Skill-check answer is invalid' using errcode = '22023';
    end if;

    if v_question_id = any(v_seen) then
      raise exception 'Duplicate skill-check question' using errcode = '22023';
    end if;
    v_seen := array_append(v_seen, v_question_id);

    case v_question_id
      when 'net-01' then
        v_category := 'networking';
        v_correct_option := 'b';
      when 'linux-01' then
        v_category := 'linux';
        v_correct_option := 'a';
      when 'web-01' then
        v_category := 'web-security';
        v_correct_option := 'b';
      when 'crypto-01' then
        v_category := 'cryptography';
        v_correct_option := 'a';
      when 'forensics-01' then
        v_category := 'forensics';
        v_correct_option := 'b';
      when 'ai-01' then
        v_category := 'ai-security';
        v_correct_option := 'b';
      else
        raise exception 'Unknown skill-check question' using errcode = '22023';
    end case;

    insert into public.cyro_skill_check_attempts (
      user_id, category, question_id, is_correct, question_set_version, attempted_at
    ) values (
      v_user_id, v_category, v_question_id,
      v_selected_option = v_correct_option, 1, v_attempted_at
    );
    v_recorded := v_recorded + 1;
  end loop;

  if cardinality(v_seen) <> 6 then
    raise exception 'All six unique skill-check questions are required' using errcode = '22023';
  end if;

  -- Keep the latest 60 category outcomes (ten complete checks) per learner.
  delete from public.cyro_skill_check_attempts as old_attempt
  where old_attempt.user_id = v_user_id
    and old_attempt.id in (
      select attempt.id
      from public.cyro_skill_check_attempts as attempt
      where attempt.user_id = v_user_id
      order by attempt.attempted_at desc, attempt.id desc
      offset 60
    );

  return jsonb_build_object(
    'saved', true,
    'recorded_categories', v_recorded,
    'attempted_at', v_attempted_at,
    'retained_attempt_limit', 60
  );
end;
$$;

revoke all on function public.record_cyro_skill_check(jsonb) from public, anon;
grant execute on function public.record_cyro_skill_check(jsonb) to authenticated;

comment on table public.cyro_adaptive_learning_preferences is
  'Learner-selected study goal, starting experience and weekly time budget for CYRO recommendations.';
comment on table public.cyro_skill_check_attempts is
  'Private category-level outcomes derived server-side from the six-question informal CYRO self-check. Raw selected options are not stored.';
comment on function public.record_cyro_skill_check(jsonb) is
  'Validates a complete six-question self-check, derives category outcomes server-side and retains only the latest 60 records per learner.';
