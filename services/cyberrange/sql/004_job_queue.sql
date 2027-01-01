-- Experimental durable work queue. No provider is connected.
create table cyberrange_private.jobs (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references cyberrange_private.sessions(id),
 kind text not null check(kind in ('provision','cleanup')),
 state text not null default 'queued' check(state in ('queued','leased','done','dead')),
 attempts integer not null default 0 check(attempts>=0),
 available_at timestamptz not null default clock_timestamp(),
 lease_until timestamptz,
 lease_token uuid,
 unique(session_id,kind),
 check ((state='leased') = (lease_until is not null and lease_token is not null)),
 check (state='leased' or (lease_until is null and lease_token is null))
);
alter table cyberrange_private.jobs enable row level security;
revoke all on cyberrange_private.jobs from public,anon,authenticated;
create function cyberrange_private.claim_job()
returns setof cyberrange_private.jobs language sql security invoker set search_path=pg_catalog,cyberrange_private as $$
 update cyberrange_private.jobs j set state='leased',attempts=j.attempts+1,
 lease_until=clock_timestamp()+interval '60 seconds',lease_token=gen_random_uuid()
 where j.id=(select q.id from cyberrange_private.jobs q
 where ((q.state='queued' and q.available_at<=clock_timestamp()) or
 (q.state='leased' and q.lease_until<=clock_timestamp()))
 and q.attempts<5
 order by case when q.kind='cleanup' then 0 else 1 end,q.available_at,q.id
 for update skip locked limit 1)
 returning j.*;
$$;
revoke all on function cyberrange_private.claim_job() from public,anon,authenticated;
-- Completion requires a current lease. Provider operations must separately
-- be idempotent and fenced; this function does not verify resource cleanup.
create function cyberrange_private.finish_job(p_id uuid,p_token uuid,p_success boolean)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 update cyberrange_private.jobs set
 state=case when p_success is true then 'done' when attempts>=5 then 'dead' else 'queued' end,
 available_at=clock_timestamp()+interval '30 seconds',lease_until=null,lease_token=null
 where id=p_id and state='leased' and lease_token=p_token and lease_until>clock_timestamp();
 return found;
end $$;
revoke all on function cyberrange_private.finish_job(uuid,uuid,boolean) from public,anon,authenticated;
-- A reconciler must surface exhausted expired leases and dead cleanup jobs.
