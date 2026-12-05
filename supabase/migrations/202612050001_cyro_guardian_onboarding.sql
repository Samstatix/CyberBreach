-- Persistent personal learning path and first-run onboarding.
-- This is intentionally separate from seasonal faction membership.

alter table public.profiles
  add column if not exists preferred_path text
    check (preferred_path is null or preferred_path in ('sentinel', 'phantom', 'rogue')),
  add column if not exists onboarding_version integer not null default 0
    check (onboarding_version >= 0),
  add column if not exists cyro_intro_seen_at timestamptz,
  add column if not exists onboarding_completed_at timestamptz;

-- Existing learners should not be forced through a new first-run flow.
-- Where a current seasonal faction exists, preserve it as their preferred path.
update public.profiles as profile
set preferred_path = coalesce(
      profile.preferred_path,
      (
        select membership.faction
        from public.faction_memberships as membership
        join public.faction_seasons as season on season.id = membership.season_id
        where membership.user_id = profile.id
        order by season.season_number desc, membership.joined_at desc
        limit 1
      )
    ),
    onboarding_version = greatest(profile.onboarding_version, 1),
    onboarding_completed_at = coalesce(profile.onboarding_completed_at, profile.updated_at, profile.created_at, now()),
    cyro_intro_seen_at = coalesce(profile.cyro_intro_seen_at, profile.updated_at, profile.created_at, now())
where profile.onboarding_completed_at is null
   or profile.onboarding_version < 1;

create or replace function public.get_my_onboarding_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_result jsonb;
begin
  if v_user is null then
    raise exception 'Sign in to load your onboarding state' using errcode = '28000';
  end if;

  select jsonb_build_object(
    'preferred_path', profile.preferred_path,
    'onboarding_version', profile.onboarding_version,
    'cyro_intro_seen_at', profile.cyro_intro_seen_at,
    'onboarding_completed_at', profile.onboarding_completed_at
  )
  into v_result
  from public.profiles as profile
  where profile.id = v_user;

  if v_result is null then
    raise exception 'Your learner profile is not ready yet' using errcode = 'P0002';
  end if;

  return v_result;
end;
$$;

create or replace function public.complete_my_onboarding(p_preferred_path text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_result jsonb;
begin
  if v_user is null then
    raise exception 'Sign in to save your learning path' using errcode = '28000';
  end if;

  if p_preferred_path is null
     or p_preferred_path not in ('sentinel', 'phantom', 'rogue') then
    raise exception 'Choose Sentinel, Phantom or Rogue' using errcode = '22023';
  end if;

  update public.profiles
  set preferred_path = p_preferred_path,
      onboarding_version = 1,
      cyro_intro_seen_at = coalesce(cyro_intro_seen_at, now()),
      onboarding_completed_at = now(),
      updated_at = now()
  where id = v_user;

  if not found then
    raise exception 'Your learner profile is not ready yet' using errcode = 'P0002';
  end if;

  select jsonb_build_object(
    'preferred_path', preferred_path,
    'onboarding_version', onboarding_version,
    'cyro_intro_seen_at', cyro_intro_seen_at,
    'onboarding_completed_at', onboarding_completed_at
  )
  into v_result
  from public.profiles
  where id = v_user;

  return v_result;
end;
$$;

revoke all on function public.get_my_onboarding_state() from public, anon;
revoke all on function public.complete_my_onboarding(text) from public, anon;
grant execute on function public.get_my_onboarding_state() to authenticated;
grant execute on function public.complete_my_onboarding(text) to authenticated;

comment on column public.profiles.preferred_path is
  'Persistent personal learning-path preference; separate from seasonal faction competition membership.';
comment on column public.profiles.onboarding_version is
  'Version of the completed first-run onboarding experience.';
comment on function public.complete_my_onboarding(text) is
  'Saves the authenticated learner preferred path and completes CYRO first-run onboarding without changing seasonal competition membership.';
