-- CyberBreach Phase 101: server-authoritative 1v1 duels and team wars.
-- All flags, battle scores and results are verified and written by trusted RPCs.
create table if not exists public.student_battles (
 id uuid primary key default gen_random_uuid(),
 mode text not null check (mode in ('duel','team_war')),
 status text not null default 'pending' check (status in ('pending','active','completed','declined','cancelled')),
 created_by uuid not null references auth.users(id) on delete cascade,
 invited_user_id uuid references auth.users(id) on delete cascade,
 invited_team_id uuid references public.teams(id) on delete cascade,
 duration_minutes integer not null check (duration_minutes between 5 and 60),
 started_at timestamptz,
 ends_at timestamptz,
 completed_at timestamptz,
 winner_side smallint check (winner_side in (1,2)),
 created_at timestamptz not null default now(),
 check ((mode='duel' and invited_user_id is not null and invited_team_id is null) or
        (mode='team_war' and invited_team_id is not null and invited_user_id is null)),
 check ((status in ('pending','declined','cancelled') and started_at is null and ends_at is null) or
        (status in ('active','completed') and started_at is not null and ends_at is not null))
);
create table if not exists public.student_battle_sides (
 id uuid primary key default gen_random_uuid(),
 battle_id uuid not null references public.student_battles(id) on delete cascade,
 side_number smallint not null check (side_number in (1,2)),
 participant_type text not null check (participant_type in ('individual','team')),
 participant_id uuid not null,
 display_name text not null,
 score integer not null default 0 check (score>=0),
 unique(battle_id,side_number),
 unique(id,battle_id)
);
create table if not exists public.student_battle_participants (
 battle_id uuid not null references public.student_battles(id) on delete cascade,
 side_id uuid not null,
 user_id uuid not null references auth.users(id) on delete cascade,
 username_snapshot text not null,
 joined_at timestamptz not null default now(),
 primary key(battle_id,user_id),
 foreign key(side_id,battle_id) references public.student_battle_sides(id,battle_id) on delete cascade
);
create table if not exists public.student_battle_challenges (
 battle_id uuid not null references public.student_battles(id) on delete cascade,
 challenge_id uuid not null references public.challenges(id) on delete restrict,
 slug text not null,
 title text not null,
 points integer not null check(points between 1 and 5000),
 primary key(battle_id,challenge_id),
 unique(battle_id,slug)
);
create table if not exists public.student_battle_attempts (
 id uuid primary key default gen_random_uuid(),
 battle_id uuid not null references public.student_battles(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 challenge_id uuid not null references public.challenges(id) on delete cascade,
 is_correct boolean not null,
 submitted_at timestamptz not null default now()
);
create table if not exists public.student_battle_solves (
 battle_id uuid not null references public.student_battles(id) on delete cascade,
 challenge_id uuid not null references public.challenges(id) on delete restrict,
 side_id uuid not null,
 solved_by uuid not null references auth.users(id) on delete cascade,
 points integer not null check(points>0),
 solved_at timestamptz not null default now(),
 primary key(battle_id,challenge_id),
 foreign key(side_id,battle_id) references public.student_battle_sides(id,battle_id) on delete cascade
);
create index if not exists student_battles_pending_user_idx on public.student_battles(invited_user_id,status,created_at desc);
create index if not exists student_battles_pending_team_idx on public.student_battles(invited_team_id,status,created_at desc);
create index if not exists student_battle_participants_user_idx on public.student_battle_participants(user_id,battle_id);
create index if not exists student_battle_solves_battle_idx on public.student_battle_solves(battle_id,solved_at desc);
create index if not exists student_battle_attempts_rate_idx on public.student_battle_attempts(battle_id,user_id,submitted_at desc);

alter table public.student_battles enable row level security;
alter table public.student_battle_sides enable row level security;
alter table public.student_battle_participants enable row level security;
alter table public.student_battle_challenges enable row level security;
alter table public.student_battle_attempts enable row level security;
alter table public.student_battle_solves enable row level security;
revoke all on public.student_battles,public.student_battle_sides,public.student_battle_participants,
 public.student_battle_challenges,public.student_battle_attempts,public.student_battle_solves from anon,authenticated;
grant select on public.student_battles,public.student_battle_sides,public.student_battle_participants,
 public.student_battle_challenges,public.student_battle_solves to authenticated;

create policy student_battles_read_participants on public.student_battles for select to authenticated using (
 created_by=auth.uid() or invited_user_id=auth.uid()
 or exists(select 1 from public.team_members tm where tm.team_id=invited_team_id and tm.user_id=auth.uid())
 or exists(select 1 from public.student_battle_participants bp where bp.battle_id=id and bp.user_id=auth.uid())
);
create policy student_battle_participants_read_self on public.student_battle_participants for select to authenticated using(user_id=auth.uid());
create policy student_battle_sides_read_participants on public.student_battle_sides for select to authenticated using (
 exists(select 1 from public.student_battle_participants bp where bp.battle_id=public.student_battle_sides.battle_id and bp.side_id=public.student_battle_sides.id and bp.user_id=auth.uid())
);
create policy student_battle_challenges_read_participants on public.student_battle_challenges for select to authenticated using (
 exists(select 1 from public.student_battle_participants bp where bp.battle_id=public.student_battle_challenges.battle_id and bp.user_id=auth.uid())
);
create policy student_battle_solves_read_participants on public.student_battle_solves for select to authenticated using (
 exists(select 1 from public.student_battle_participants bp where bp.battle_id=public.student_battle_solves.battle_id and bp.user_id=auth.uid())
);
create policy student_battle_attempts_read_self on public.student_battle_attempts for select to authenticated using(user_id=auth.uid());

create or replace function public.create_student_battle(
 p_mode text,p_opponent_username text default null,p_opponent_team_slug text default null,
 p_challenge_slugs text[] default '{}',p_duration_minutes integer default 15
) returns uuid language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid();v_opponent uuid;v_own_team uuid;v_target_team uuid;v_battle uuid;
 v_side_one uuid;v_side_two uuid;v_name text;v_count integer;v_added integer;
begin
 if v_user is null then raise exception 'Sign in to create a battle' using errcode='28000';end if;
 if p_mode is null or p_mode not in ('duel','team_war') then raise exception 'Choose a duel or team war' using errcode='22023';end if;
 if coalesce(p_duration_minutes,15) not between 5 and 60 then raise exception 'Battle duration must be between 5 and 60 minutes' using errcode='22023';end if;
 if coalesce(array_length(p_challenge_slugs,1),0) not between 3 and 8 then raise exception 'Choose between 3 and 8 challenges' using errcode='22023';end if;
 if (select count(distinct x) from unnest(p_challenge_slugs) x)<>array_length(p_challenge_slugs,1) then raise exception 'Do not select a challenge twice' using errcode='22023';end if;
 select display_name into v_name from public.profiles where id=v_user;
 if p_mode='duel' then
  if nullif(trim(p_opponent_username),'') is null then raise exception 'Enter the opponent username' using errcode='22023';end if;
  select id into v_opponent from public.profiles where username=lower(trim(p_opponent_username));
  if v_opponent is null or v_opponent=v_user then raise exception 'Opponent account not found or cannot challenge yourself' using errcode='22023';end if;
  if exists(select 1 from public.student_battles where status in ('pending','active') and (created_by=v_user and invited_user_id=v_opponent or created_by=v_opponent and invited_user_id=v_user)) then
   raise exception 'A pending or active duel already exists between these players' using errcode='23505';
  end if;
 else
  select team_id into v_own_team from public.team_members where user_id=v_user and role='owner';
  if v_own_team is null then raise exception 'Only a team owner can start a team war' using errcode='42501';end if;
  select id into v_target_team from public.teams where slug=lower(trim(coalesce(p_opponent_team_slug,'')));
  if v_target_team is null or v_target_team=v_own_team then raise exception 'Opponent team not found or cannot challenge your own team' using errcode='22023';end if;
  if (select count(*) from (select team_id from public.team_members where team_id in (v_own_team,v_target_team) group by team_id having count(*) between 2 and 8) valid_teams)<>2 then
   raise exception 'Both teams must have between 2 and 8 members' using errcode='22023';
  end if;
  if exists(select 1 from public.student_battles where mode='team_war' and status in ('pending','active') and
    ((created_by=v_user and invited_team_id=v_target_team) or (invited_team_id=v_own_team and exists(select 1 from public.teams t where t.id=student_battles.invited_team_id and t.owner_id=v_user)))) then
   raise exception 'A pending or active team war already exists between these teams' using errcode='23505';
  end if;
 end if;
 select count(*) into v_count from public.challenges where status='published' and slug=any(p_challenge_slugs);
 if v_count<>array_length(p_challenge_slugs,1) then raise exception 'One or more selected challenges are not published' using errcode='22023';end if;
 insert into public.student_battles(mode,created_by,invited_user_id,invited_team_id,duration_minutes)
 values(p_mode,v_user,v_opponent,v_target_team,coalesce(p_duration_minutes,15)) returning id into v_battle;
 if p_mode='duel' then
  insert into public.student_battle_sides(battle_id,side_number,participant_type,participant_id,display_name)
  values(v_battle,1,'individual',v_user,v_name) returning id into v_side_one;
  select display_name into v_name from public.profiles where id=v_opponent;
  insert into public.student_battle_sides(battle_id,side_number,participant_type,participant_id,display_name)
  values(v_battle,2,'individual',v_opponent,v_name) returning id into v_side_two;
 else
  select name into v_name from public.teams where id=v_own_team;
  insert into public.student_battle_sides(battle_id,side_number,participant_type,participant_id,display_name)
  values(v_battle,1,'team',v_own_team,v_name) returning id into v_side_one;
  select name into v_name from public.teams where id=v_target_team;
  insert into public.student_battle_sides(battle_id,side_number,participant_type,participant_id,display_name)
  values(v_battle,2,'team',v_target_team,v_name) returning id into v_side_two;
 end if;
 insert into public.student_battle_challenges(battle_id,challenge_id,slug,title,points)
 select v_battle,id,slug,title,points from public.challenges where status='published' and slug=any(p_challenge_slugs);
 return v_battle;
end;$$;

create or replace function public.accept_student_battle(p_battle_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_b public.student_battles%rowtype;v_one uuid;v_two uuid;v_n integer;
begin
 if v_user is null then raise exception 'Sign in to accept a battle' using errcode='28000';end if;
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'pending' then raise exception 'Battle invitation is no longer available' using errcode='P0002';end if;
 select id into v_one from public.student_battle_sides where battle_id=p_b.id and side_number=1;
 select id into v_two from public.student_battle_sides where battle_id=p_b.id and side_number=2;
 if v_b.mode='duel' then
  if v_b.invited_user_id<>v_user then raise exception 'This invitation is for another student' using errcode='42501';end if;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_one,p.id,p.username from public.profiles p where p.id=v_b.created_by
  on conflict(battle_id,user_id) do nothing;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_two,p.id,p.username from public.profiles p where p.id=v_user
  on conflict(battle_id,user_id) do nothing;
 else
  if not exists(select 1 from public.teams where id=v_b.invited_team_id and owner_id=v_user) then raise exception 'Only the invited team owner can accept this war' using errcode='42501';end if;
  select count(*) into v_n from public.team_members where team_id in
   ((select participant_id from public.student_battle_sides where id=v_one),(select participant_id from public.student_battle_sides where id=v_two));
  if (select count(*) from (select team_id from public.team_members where team_id in ((select participant_id from public.student_battle_sides where id=v_one),(select participant_id from public.student_battle_sides where id=v_two)) group by team_id having count(*) between 2 and 8) valid_teams)<>2 then raise exception 'Both teams must have between 2 and 8 members' using errcode='22023';end if;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_one,p.id,p.username from public.team_members tm join public.profiles p on p.id=tm.user_id
  where tm.team_id=(select participant_id from public.student_battle_sides where id=v_one)
  on conflict(battle_id,user_id) do nothing;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_two,p.id,p.username from public.team_members tm join public.profiles p on p.id=tm.user_id
  where tm.team_id=(select participant_id from public.student_battle_sides where id=v_two)
  on conflict(battle_id,user_id) do nothing;
 end if;
 update public.student_battles set status='active',started_at=now(),ends_at=now()+make_interval(mins=>duration_minutes) where id=v_b.id;
 return jsonb_build_object('battle_id',v_b.id,'status','active','ends_at',now()+make_interval(mins=>v_b.duration_minutes));
end;$$;

create or replace function public.decline_student_battle(p_battle_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_b public.student_battles%rowtype;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'pending' then raise exception 'Invitation is no longer available' using errcode='P0002';end if;
 if not (v_b.invited_user_id=v_user or exists(select 1 from public.teams where id=v_b.invited_team_id and owner_id=v_user)) then raise exception 'Only the invited opponent can decline' using errcode='42501';end if;
 update public.student_battles set status='declined',completed_at=now() where id=v_b.id;
end;$$;

create or replace function public.finalize_student_battle(p_battle_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_b public.student_battles%rowtype;v_one integer;v_two integer;
begin
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'active' or v_b.ends_at>now() then return;end if;
 select coalesce(score,0) into v_one from public.student_battle_sides where battle_id=v_b.id and side_number=1;
 select coalesce(score,0) into v_two from public.student_battle_sides where battle_id=v_b.id and side_number=2;
 update public.student_battles set status='completed',completed_at=now(),
 winner_side=case when v_one>v_two then 1 when v_two>v_one then 2 else null end where id=v_b.id;
end;$$;

create or replace function public.submit_student_battle_flag(p_battle_id uuid,p_challenge_slug text,p_flag text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid();v_b public.student_battles%rowtype;v_ch record;v_side uuid;v_hash text;v_count integer;v_inserted integer;v_xp integer:=0;
begin
 if v_user is null then raise exception 'Sign in to submit a battle flag' using errcode='28000';end if;
 if p_flag is null or length(btrim(p_flag)) not between 1 and 256 then raise exception 'Flag must contain 1 to 256 characters' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_battle_id::text||':'||coalesce(p_challenge_slug,''),0));
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'active' or v_b.ends_at<=now() then raise exception 'This battle is not accepting submissions' using errcode='P0001';end if;
 select side_id into v_side from public.student_battle_participants where battle_id=v_b.id and user_id=v_user;
 if v_side is null then raise exception 'You are not a participant in this battle' using errcode='42501';end if;
 select bc.challenge_id,bc.points,bc.slug,s.flag_hash into v_ch
 from public.student_battle_challenges bc join public.challenge_secrets s on s.challenge_id=bc.challenge_id and s.is_active
 where bc.battle_id=v_b.id and bc.slug=p_challenge_slug
 order by s.release_version desc limit 1;
 if not found then raise exception 'Challenge is not part of this battle' using errcode='P0002';end if;
 select count(*) into v_count from public.student_battle_attempts where battle_id=v_b.id and user_id=v_user and submitted_at>now()-interval '1 minute';
 if v_count>=10 then raise exception 'Too many attempts. Wait a minute and try again.' using errcode='P0001';end if;
 insert into public.student_battle_attempts(battle_id,user_id,challenge_id,is_correct)
 values(v_b.id,v_user,v_ch.challenge_id,encode(digest(convert_to(btrim(p_flag),'UTF8'),'sha256'),'hex')=v_ch.flag_hash);
 if encode(digest(convert_to(btrim(p_flag),'UTF8'),'sha256'),'hex')<>v_ch.flag_hash then
  return jsonb_build_object('correct',false,'battle_points_awarded',0,'global_xp_awarded',0,'message','Not quite. Review the evidence and try again.');
 end if;
 insert into public.student_battle_solves(battle_id,challenge_id,side_id,solved_by,points)
 values(v_b.id,v_ch.challenge_id,v_side,v_user,v_ch.points) on conflict(battle_id,challenge_id) do nothing;
 get diagnostics v_inserted=row_count;
 if v_inserted=0 then return jsonb_build_object('correct',true,'already_solved',true,'battle_points_awarded',0,'global_xp_awarded',0,'message','This challenge has already been claimed in this battle.');end if;
 update public.student_battle_sides set score=score+v_ch.points where id=v_side;
 insert into public.challenge_solves(user_id,challenge_id) values(v_user,v_ch.challenge_id) on conflict do nothing;
 get diagnostics v_inserted=row_count;
 if v_inserted=1 then
  insert into public.xp_ledger(user_id,event_type,reference_id,points) values(v_user,'challenge_solve',v_ch.challenge_id,v_ch.points) on conflict do nothing;
  v_xp:=v_ch.points;
 end if;
 return jsonb_build_object('correct',true,'already_solved',false,'battle_points_awarded',v_ch.points,'global_xp_awarded',v_xp,'message','Flag accepted. Your side claimed the challenge.');
end;$$;

create or replace function public.get_my_student_battles(p_limit integer default 30)
returns table(battle_id uuid,mode text,status text,created_at timestamptz,started_at timestamptz,ends_at timestamptz,
 side_one_name text,side_two_name text,side_one_score integer,side_two_score integer,my_side smallint,winner_side smallint,created_by uuid,can_respond boolean)
language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 for v_id in select id from public.student_battles where status='active' and ends_at<=now()
  and exists(select 1 from public.student_battle_participants where battle_id=id and user_id=v_user) loop
  perform public.finalize_student_battle(v_id);
 end loop;
 return query
 select b.id,b.mode,b.status,b.created_at,b.started_at,b.ends_at,
  s1.display_name,s2.display_name,s1.score,s2.score,my_side.side_number,b.winner_side,b.created_by,
  (b.invited_user_id=v_user or exists(select 1 from public.teams t where t.id=b.invited_team_id and t.owner_id=v_user))
 from public.student_battles b
 left join public.student_battle_sides s1 on s1.battle_id=b.id and s1.side_number=1
 left join public.student_battle_sides s2 on s2.battle_id=b.id and s2.side_number=2
 left join public.student_battle_participants bp on bp.battle_id=b.id and bp.user_id=v_user
 left join public.student_battle_sides my_side on my_side.id=bp.side_id
 where b.created_by=v_user or b.invited_user_id=v_user
  or exists(select 1 from public.team_members tm where tm.team_id=b.invited_team_id and tm.user_id=v_user)
  or bp.user_id=v_user
 order by case b.status when 'active' then 1 when 'pending' then 2 else 3 end,b.created_at desc
 limit least(greatest(coalesce(p_limit,30),1),100);
end;$$;

create or replace function public.get_student_battle_snapshot(p_battle_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid();v_b public.student_battles%rowtype;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select * into v_b from public.student_battles where id=p_battle_id;
 if not found then raise exception 'Battle not found' using errcode='P0002';end if;
 if not (v_b.created_by=v_user or v_b.invited_user_id=v_user
  or exists(select 1 from public.team_members where team_id=v_b.invited_team_id and user_id=v_user)
  or exists(select 1 from public.student_battle_participants where battle_id=v_b.id and user_id=v_user)) then
  raise exception 'You cannot view this battle' using errcode='42501';
 end if;
 if v_b.status='active' and v_b.ends_at<=now() then perform public.finalize_student_battle(v_b.id);select * into v_b from public.student_battles where id=v_b.id;end if;
 select jsonb_build_object(
  'battle_id',v_b.id,'mode',v_b.mode,'status',v_b.status,'created_at',v_b.created_at,'started_at',v_b.started_at,'ends_at',v_b.ends_at,'winner_side',v_b.winner_side,
  'my_side',(select side_number from public.student_battle_participants bp join public.student_battle_sides s on s.id=bp.side_id where bp.battle_id=v_b.id and bp.user_id=v_user limit 1),
  'sides',(select coalesce(jsonb_agg(jsonb_build_object('side_number',s.side_number,'participant_type',s.participant_type,'display_name',s.display_name,'score',s.score,
    'members',(select coalesce(jsonb_agg(jsonb_build_object('username',bp.username_snapshot) order by bp.username_snapshot),'[]'::jsonb) from public.student_battle_participants bp where bp.side_id=s.id)
  ) order by s.side_number),'[]'::jsonb) from public.student_battle_sides s where s.battle_id=v_b.id),
  'challenges',(select coalesce(jsonb_agg(jsonb_build_object('slug',bc.slug,'title',bc.title,'points',bc.points,'claimed_by_side',(select s.side_number from public.student_battle_solves s where s.battle_id=v_b.id and s.challenge_id=bc.challenge_id)) order by bc.points desc),'[]'::jsonb) from public.student_battle_challenges bc where bc.battle_id=v_b.id),
  'solves',(select coalesce(jsonb_agg(jsonb_build_object('slug',bc.slug,'side_number',s.side_number,'points',s.points,'solved_at',s.solved_at) order by s.solved_at desc),'[]'::jsonb) from public.student_battle_solves s join public.student_battle_challenges bc on bc.challenge_id=s.challenge_id and bc.battle_id=s.battle_id where s.battle_id=v_b.id)
 ) into v_result;
 return v_result;
end;$$;

create or replace function public.get_student_battle_leaderboard(p_mode text default 'duel',p_limit integer default 25)
returns table(position integer,competitor_type text,competitor_name text,username text,wins bigint,losses bigint,draws bigint,battles bigint,battle_points bigint)
language sql stable security definer set search_path=public as $$
 with results as (
  select b.mode,s.participant_type,s.participant_id,s.display_name,s.score,
   case when b.winner_side=s.side_number then 'win' when b.winner_side is null then 'draw' else 'loss' end as outcome
  from public.student_battles b join public.student_battle_sides s on s.battle_id=b.id
  where b.status='completed' and b.mode=p_mode
 ), individual as (
  select 'individual'::text as kind,p.display_name,p.username,
   count(*) filter(where r.outcome='win')::bigint wins,count(*) filter(where r.outcome='loss')::bigint losses,
   count(*) filter(where r.outcome='draw')::bigint draws,count(*)::bigint battles,coalesce(sum(r.score),0)::bigint points
  from results r join public.profiles p on p.id=r.participant_id
  where p_mode='duel' and r.participant_type='individual' and p.show_on_leaderboard
  group by p.id,p.display_name,p.username
 ), teams as (
  select 'team'::text as kind,t.name,null::text as username,
   count(*) filter(where r.outcome='win')::bigint wins,count(*) filter(where r.outcome='loss')::bigint losses,
   count(*) filter(where r.outcome='draw')::bigint draws,count(*)::bigint battles,coalesce(sum(r.score),0)::bigint points
  from results r join public.teams t on t.id=r.participant_id
  where p_mode='team_war' and r.participant_type='team' and t.is_public
  group by t.id,t.name
 ), combined as (select * from individual union all select * from teams)
 select row_number() over(order by wins desc,points desc,draws desc,battles desc)::integer,kind,display_name,username,wins,losses,draws,battles,points
 from combined order by wins desc,points desc,draws desc,battles desc limit least(greatest(coalesce(p_limit,25),1),100);
$$;

do $$ begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') then
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='student_battles') then
   alter publication supabase_realtime add table public.student_battles;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='student_battle_solves') then
   alter publication supabase_realtime add table public.student_battle_solves;
  end if;
 end if;
end $$;

revoke all on function public.create_student_battle(text,text,text,text[],integer) from public,anon;
revoke all on function public.accept_student_battle(uuid) from public,anon;
revoke all on function public.decline_student_battle(uuid) from public,anon;
revoke all on function public.finalize_student_battle(uuid) from public,anon,authenticated;
revoke all on function public.submit_student_battle_flag(uuid,text,text) from public,anon;
revoke all on function public.get_my_student_battles(integer) from public,anon;
revoke all on function public.get_student_battle_snapshot(uuid) from public,anon;
revoke all on function public.get_student_battle_leaderboard(text,integer) from public;
grant execute on function public.create_student_battle(text,text,text,text[],integer) to authenticated;
grant execute on function public.accept_student_battle(uuid) to authenticated;
grant execute on function public.decline_student_battle(uuid) to authenticated;
grant execute on function public.submit_student_battle_flag(uuid,text,text) to authenticated;
grant execute on function public.get_my_student_battles(integer) to authenticated;
grant execute on function public.get_student_battle_snapshot(uuid) to authenticated;
grant execute on function public.get_student_battle_leaderboard(text,integer) to anon,authenticated;

comment on table public.student_battles is 'Timed 1v1 and team-vs-team CTF battles; invitations and results are server-authoritative.';
comment on table public.student_battle_solves is 'One verified claim per challenge per battle; the first side to solve earns the battle points.';
comment on function public.submit_student_battle_flag(uuid,text,text) is 'Verifies flags, rate-limits attempts, awards battle score atomically and grants global CTF XP only for a first-ever solve.';
comment on function public.get_student_battle_leaderboard(text,integer) is 'Public battle rankings include only individuals and teams that opted into public visibility.';
