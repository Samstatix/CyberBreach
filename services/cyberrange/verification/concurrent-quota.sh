#!/usr/bin/env bash
set -euo pipefail
# Disposable CI database only; run following bootstrap and migrations.
owner=00000000-0000-0000-0000-000000000003
psql -X -v ON_ERROR_STOP=1 <<SQL
update cyberrange_private.capacity set max_sessions=2;
insert into auth.users values ('$owner');
insert into cyberrange_private.templates(id,version,digest,approved,ttl_seconds,is_current)
values('quota-race','1','sha256:'||repeat('a',64),true,60,true);
SQL
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
reserve() {
 psql -X -v ON_ERROR_STOP=1 -c "select cyberrange_private.reserve_current_session('$owner','quota-race')" >"$tmp/$1" 2>&1
}
reserve first & a=$!
reserve second & b=$!
success=0
if wait "$a"; then success=$((success+1)); fi
if wait "$b"; then success=$((success+1)); fi
test "$success" -eq 1
test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from cyberrange_private.sessions where owner_id='$owner' and state<>'terminated'")" = 1
test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from cyberrange_private.jobs j join cyberrange_private.sessions s on s.id=j.session_id where s.owner_id='$owner' and j.kind='provision'")" = 1
echo "Concurrent quota and atomic job scheduling passed"
