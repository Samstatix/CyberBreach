-- Phase 101 battle arena verification.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'select') anon_select,
 has_table_privilege('authenticated',c.oid,'insert') authenticated_insert,
 has_table_privilege('authenticated',c.oid,'update') authenticated_update
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
('student_battles','student_battle_sides','student_battle_participants','student_battle_challenges','student_battle_attempts','student_battle_solves')
order by c.relname;
select p.proname,
 has_function_privilege('anon',p.oid,'execute') anon_exec,
 has_function_privilege('authenticated',p.oid,'execute') authenticated_exec
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in
('create_student_battle','accept_student_battle','decline_student_battle','submit_student_battle_flag','get_my_student_battles','get_student_battle_snapshot','get_student_battle_leaderboard')
order by p.proname;
select pubname,tablename from pg_publication_tables
where pubname='supabase_realtime' and schemaname='public'
and tablename in ('student_battles','student_battle_solves');
-- Expected: RLS enabled; no anon access or browser writes; authenticated RPCs only;
-- public leaderboard RPC is anon/authenticated; Realtime publishes battle state/solves.
