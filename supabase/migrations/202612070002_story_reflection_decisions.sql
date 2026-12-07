-- Phase 113: non-graded, account-linked narrative reflections.
-- These choices shape a learner's personal story only. They never award XP or affect faction standings.

create table if not exists public.story_reflection_choice_catalog (
  campaign_id text not null,
  decision_id text not null,
  choice_id text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (decision_id, choice_id),
  unique (campaign_id, decision_id, choice_id)
);

create table if not exists public.story_reflection_decisions (
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id text not null,
  decision_id text not null,
  selected_choice_id text not null,
  revision_count integer not null default 1 check (revision_count > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, decision_id),
  foreign key (campaign_id, decision_id, selected_choice_id)
    references public.story_reflection_choice_catalog(campaign_id, decision_id, choice_id)
);

create table if not exists public.story_reflection_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id text not null,
  decision_id text not null,
  previous_choice_id text,
  selected_choice_id text not null,
  selected_at timestamptz not null default now()
);
create index if not exists story_reflection_events_user_decision_time_idx
  on public.story_reflection_events(user_id, decision_id, selected_at desc);

alter table public.story_reflection_choice_catalog enable row level security;
alter table public.story_reflection_decisions enable row level security;
alter table public.story_reflection_events enable row level security;

drop policy if exists story_reflections_read_own on public.story_reflection_decisions;
create policy story_reflections_read_own on public.story_reflection_decisions
  for select to authenticated using (user_id = auth.uid());
drop policy if exists story_reflection_events_read_own on public.story_reflection_events;
create policy story_reflection_events_read_own on public.story_reflection_events
  for select to authenticated using (user_id = auth.uid());

revoke all on public.story_reflection_choice_catalog, public.story_reflection_decisions,
  public.story_reflection_events from public, anon, authenticated;
grant select on public.story_reflection_decisions, public.story_reflection_events to authenticated;

insert into public.story_reflection_choice_catalog(campaign_id, decision_id, choice_id) values
  ('signal-in-the-noise','sentinel-reflection-01','sentinel-open-review'),
  ('signal-in-the-noise','sentinel-reflection-01','sentinel-preserve-seal'),
  ('signal-in-the-noise','sentinel-reflection-01','sentinel-shared-council'),
  ('glass-protocol','phantom-reflection-01','phantom-publish-evidence'),
  ('glass-protocol','phantom-reflection-01','phantom-sandbox-retest'),
  ('glass-protocol','phantom-reflection-01','phantom-invite-sentinels'),
  ('cloudfall','rogue-reflection-01','rogue-map-signal'),
  ('cloudfall','rogue-reflection-01','rogue-share-discovery'),
  ('cloudfall','rogue-reflection-01','rogue-protect-boundary')
on conflict (decision_id, choice_id) do update set campaign_id = excluded.campaign_id, is_active = true;

create or replace function public.get_my_story_reflections()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_decisions jsonb;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select coalesce(
    jsonb_agg(jsonb_build_object(
      'campaign_id', campaign_id,
      'decision_id', decision_id,
      'selected_choice_id', selected_choice_id,
      'revision_count', revision_count,
      'created_at', created_at,
      'updated_at', updated_at
    ) order by updated_at, decision_id),
    '[]'::jsonb
  )
  into v_decisions
  from public.story_reflection_decisions
  where user_id = v_user;

  return jsonb_build_object('decisions', v_decisions);
end;
$$;

create or replace function public.save_my_story_reflection(
  p_campaign_id text,
  p_decision_id text,
  p_choice_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_previous_choice text;
  v_revision integer;
  v_created boolean := false;
  v_changed boolean := false;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_campaign_id is null or length(p_campaign_id) > 80
     or p_decision_id is null or length(p_decision_id) > 100
     or p_choice_id is null or length(p_choice_id) > 100 then
    raise exception 'A valid story decision is required' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.story_reflection_choice_catalog
    where campaign_id = p_campaign_id and decision_id = p_decision_id
      and choice_id = p_choice_id and is_active
  ) then
    raise exception 'That story choice is not available' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':story-reflection:' || p_decision_id, 0));

  select selected_choice_id, revision_count
    into v_previous_choice, v_revision
  from public.story_reflection_decisions
  where user_id = v_user and decision_id = p_decision_id
  for update;

  if not found then
    insert into public.story_reflection_decisions(user_id, campaign_id, decision_id, selected_choice_id)
    values(v_user, p_campaign_id, p_decision_id, p_choice_id);
    v_revision := 1;
    v_created := true;
    v_changed := true;
  elsif v_previous_choice is distinct from p_choice_id then
    update public.story_reflection_decisions
    set campaign_id = p_campaign_id,
        selected_choice_id = p_choice_id,
        revision_count = revision_count + 1,
        updated_at = now()
    where user_id = v_user and decision_id = p_decision_id
    returning revision_count into v_revision;
    v_changed := true;
  end if;

  if v_changed then
    insert into public.story_reflection_events(
      user_id, campaign_id, decision_id, previous_choice_id, selected_choice_id
    ) values (
      v_user, p_campaign_id, p_decision_id, v_previous_choice, p_choice_id
    );
  end if;

  return jsonb_build_object(
    'campaign_id', p_campaign_id,
    'decision_id', p_decision_id,
    'selected_choice_id', p_choice_id,
    'revision_count', v_revision,
    'created_at', coalesce(
      (select created_at from public.story_reflection_decisions
       where user_id = v_user and decision_id = p_decision_id), now()
    ),
    'updated_at', coalesce(
      (select updated_at from public.story_reflection_decisions
       where user_id = v_user and decision_id = p_decision_id), now()
    ),
    'created', v_created,
    'changed', v_changed,
    'xp_awarded', 0
  );
end;
$$;

revoke all on function public.get_my_story_reflections() from public, anon;
revoke all on function public.save_my_story_reflection(text, text, text) from public, anon;
grant execute on function public.get_my_story_reflections() to authenticated;
grant execute on function public.save_my_story_reflection(text, text, text) to authenticated;

comment on table public.story_reflection_decisions is
  'Current non-graded narrative choices for each learner. These choices do not award XP or affect competitive faction scores.';
comment on table public.story_reflection_events is
  'Append-only history of learner story reflection changes, accessible only to the owning learner.';
