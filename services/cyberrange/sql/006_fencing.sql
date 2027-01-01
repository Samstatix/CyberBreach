-- Per-session fencing foundation. Runtime must independently enforce epochs.
alter table cyberrange_private.sessions add column fence_epoch bigint not null default 0 check(fence_epoch>=0);
alter table cyberrange_private.jobs add column fence_epoch bigint check(fence_epoch>0);
create function cyberrange_private.claim_fenced_job()
returns setof cyberrange_private.jobs language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare j cyberrange_private.jobs%rowtype; epoch bigint;
begin
 select q.* into j from cyberrange_private.jobs q
 where ((q.state='queued' and q.available_at<=clock_timestamp()) or (q.state='leased' and q.lease_until<=clock_timestamp()))
 and q.attempts<5
 order by case when q.kind='cleanup' then 0 else 1 end,q.available_at,q.id
 for update skip locked limit 1;
 if not found then return; end if;
 -- NOWAIT avoids deadlock with session updates that enqueue jobs.
 update cyberrange_private.sessions s set fence_epoch=s.fence_epoch+1
 where s.id=(select id from cyberrange_private.sessions where id=j.session_id for update nowait)
 returning s.fence_epoch into epoch;
 return query update cyberrange_private.jobs q set state='leased',attempts=q.attempts+1,
 lease_until=clock_timestamp()+interval '60 seconds',lease_token=gen_random_uuid(),fence_epoch=epoch
 where q.id=j.id returning q.*;
end $$;
revoke all on function cyberrange_private.claim_fenced_job() from public,anon,authenticated;
-- Disable legacy claim entry point to avoid unfenced leases.
drop function cyberrange_private.claim_job();
create function cyberrange_private.renew_fenced_job(p_id uuid,p_token uuid,p_epoch bigint)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 update cyberrange_private.jobs j set lease_until=clock_timestamp()+interval '60 seconds'
 where j.id=p_id and j.state='leased' and j.lease_token=p_token and j.fence_epoch=p_epoch
 and j.lease_until>clock_timestamp()
 and exists(select 1 from cyberrange_private.sessions s where s.id=j.session_id and s.fence_epoch=p_epoch);
 return found;
end $$;
revoke all on function cyberrange_private.renew_fenced_job(uuid,uuid,bigint) from public,anon,authenticated;
-- Existing transition helpers are not yet fenced. Do not enable a worker until
-- all state mutations and provider operations enforce the same epoch.
