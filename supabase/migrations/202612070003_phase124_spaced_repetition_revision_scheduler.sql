-- Phase 124 — CYRO spaced-repetition revision scheduler.
-- The queue is private and independent of Academy XP, CTF scoring and mastery claims.
-- Account writes are performed only through narrow authenticated RPCs.

create table if not exists public.cyro_revision_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  due_at timestamptz not null default (now() + interval '1 day'),
  interval_days smallint not null default 1
    check (interval_days between 1 and 180),
  ease_factor numeric(3,2) not null default 2.50
    check (ease_factor between 1.30 and 3.50),
  repetitions integer not null default 0
    check (repetitions >= 0),
  lapses integer not null default 0
    check (lapses >= 0),
  last_reviewed_at timestamptz,
  last_rating text check (last_rating in ('again', 'hard', 'good', 'easy')),
  status text not null default 'active'
    check (status in ('active', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cyro_revision_user_lesson_unique unique (user_id, lesson_id)
);

create index if not exists cyro_revision_due_queue_idx
  on public.cyro_revision_cards (user_id, status, due_at);

alter table public.cyro_revision_cards enable row level security;

drop policy if exists "cyro_revision_cards_read_own"
  on public.cyro_revision_cards;
create policy "cyro_revision_cards_read_own"
  on public.cyro_revision_cards
  for select to authenticated
  using (user_id = auth.uid());

-- Browser roles may read their own queue but cannot manufacture, reschedule or delete cards.
revoke all on public.cyro_revision_cards from public, anon, authenticated;
grant select on public.cyro_revision_cards to authenticated;

create or replace function public.add_cyro_revision(p_lesson_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer := 0;
  v_card public.cyro_revision_cards%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$' then
    raise exception 'A valid Academy lesson is required' using errcode = '22023';
  end if;

  -- Only lessons in the active published curriculum that this learner has completed
  -- can be added. This prevents arbitrary client-supplied lesson identifiers.
  if not exists (
    select 1
    from public.academy_lesson_progress as progress
    join public.academy_lesson_catalog as lesson
      on lesson.lesson_id = progress.lesson_id
     and lesson.is_active = true
    where progress.user_id = v_user_id
      and progress.lesson_id = p_lesson_id
  ) then
    raise exception 'Complete this Academy lesson before adding it to revision' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-revision:' || p_lesson_id, 0)
  );

  insert into public.cyro_revision_cards (user_id, lesson_id)
  values (v_user_id, p_lesson_id)
  on conflict (user_id, lesson_id) do nothing;
  get diagnostics v_inserted = row_count;

  select * into v_card
  from public.cyro_revision_cards
  where user_id = v_user_id and lesson_id = p_lesson_id;

  return jsonb_build_object(
    'created', v_inserted > 0,
    'lesson_id', v_card.lesson_id,
    'due_at', v_card.due_at,
    'status', v_card.status
  );
end;
$$;

create or replace function public.record_cyro_revision_review(
  p_lesson_id text,
  p_rating text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_card public.cyro_revision_cards%rowtype;
  v_now timestamptz := now();
  v_interval integer;
  v_ease numeric(3,2);
  v_repetitions integer;
  v_lapses integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$'
     or p_rating is null or p_rating not in ('again', 'hard', 'good', 'easy') then
    raise exception 'A valid lesson and revision rating are required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-revision:' || p_lesson_id, 0)
  );

  select * into v_card
  from public.cyro_revision_cards
  where user_id = v_user_id and lesson_id = p_lesson_id
  for update;

  if not found then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;
  if v_card.status <> 'active' then
    raise exception 'Resume this revision card before reviewing it' using errcode = 'P0001';
  end if;
  if v_card.due_at > v_now then
    raise exception 'This revision is not due yet' using errcode = 'P0001';
  end if;

  v_interval := v_card.interval_days;
  v_ease := v_card.ease_factor;
  v_repetitions := v_card.repetitions;
  v_lapses := v_card.lapses;

  if p_rating = 'again' then
    v_interval := 1;
    v_ease := greatest(1.30, v_ease - 0.20);
    v_repetitions := 0;
    v_lapses := v_lapses + 1;
  elsif p_rating = 'hard' then
    v_interval := case
      when v_repetitions = 0 then 1
      when v_repetitions = 1 then 2
      else ceil(v_interval * 1.2)::integer
    end;
    v_ease := greatest(1.30, v_ease - 0.15);
    v_repetitions := v_repetitions + 1;
  elsif p_rating = 'good' then
    v_interval := case
      when v_repetitions = 0 then 1
      when v_repetitions = 1 then 3
      else round(v_interval * v_ease)::integer
    end;
    v_repetitions := v_repetitions + 1;
  else
    v_interval := case
      when v_repetitions = 0 then 3
      when v_repetitions = 1 then 5
      else round(v_interval * (v_ease + 0.30))::integer
    end;
    v_ease := least(3.50, v_ease + 0.15);
    v_repetitions := v_repetitions + 1;
  end if;

  v_interval := least(180, greatest(1, v_interval));

  update public.cyro_revision_cards
  set due_at = v_now + make_interval(days => v_interval),
      interval_days = v_interval,
      ease_factor = v_ease,
      repetitions = v_repetitions,
      lapses = v_lapses,
      last_reviewed_at = v_now,
      last_rating = p_rating,
      updated_at = v_now
  where user_id = v_user_id and lesson_id = p_lesson_id
  returning * into v_card;

  return jsonb_build_object(
    'lesson_id', v_card.lesson_id,
    'rating', v_card.last_rating,
    'interval_days', v_card.interval_days,
    'due_at', v_card.due_at,
    'repetitions', v_card.repetitions,
    'lapses', v_card.lapses
  );
