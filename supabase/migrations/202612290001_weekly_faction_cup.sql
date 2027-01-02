-- Side competition. No writes to permanent XP or the faction ledger.
begin;
create index if not exists faction_cup_solves on public.faction_contributions(season_id,created_at,faction,user_id)
 where event_type='challenge_solve';
create or replace function public.weekly_faction_cup()
returns table(week_no integer, ends_at timestamptz, division text, contributors bigint, cup_points bigint)
language sql stable security definer set search_path=pg_catalog as $$
 with active as (
 select s.id,s.starts_at,s.ends_at, floor(extract(epoch from (now()-s.starts_at))/604800)::int as w
 from public.faction_seasons s where s.status='active' and s.starts_at<=now() and now()<s.ends_at
 and auth.uid() is not null order by s.season_number desc limit 1
 ), scores as (
 select c.faction,c.user_id,least(count(distinct c.reference_id),3) as pts
 from active a join public.faction_contributions c on c.season_id=a.id
 where c.event_type='challenge_solve' and c.faction in ('sentinel','phantom')
 and c.created_at>=a.starts_at+a.w*interval '168 hours' and c.created_at<=now()
 group by c.faction,c.user_id
 )
 select a.w+1,least(a.ends_at,a.starts_at+(a.w+1)*interval '168 hours'),d.name,
 count(sc.user_id),coalesce(sum(sc.pts),0)::bigint
 from active a cross join (values ('sentinel'),('phantom')) d(name)
 left join scores sc on sc.faction=d.name
 group by a.w,a.starts_at,a.ends_at,d.name order by d.name;
$$;
revoke all on function public.weekly_faction_cup() from public,anon,authenticated;
grant execute on function public.weekly_faction_cup() to authenticated;
commit;
