-- Phase 126 — CYRO learner-controlled weekly review rhythm.
-- The plan sets a gentle daily review target and preferred study days.
-- It never changes card due dates or prevents an explicit learner override.

create table if not exists public.cyro_revision_rhythm_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_target smallint not null default 5
    check (daily_target in (5, 10, 15)),
  active_days_mask smallint not null default 127
    check (active_days_mask between 1 and 127),
  updated_at timestamptz not null default now()
);

alter table public.cyro_revision_rhythm_preferences enable row level security;

drop policy if exists "cyro_revision_rhythm_read_own"
  on public.cyro_revision_rhythm_preferences;
create policy "cyro_revision_rhythm_read_own"
  on public.cyro_revision_rhythm_preferences
  for select to authenticated
  using (user_id = auth.uid());

revoke all on public.cyro_revision_rhythm_preferences from public, anon, authenticated;
grant select on public.cyro_revision_rhythm_preferences to authenticated;

create or replace function public.save_cyro_revision_rhythm_preferences(
  p_daily_target smallint,
  p_active_days_mask smallint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_saved public.cyro_revision_rhythm_preferences%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_daily_target is null or p_daily_target not in (5, 10, 15)
     or p_active_days_mask is null or p_active_days_mask < 1 or p_active_days_mask > 127 then
    raise exception 'Choose a supported daily target and at least one review day' using errcode = '22023';
  end if;

  insert into public.cyro_revision_rhythm_preferences (
    user_id, daily_target, active_days_mask, updated_at
  ) values (
    v_user_id, p_daily_target, p_active_days_mask, now()
  )
  on conflict (user_id) do update set
    daily_target = excluded.daily_target,
    active_days_mask = excluded.active_days_mask,
    updated_at = excluded.updated_at
  returning * into v_saved;

  return jsonb_build_object(
    'daily_target', v_saved.daily_target,
    'active_days_mask', v_saved.active_days_mask,
    'updated_at', v_saved.updated_at
  );
end;
$$;

revoke all on function public.save_cyro_revision_rhythm_preferences(smallint, smallint) from public, anon;
grant execute on function public.save_cyro_revision_rhythm_preferences(smallint, smallint) to authenticated;

comment on table public.cyro_revision_rhythm_preferences is
  'Learner-selected daily review target and preferred weekdays. These are planning preferences, not hard restrictions or notifications.';
comment on function public.save_cyro_revision_rhythm_preferences(smallint, smallint) is
  'Saves only the authenticated learner daily revision target and Monday-first weekly day mask.';
