-- Keep session and queue changes atomic, including cancellation and expiry.
create function cyberrange_private.enqueue_session_job()
returns trigger language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 if tg_op='INSERT' then
  if new.state='requested' then
   insert into cyberrange_private.jobs(session_id,kind) values(new.id,'provision') on conflict(session_id,kind) do nothing;
  end if;
 elsif new.state='cleanup_pending' and old.state is distinct from new.state then
  insert into cyberrange_private.jobs(session_id,kind) values(new.id,'cleanup') on conflict(session_id,kind) do nothing;
 end if;
 return new;
end $$;
revoke all on function cyberrange_private.enqueue_session_job() from public,anon,authenticated;
create trigger cyberrange_enqueue_job after insert or update of state on cyberrange_private.sessions
for each row execute function cyberrange_private.enqueue_session_job();
-- Backfill sessions created before installation.
insert into cyberrange_private.jobs(session_id,kind)
select id,'provision' from cyberrange_private.sessions where state='requested'
on conflict(session_id,kind) do nothing;
insert into cyberrange_private.jobs(session_id,kind)
select id,'cleanup' from cyberrange_private.sessions where state='cleanup_pending'
on conflict(session_id,kind) do nothing;
-- Exhausted leases become visible dead jobs; cleanup failures retain session quota.
create function cyberrange_private.reap_exhausted_jobs()
returns bigint language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare n bigint;
begin
 update cyberrange_private.jobs set state='dead',lease_until=null,lease_token=null
 where state='leased' and lease_until<=clock_timestamp() and attempts>=5;
 get diagnostics n=row_count;
 return n;
end $$;
revoke all on function cyberrange_private.reap_exhausted_jobs() from public,anon,authenticated;
