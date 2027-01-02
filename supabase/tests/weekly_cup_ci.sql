-- CI-only fixtures in the empty validation database
create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;
create table public.faction_seasons(id int,season_number int,starts_at timestamptz,ends_at timestamptz,status text);
create table public.faction_contributions(season_id int,created_at timestamptz,faction text,user_id int,event_type text,reference_id int);
\ir ../migrations/202612290001_weekly_faction_cup.sql
insert into public.faction_seasons values (1,1,now()-interval '8 days',now()+interval '20 days','active');
insert into public.faction_contributions select 1,now(),'phantom',1,'challenge_solve',i from generate_series(1,5) i;
insert into public.faction_contributions values
(1,now(),'phantom',2,'challenge_solve',7),(1,now(),'phantom',2,'challenge_solve',7),
(1,now(),'sentinel',3,'academy_lesson_complete',9),(1,now()-interval '3 days','sentinel',3,'challenge_solve',10),
(1,now(),'rogue',4,'challenge_solve',11),(1,now()+interval '1 day','sentinel',5,'challenge_solve',12);
do $$ begin
 if has_function_privilege('anon','public.weekly_faction_cup()','execute') or not has_function_privilege('authenticated','public.weekly_faction_cup()','execute') then raise exception 'unexpected permissions';end if;
 if (select count(*) from public.weekly_faction_cup())<>2 or
 not exists(select from public.weekly_faction_cup() where division='phantom' and week_no=2 and cup_points=4 and contributors=2) or
 not exists(select from public.weekly_faction_cup() where division='sentinel' and cup_points=0)
 then raise exception 'invalid weekly totals';end if;
end $$;