end;
$$;

create or replace function public.set_cyro_revision_paused(
  p_lesson_id text,
  p_paused boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_card public.cyro_revision_cards%rowtype;
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$' or p_paused is null then
    raise exception 'A valid lesson and pause setting are required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-revision:' || p_lesson_id, 0)
  );

  update public.cyro_revision_cards
  set status = case when p_paused then 'paused' else 'active' end,
      due_at = case
        when not p_paused and due_at < v_now then v_now
        else due_at
      end,
      updated_at = v_now
  where user_id = v_user_id and lesson_id = p_lesson_id
  returning * into v_card;

  if not found then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'lesson_id', v_card.lesson_id,
    'status', v_card.status,
    'due_at', v_card.due_at
  );
end;
$$;

create or replace function public.remove_cyro_revision(p_lesson_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_deleted integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$' then
    raise exception 'A valid lesson is required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-revision:' || p_lesson_id, 0)
  );

  delete from public.cyro_revision_cards
  where user_id = v_user_id and lesson_id = p_lesson_id;
  get diagnostics v_deleted = row_count;

  if v_deleted = 0 then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object('removed', true, 'lesson_id', p_lesson_id);
end;
$$;

revoke all on function public.add_cyro_revision(text) from public, anon;
revoke all on function public.record_cyro_revision_review(text, text) from public, anon;
revoke all on function public.set_cyro_revision_paused(text, boolean) from public, anon;
revoke all on function public.remove_cyro_revision(text) from public, anon;

grant execute on function public.add_cyro_revision(text) to authenticated;
grant execute on function public.record_cyro_revision_review(text, text) to authenticated;
grant execute on function public.set_cyro_revision_paused(text, boolean) to authenticated;
grant execute on function public.remove_cyro_revision(text) to authenticated;

comment on table public.cyro_revision_cards is
  'Private learner-selected Academy revision queue with a bounded, SM-2-inspired due-date schedule. Ratings describe recall during one review, not mastery.';
comment on function public.add_cyro_revision(text) is
  'Adds only an active catalogue lesson the authenticated learner has already completed. The initial review is due in one day.';
comment on function public.record_cyro_revision_review(text, text) is
  'Records a learner-selected recall rating and calculates the next interval server-side, bounded to 180 days.';
comment on function public.set_cyro_revision_paused(text, boolean) is
  'Pauses or resumes an account-owned revision card without changing its learning history.';
