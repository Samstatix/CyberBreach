#!/usr/bin/env bash
# GitHub Actions disposable PostgreSQL service only. No external database URLs.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ${PG_SERVICE:-} =~ ^[a-f0-9]{12,64}$ ]] || exit 2
pg() { docker exec -i "$PG_SERVICE" "$@" ; }
pg createdb -U postgres academy_fixture
pg createdb -U postgres academy_restore
{
  echo 'create schema auth; create table auth.users(id uuid primary key);'
  echo "create function auth.uid() returns uuid language sql as \$\$ select current_setting('test.uid')::uuid \$\$;"
  cat supabase/migrations/20270101000{1_practice_review,2_practice_review_campaign}.sql
  cat <<'SQL'
insert into auth.users values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),('cccccccc-cccc-cccc-cccc-cccccccccccc');
insert into public.handover_assignments values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
set role authenticated;
set test.uid='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
do $$ begin perform public.practice_review('submit',null,8,repeat('synthetic investigation ',10)); end $$;
SQL
} | pg psql -X -v ON_ERROR_STOP=1 -U postgres academy_fixture
pg pg_dump -Fc -U postgres academy_fixture | pg pg_restore -U postgres --exit-on-error --single-transaction -d academy_restore
pg psql -X -v ON_ERROR_STOP=1 -U postgres academy_restore <<'SQL'
set role authenticated;
do $$
declare k uuid;
begin
 assert not has_table_privilege('authenticated','public.practice_handovers','SELECT');
 assert not has_function_privilege('anon','public.practice_review(text,uuid,int,text,int[])','EXECUTE');
 assert (select relrowsecurity from pg_class where oid='public.practice_handovers'::regclass);
 perform set_config('test.uid','cccccccc-cccc-cccc-cccc-cccccccccccc',true);
 assert public.practice_review('list')->'items'='[]'::jsonb;
 perform set_config('test.uid','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',true);
 k := (public.practice_review('list')#>>'{items,0,id}')::uuid;
 assert public.practice_review('list')#>>'{items,0,report}'=repeat('synthetic investigation ',10);
 perform public.practice_review('grade',k,null,'Recheck the time window.',array[3,2,2,1]);
 perform set_config('test.uid','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',true);
 assert public.practice_review('list')#>>'{items,0,feedback}'='Recheck the time window.';
end $$;
reset role;
delete from auth.users where id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
do $$ begin
 assert not exists(select from public.practice_handovers);
 assert not exists(select from public.handover_assignments);
 assert (select count(*) from auth.users)=2;
end $$;
SQL
