-- Phase 102: Sentinel / Phantom / Rogue faction identity, fair contribution scoring.
create table if not exists public.faction_seasons(
 id uuid primary key default gen_random_uuid(),
 season_number integer not null unique,
 title text not null,
 starts_at timestamptz not null,
 enrollment_closes_at timestamptz not null,
 ends_at timestamptz not null,
 status text not null default 'scheduled' check(status in ('scheduled','active','completed')),
 created_at timestamptz not null default now(),
 check(starts_at<enrollment_closes_at and enrollment_closes_at<ends_at)
);
create table if not exists public.faction_memberships(
 season_id uuid not null references public.faction_seasons(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 faction text not null check(faction in ('sentinel','phantom','rogue')),
 joined_at timestamptz not null default now(),
 primary key(season_id,user_id)
);
create index if not exists faction_memberships_faction_idx on public.faction_memberships(season_id,faction);
create table if not exists public.faction_contributions(
 id uuid primary key default gen_random_uuid(),
 season_id uuid not null references public.faction_seasons(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 faction text not null check(faction in ('sentinel','phantom','rogue')),
 event_type text not null check(event_type in ('academy_lesson_complete','challenge_solve','battle_result')),
 reference_id uuid not null,
 base_points integer not null check(base_points>0),
 multiplier numeric(4,2) not null default 1.00 check(multiplier between 1.00 and 1.25),
 awarded_points integer generated always as (round(base_points*multiplier)::integer) stored,
 created_at timestamptz not null default now(),
 unique(user_id,event_type,reference_id)
);
create index if not exists faction_contributions_season_faction_idx on public.faction_contributions(season_id,faction);
create index if not exists faction_contributions_user_idx on public.faction_contributions(season_id,user_id);

alter table public.faction_seasons enable row level security;
alter table public.faction_memberships enable row level security;
alter table public.faction_contributions enable row level security;
create policy faction_seasons_read on public.faction_seasons for select to anon,authenticated using(status in ('active','completed'));
create policy faction_memberships_read_own on public.faction_memberships for select to authenticated using(user_id=auth.uid());
create policy faction_contributions_read_own on public.faction_contributions for select to authenticated using(user_id=auth.uid());
revoke all on public.faction_seasons,public.faction_memberships,public.faction_contributions from anon,authenticated;
grant select on public.faction_seasons to anon,authenticated;
grant select on public.faction_memberships,public.faction_contributions to authenticated;

insert into public.faction_seasons(season_number,title,starts_at,enrollment_closes_at,ends_at,status)
values(1,'Echoes of the Divide',now(),now()+interval '72 hours',now()+interval '28 days','active')
on conflict(season_number) do nothing;

create or replace function public.choose_faction(p_faction text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_season public.faction_seasons%rowtype;v_existing public.faction_memberships%rowtype;v_counts jsonb;
begin
 if v_user is null then raise exception 'Sign in to choose a path' using errcode='28000';end if;
 if p_faction is null or p_faction not in ('sentinel','phantom','rogue') then raise exception 'Choose Sentinel, Phantom or Rogue' using errcode='22023';end if;
 select * into v_season from public.faction_seasons where status='active' and now()<ends_at order by season_number desc limit 1;
 if not found then raise exception 'Faction enrollment is between seasons. Please return when the next season opens.' using errcode='P0001';end if;
 select * into v_existing from public.faction_memberships where season_id=v_season.id and user_id=v_user for update;
 if found then
  if v_existing.faction=p_faction then return jsonb_build_object('ok',true,'faction',p_faction,'changed',false);end if;
  if now()>v_season.enrollment_closes_at then raise exception 'Your faction is locked for this season. You can choose another path when the next season opens.' using errcode='P0001';end if;
  update public.faction_memberships set faction=p_faction,joined_at=now() where season_id=v_season.id and user_id=v_user;
 else
  insert into public.faction_memberships(season_id,user_id,faction) values(v_season.id,v_user,p_faction);
 end if;
 return jsonb_build_object('ok',true,'faction',p_faction,'season',v_season.season_number,'changed',true);
end;$$;

create or replace function public.get_faction_status()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_season public.faction_seasons%rowtype;v_result jsonb;
begin
 select * into v_season from public.faction_seasons where status='active' and now()<ends_at order by season_number desc limit 1;
 if not found then return jsonb_build_object('season',null,'membership',null,'factions','[]'::jsonb);end if;
 select jsonb_build_object(
  'season',jsonb_build_object('number',v_season.season_number,'title',v_season.title,'starts_at',v_season.starts_at,'enrollment_closes_at',v_season.enrollment_closes_at,'ends_at',v_season.ends_at),
  'membership',(select jsonb_build_object('faction',m.faction,'joined_at',m.joined_at) from public.faction_memberships m where m.season_id=v_season.id and m.user_id=v_user),
  'factions',(select coalesce(jsonb_agg(jsonb_build_object('faction',f.faction,'members',f.members,'score',f.score,'multiplier',f.multiplier) order by f.faction),'[]'::jsonb) from (
   select m.faction,count(distinct m.user_id)::integer members,coalesce(sum(c.awarded_points),0)::bigint score,
    case when count(distinct m.user_id)=0 then 1.00
     else least(1.25,1.00+greatest(0, (select count(*) from public.faction_memberships allm where allm.season_id=v_season.id and allm.faction in ('sentinel','phantom') and allm.faction<>m.faction)-count(distinct m.user_id))::numeric/greatest(1,(select count(*) from public.faction_memberships allm where allm.season_id=v_season.id and allm.faction<>m.faction))*0.25) end multiplier
   from public.faction_memberships m left join public.faction_contributions c on c.season_id=m.season_id and c.user_id=m.user_id
   where m.season_id=v_season.id group by m.faction
  ) f)
 ) into v_result;
 return v_result;
end;$$;

create or replace function public.award_faction_contribution(p_user_id uuid,p_event_type text,p_reference_id uuid,p_base_points integer)
returns void language plpgsql security definer set search_path=public as $$
declare v_season public.faction_seasons%rowtype;v_faction text;v_own integer;v_other integer;v_multiplier numeric(4,2);
begin
 if p_user_id is null or p_event_type not in ('academy_lesson_complete','challenge_solve','battle_result') or p_base_points<=0 then return;end if;
 select * into v_season from public.faction_seasons where status='active' and now()<ends_at order by season_number desc limit 1;
 if not found then return;end if;
 select faction into v_faction from public.faction_memberships where season_id=v_season.id and user_id=p_user_id;
 if v_faction is null or v_faction='rogue' then return;end if;
 select count(*) into v_own from public.faction_memberships where season_id=v_season.id and faction=v_faction;
 select count(*) into v_other from public.faction_memberships where season_id=v_season.id and faction<>v_faction and faction<>'rogue';
 -- A member of the smaller active faction receives up to 25% extra faction and seasonal personal-rank credit.
 v_multiplier:=case when v_own=0 then 1.00 else least(1.25,1.00+greatest(0,v_other-v_own)::numeric/greatest(1,v_other)*0.25) end;
 insert into public.faction_contributions(season_id,user_id,faction,event_type,reference_id,base_points,multiplier)
 values(v_season.id,p_user_id,v_faction,p_event_type,p_reference_id,p_base_points,v_multiplier)
 on conflict(user_id,event_type,reference_id) do nothing;
end;$$;

create or replace function public.handle_faction_xp_contribution()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.event_type in ('academy_lesson_complete','challenge_solve','battle_result') then
  perform public.award_faction_contribution(new.user_id,new.event_type,new.reference_id,greatest(1,new.points));
 end if;
 return new;
end;$$;
drop trigger if exists xp_ledger_faction_contribution on public.xp_ledger;
create trigger xp_ledger_faction_contribution after insert on public.xp_ledger for each row execute function public.handle_faction_xp_contribution();

create or replace function public.get_faction_leaderboard(p_limit integer default 50)
returns table(position integer,faction text,members bigint,base_score bigint,bonus_score bigint,total_score bigint)
language sql stable security definer set search_path=public as $$
 with counts as(select faction,count(*)::bigint members from public.faction_memberships m join public.faction_seasons s on s.id=m.season_id where s.status='active' and s.ends_at>now() group by faction),
 scores as(select faction,coalesce(sum(base_points),0)::bigint base_score,coalesce(sum(awarded_points-base_points),0)::bigint bonus_score,coalesce(sum(awarded_points),0)::bigint total_score from public.faction_contributions c join public.faction_seasons s on s.id=c.season_id where s.status='active' and s.ends_at>now() group by faction),
 combined as(select c.faction,c.members,coalesce(s.base_score,0) base_score,coalesce(s.bonus_score,0) bonus_score,coalesce(s.total_score,0) total_score from counts c left join scores s using(faction) where c.faction in ('sentinel','phantom'))
 select row_number() over(order by total_score desc)::integer,faction,members,base_score,bonus_score,total_score from combined order by total_score desc limit least(greatest(coalesce(p_limit,50),1),100);
$$;

revoke all on function public.choose_faction(text) from public,anon;
revoke all on function public.get_faction_status() from public,anon;
revoke all on function public.award_faction_contribution(uuid,text,uuid,integer) from public,anon,authenticated;
revoke all on function public.handle_faction_xp_contribution() from public,anon,authenticated;
revoke all on function public.get_faction_leaderboard(integer) from public;
grant execute on function public.choose_faction(text) to authenticated;
grant execute on function public.get_faction_status() to authenticated;
grant execute on function public.get_faction_leaderboard(integer) to anon,authenticated;

comment on table public.faction_contributions is 'Append-only seasonal faction contribution ledger; underdog multiplier is snapshotted per earning event and contributes to the member seasonal faction rank.';

create or replace function public.get_faction_personal_leaderboard(p_limit integer default 50)
returns table(position integer,username text,display_name text,faction text,base_points bigint,bonus_points bigint,seasonal_points bigint)
language sql stable security definer set search_path=public as $$
 with current_season as(select id from public.faction_seasons where status='active' and now()<ends_at order by season_number desc limit 1),
 totals as(
  select c.user_id,c.faction,sum(c.base_points)::bigint base_points,
   sum(c.awarded_points-c.base_points)::bigint bonus_points,sum(c.awarded_points)::bigint seasonal_points
  from public.faction_contributions c join current_season s on s.id=c.season_id
  group by c.user_id,c.faction
 )
 select row_number() over(order by t.seasonal_points desc,t.base_points desc)::integer,
  p.username,p.display_name,t.faction,t.base_points,t.bonus_points,t.seasonal_points
 from totals t join public.profiles p on p.id=t.user_id
 where p.show_on_leaderboard=true
 order by t.seasonal_points desc,t.base_points desc
 limit least(greatest(coalesce(p_limit,50),1),100);
$$;
revoke all on function public.get_faction_personal_leaderboard(integer) from public;
grant execute on function public.get_faction_personal_leaderboard(integer) to anon,authenticated;
comment on function public.get_faction_personal_leaderboard(integer) is 'Seasonal personal faction contribution rank, including underdog bonus points; separate from permanent raw learning XP.';
