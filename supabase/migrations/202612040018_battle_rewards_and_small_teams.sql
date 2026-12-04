-- Phase 101 decision refinement: small team formats and balanced learning rewards.
-- Battles are limited to 2–4 students per side. Match results grant modest XP
-- in addition to battle points; battle achievements are synchronized by the
-- existing append-only achievement system.

create or replace function public.finalize_student_battle(p_battle_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
 v_b public.student_battles%rowtype;
 v_one integer;
 v_two integer;
 v_winner smallint;
begin
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'active' or v_b.ends_at>now() then return;end if;
 select coalesce(score,0) into v_one from public.student_battle_sides where battle_id=v_b.id and side_number=1;
 select coalesce(score,0) into v_two from public.student_battle_sides where battle_id=v_b.id and side_number=2;
 v_winner:=case when v_one>v_two then 1 when v_two>v_one then 2 else null end;
 update public.student_battles set status='completed',completed_at=now(),winner_side=v_winner where id=v_b.id;

 -- Balanced reward: participation XP for every player, with a modest victory bonus.
 -- The unique (user_id,event_type,reference_id) key makes the award idempotent.
 insert into public.xp_ledger(user_id,event_type,reference_id,points)
 select bp.user_id,'battle_result',v_b.id,
   case when v_winner is null then 15 when side.side_number=v_winner then 25 else 10 end
 from public.student_battle_participants bp
 join public.student_battle_sides side on side.id=bp.side_id and side.battle_id=bp.battle_id
 where bp.battle_id=v_b.id
 on conflict(user_id,event_type,reference_id) do nothing;
end;$$;

-- Tighten the team-war roster at both invitation and acceptance time.
create or replace function public.create_student_battle(
 p_mode text,p_opponent_username text default null,p_opponent_team_slug text default null,
 p_challenge_slugs text[] default '{}',p_duration_minutes integer default 15
) returns uuid language plpgsql security definer set search_path=public,extensions as $$
declare
 v_user uuid:=auth.uid();v_opponent uuid;v_own_team uuid;v_target_team uuid;v_battle uuid;
 v_side_one uuid;v_side_two uuid;v_name text;v_count integer;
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
  if exists(select 1 from public.student_battles where status in ('pending','active') and ((created_by=v_user and invited_user_id=v_opponent) or (created_by=v_opponent and invited_user_id=v_user))) then
   raise exception 'A pending or active duel already exists between these players' using errcode='23505';
  end if;
 else
  select team_id into v_own_team from public.team_members where user_id=v_user and role='owner';
  if v_own_team is null then raise exception 'Only a team owner can start a team war' using errcode='42501';end if;
  select id into v_target_team from public.teams where slug=lower(trim(coalesce(p_opponent_team_slug,'')));
  if v_target_team is null or v_target_team=v_own_team then raise exception 'Opponent team not found or cannot challenge your own team' using errcode='22023';end if;
  if (select count(*) from (select team_id from public.team_members where team_id in (v_own_team,v_target_team) group by team_id having count(*) between 2 and 4) valid_teams)<>2 then
   raise exception 'Both teams must have between 2 and 4 members for a small-team war' using errcode='22023';
  end if;
  if exists(select 1 from public.student_battles where mode='team_war' and status in ('pending','active') and ((created_by=v_user and invited_team_id=v_target_team) or (invited_team_id=v_own_team and exists(select 1 from public.teams t where t.id=student_battles.invited_team_id and t.owner_id=v_user)))) then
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
declare v_user uuid:=auth.uid();v_b public.student_battles%rowtype;v_one uuid;v_two uuid;
begin
 if v_user is null then raise exception 'Sign in to accept a battle' using errcode='28000';end if;
 select * into v_b from public.student_battles where id=p_battle_id for update;
 if not found or v_b.status<>'pending' then raise exception 'Battle invitation is no longer available' using errcode='P0002';end if;
 select id into v_one from public.student_battle_sides where battle_id=v_b.id and side_number=1;
 select id into v_two from public.student_battle_sides where battle_id=v_b.id and side_number=2;
 if v_b.mode='duel' then
  if v_b.invited_user_id<>v_user then raise exception 'This invitation is for another student' using errcode='42501';end if;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_one,p.id,p.username from public.profiles p where p.id=v_b.created_by on conflict(battle_id,user_id) do nothing;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_two,p.id,p.username from public.profiles p where p.id=v_user on conflict(battle_id,user_id) do nothing;
 else
  if not exists(select 1 from public.teams where id=v_b.invited_team_id and owner_id=v_user) then raise exception 'Only the invited team owner can accept this war' using errcode='42501';end if;
  if (select count(*) from (select team_id from public.team_members where team_id in ((select participant_id from public.student_battle_sides where id=v_one),(select participant_id from public.student_battle_sides where id=v_two)) group by team_id having count(*) between 2 and 4) valid_teams)<>2 then
   raise exception 'Both teams must have between 2 and 4 members for a small-team war' using errcode='22023';
  end if;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_one,p.id,p.username from public.team_members tm join public.profiles p on p.id=tm.user_id
  where tm.team_id=(select participant_id from public.student_battle_sides where id=v_one) on conflict(battle_id,user_id) do nothing;
  insert into public.student_battle_participants(battle_id,side_id,user_id,username_snapshot)
  select v_b.id,v_two,p.id,p.username from public.team_members tm join public.profiles p on p.id=tm.user_id
  where tm.team_id=(select participant_id from public.student_battle_sides where id=v_two) on conflict(battle_id,user_id) do nothing;
 end if;
 update public.student_battles set status='active',started_at=now(),ends_at=now()+make_interval(mins=>duration_minutes) where id=v_b.id;
 return jsonb_build_object('battle_id',v_b.id,'status','active','ends_at',now()+make_interval(mins=>v_b.duration_minutes));
end;$$;

-- Existing progression sync owns achievement unlocks; battle badges live alongside
-- lesson and CTF badges, not in a second reward database.
insert into public.achievement_catalog(slug,title,description,icon) values
 ('first-victory','First Victory','Win your first CyberBreach battle.','trophy'),
 ('five-victories','Battle Veteran','Win five CyberBreach battles.','swords'),
 ('team-operative','Team Operative','Complete three team wars.','users')
on conflict(slug) do update set title=excluded.title,description=excluded.description,icon=excluded.icon;

create or replace function public.sync_user_achievements(p_user_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
 v_lessons integer;v_solves integer;v_total_xp bigint;v_battle_wins integer;v_team_wars integer;
begin
 if p_user_id is null then return;end if;
 select count(*)::integer into v_lessons
 from public.academy_lesson_progress progress
 join public.academy_lesson_catalog lesson on lesson.lesson_id=progress.lesson_id and lesson.is_active=true
 where progress.user_id=p_user_id;
 select count(*)::integer into v_solves from public.challenge_solves where user_id=p_user_id;
 select coalesce(sum(points),0)::bigint into v_total_xp from public.xp_ledger where user_id=p_user_id;
 select count(*)::integer into v_battle_wins
 from public.student_battle_participants bp
 join public.student_battles b on b.id=bp.battle_id and b.status='completed' and b.winner_side is not null
 join public.student_battle_sides side on side.id=bp.side_id and side.battle_id=bp.battle_id
 where bp.user_id=p_user_id and side.side_number=b.winner_side;
 select count(distinct bp.battle_id)::integer into v_team_wars
 from public.student_battle_participants bp
 join public.student_battles b on b.id=bp.battle_id and b.status='completed' and b.mode='team_war'
 where bp.user_id=p_user_id;
 insert into public.user_achievements(user_id,achievement_id)
 select p_user_id,achievement.id from public.achievement_catalog achievement
 where
  (achievement.slug='first-lesson' and v_lessons>=1)
  or (achievement.slug='academy-five' and v_lessons>=5)
  or (achievement.slug='academy-fifteen' and v_lessons>=15)
  or (achievement.slug='first-solve' and v_solves>=1)
  or (achievement.slug='five-solves' and v_solves>=5)
  or (achievement.slug='ten-solves' and v_solves>=10)
  or (achievement.slug='all-rounder' and v_lessons>=5 and v_solves>=3)
  or (achievement.slug='centurion' and v_total_xp>=1000)
  or (achievement.slug='full-clear' and v_solves>=18)
  or (achievement.slug='first-victory' and v_battle_wins>=1)
  or (achievement.slug='five-victories' and v_battle_wins>=5)
  or (achievement.slug='team-operative' and v_team_wars>=3)
 on conflict(user_id,achievement_id) do nothing;
end;$$;

comment on function public.finalize_student_battle(uuid) is
 'Finalizes a timed battle once and awards balanced XP: 25 to winners, 10 to participants on the losing side, and 15 for a draw.';

-- Tactical hybrid UI data: show the learning domain/sector and each player's result XP.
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
  'my_xp_awarded',(select coalesce(points,0) from public.xp_ledger where user_id=v_user and event_type='battle_result' and reference_id=v_b.id),
  'sides',(select coalesce(jsonb_agg(jsonb_build_object('side_number',s.side_number,'participant_type',s.participant_type,'display_name',s.display_name,'score',s.score,
    'members',(select coalesce(jsonb_agg(jsonb_build_object('username',bp.username_snapshot) order by bp.username_snapshot),'[]'::jsonb) from public.student_battle_participants bp where bp.side_id=s.id)
  ) order by s.side_number),'[]'::jsonb) from public.student_battle_sides s where s.battle_id=v_b.id),
  'challenges',(select coalesce(jsonb_agg(jsonb_build_object('slug',bc.slug,'title',bc.title,'points',bc.points,'category',cat.name,'claimed_by_side',(select s.side_number from public.student_battle_solves s where s.battle_id=v_b.id and s.challenge_id=bc.challenge_id)) order by bc.points desc),'[]'::jsonb) from public.student_battle_challenges bc join public.challenges c on c.id=bc.challenge_id join public.challenge_categories cat on cat.id=c.category_id where bc.battle_id=v_b.id),
  'solves',(select coalesce(jsonb_agg(jsonb_build_object('slug',bc.slug,'side_number',s.side_number,'points',s.points,'solved_at',s.solved_at) order by s.solved_at desc),'[]'::jsonb) from public.student_battle_solves s join public.student_battle_challenges bc on bc.challenge_id=s.challenge_id and bc.battle_id=s.battle_id where s.battle_id=v_b.id)
 ) into v_result;
 return v_result;
end;$$;