comment on function public.remove_cyro_revision(text) is
  'Removes only the authenticated learner revision card for the specified completed Academy lesson.';

     or p_rating is null or p_rating not in ('again', 'hard', 'good', 'easy') then
    raise exception 'A valid lesson and revision rating are required' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(v_user_id::text || ':cyro-revision:' || p_lesson_id, 0)
  );

  select * into v_card
  from public.cyro_revision_cards
  where user_id = v_user_id and lesson_id = p_lesson_id
  for update;

  if not found then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;
  if v_card.status <> 'active' then
    raise exception 'Resume this revision card before reviewing it' using errcode = 'P0001';
  end if;
  if v_card.due_at > v_now then
    raise exception 'This revision is not due yet' using errcode = 'P0001';
  end if;

  v_interval := v_card.interval_days;
  v_ease := v_card.ease_factor;
  v_repetitions := v_card.repetitions;
  v_lapses := v_card.lapses;

  if p_rating = 'again' then
    v_interval := 1;
    v_ease := greatest(1.30, v_ease - 0.20);
    v_repetitions := 0;
    v_lapses := v_lapses + 1;
  elsif p_rating = 'hard' then
    v_interval := case
      when v_repetitions = 0 then 1
      when v_repetitions = 1 then 2
      else ceil(v_interval * 1.2)::integer
    end;
    v_ease := greatest(1.30, v_ease - 0.15);
    v_repetitions := v_repetitions + 1;
  elsif p_rating = 'good' then
    v_interval := case
      when v_repetitions = 0 then 1
      when v_repetitions = 1 then 3
      else round(v_interval * v_ease)::integer
    end;
    v_repetitions := v_repetitions + 1;
  else
    v_interval := case
      when v_repetitions = 0 then 3
      when v_repetitions = 1 then 5
      else round(v_interval * (v_ease + 0.30))::integer
    end;
    v_ease := least(3.50, v_ease + 0.15);
    v_repetitions := v_repetitions + 1;
  end if;

  v_interval := least(180, greatest(1, v_interval));

  update public.cyro_revision_cards
  set due_at = v_now + make_interval(days => v_interval),
      interval_days = v_interval,
      ease_factor = v_ease,
      repetitions = v_repetitions,
      lapses = v_lapses,
      last_reviewed_at = v_now,
      last_rating = p_rating,
      updated_at = v_now
  where user_id = v_user_id and lesson_id = p_lesson_id
  returning * into v_card;

  return jsonb_build_object(
    'lesson_id', v_card.lesson_id,
    'rating', v_card.last_rating,
    'interval_days', v_card.interval_days,
    'due_at', v_card.due_at,
    'repetitions', v_card.repetitions,
    'lapses', v_card.lapses
  );
end;
$$;

create or replace function public.set_cyro_revision_paused(
  p_lesson_id text,
  p_paused boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_card public.cyro_revision_cards%rowtype;
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$' or p_paused is null then
    raise exception 'A valid lesson and pause setting are required' using errcode = '22023';
  end if;

  update public.cyro_revision_cards
  set status = case when p_paused then 'paused' else 'active' end,
      due_at = case
        when not p_paused and due_at < v_now then v_now
        else due_at
      end,
      updated_at = v_now
  where user_id = v_user_id and lesson_id = p_lesson_id
  returning * into v_card;

  if not found then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'lesson_id', v_card.lesson_id,
    'status', v_card.status,
    'due_at', v_card.due_at
  );
end;
$$;

create or replace function public.remove_cyro_revision(p_lesson_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_deleted integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_lesson_id is null or length(p_lesson_id) > 128
     or p_lesson_id !~ '^[a-z0-9-]+$' then
    raise exception 'A valid lesson is required' using errcode = '22023';
  end if;

  delete from public.cyro_revision_cards
  where user_id = v_user_id and lesson_id = p_lesson_id;
  get diagnostics v_deleted = row_count;

  if v_deleted = 0 then
    raise exception 'Revision card not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object('removed', true, 'lesson_id', p_lesson_id);
end;
$$;

revoke all on function public.add_cyro_revision(text) from public, anon;
revoke all on function public.record_cyro_revision_review(text, text) from public, anon;
revoke all on function public.set_cyro_revision_paused(text, boolean) from public, anon;
revoke all on function public.remove_cyro_revision(text) from public, anon;

grant execute on function public.add_cyro_revision(text) to authenticated;
grant execute on function public.record_cyro_revision_review(text, text) to authenticated;
grant execute on function public.set_cyro_revision_paused(text, boolean) to authenticated;
grant execute on function public.remove_cyro_revision(text) to authenticated;

comment on table public.cyro_revision_cards is
  'Private learner-selected Academy revision queue with a bounded, SM-2-inspired due-date schedule. Ratings describe recall during one review, not mastery.';
comment on function public.add_cyro_revision(text) is
  'Adds only an active catalogue lesson the authenticated learner has already completed. The initial review is due in one day.';
comment on function public.record_cyro_revision_review(text, text) is
  'Records a learner-selected recall rating and calculates the next interval server-side, bounded to 180 days.';
comment on function public.set_cyro_revision_paused(text, boolean) is
  'Pauses or resumes an account-owned revision card without changing its learning history.';
comment on function public.remove_cyro_revision(text) is
  'Removes only the authenticated learner revision card for the specified completed Academy lesson.';
