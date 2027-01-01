#!/usr/bin/env bash
# No remote targets. Exercise synthetic identities in a fresh Actions service database.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ${PG_SERVICE:-} =~ ^[a-f0-9]{12,64}$ ]] || exit 2
pg() { docker exec -i "$PG_SERVICE" "$@"; }
sql() { pg psql -qAtX -v ON_ERROR_STOP=1 -U postgres support_race; }
pg createdb -U postgres support_race
{
  echo 'create schema auth; create table auth.users(id uuid primary key);'
  echo "create function auth.uid() returns uuid language sql as \$\$ select current_setting('test.uid')::uuid \$\$;"
  cat supabase/migrations/202701010003_support_desk.sql
  cat <<'SQL'
insert into auth.users values
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),('cccccccc-cccc-cccc-cccc-cccccccccccc');
insert into public.support_operators select id from auth.users where id::text not like 'a%';
create table public.test_target(id uuid);
grant select on public.test_target to authenticated;
SQL
} | sql

# Start independent sessions and require every client to finish successfully.
race() {
  local query i rc=0
  local -a clients=()
  query=$(cat)
  for i in {1..12}; do
    pg psql -XqAt -U postgres -v ON_ERROR_STOP=1 -v client_id="$i" support_race <<<"$query" &
    clients+=("$!")
  done
  for i in "${clients[@]}"; do wait "$i" || rc=1; done
  return "$rc"
}
race <<'SQL'
set role authenticated;
set test.uid='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
do $$
begin
  perform public.support_desk('open','Technical','Synthetic simultaneous support request');
exception when raise_exception then
  if sqlerrm <> 'Ticket limit' then raise; end if;
end $$;
SQL
sql <<'SQL'
do $$ begin assert (select count(*) from public.learner_tickets)=3; end $$;
insert into public.test_target select id from public.learner_tickets order by id limit 1;
create table public.test_receipts(id uuid);
grant insert on public.test_receipts to authenticated;
SQL
race <<'SQL'
set role authenticated;
select set_config('test.uid',case when :client_id % 2=0 then 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' else 'cccccccc-cccc-cccc-cccc-cccccccccccc' end,false);
do $$
begin
  perform public.support_desk('resolve',null,'Synthetic single resolution',(select id from public.test_target));
  insert into public.test_receipts select id from public.test_target;
exception when raise_exception then
  if sqlerrm <> 'Unavailable' then raise; end if;
end $$;
SQL
sql <<'SQL'
do $$ begin
  assert (select count(*) from public.test_receipts)=1;
  assert (select count(*) from public.learner_tickets where closed_at is not null)=1;
  assert (select count(*) from public.learner_tickets where closed_at is null)=2;
end $$;
SQL
