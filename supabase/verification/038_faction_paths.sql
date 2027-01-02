-- Phase 102 faction system verification.
select tablename,rowsecurity from pg_tables t
join pg_class c on c.relname=t.tablename
join pg_namespace n on n.oid=c.relnamespace and n.nspname='public'
where t.schemaname='public' and t.tablename in ('faction_seasons','faction_memberships','faction_contributions')
order by tablename;
select p.proname,has_function_privilege('anon',p.oid,'execute') anon_exec,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_exec
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('choose_faction','get_faction_status','get_faction_leaderboard','get_faction_personal_leaderboard','award_faction_contribution')
order by p.proname;
select faction,count(*) members from public.faction_memberships m
join public.faction_seasons s on s.id=m.season_id and s.status='active'
group by faction order by faction;
select faction,sum(base_points) base_points,sum(awarded_points-base_points) underdog_bonus,
 sum(awarded_points) total_points
from public.faction_contributions c join public.faction_seasons s on s.id=c.season_id and s.status='active'
group by faction order by faction;
-- Expected: RLS on all three tables; no direct client write grants; authenticated
-- choose/status RPCs; public aggregate leaderboards; no Rogue faction-war score.
