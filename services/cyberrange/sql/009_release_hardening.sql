-- Experimental, not an active Supabase migration. Explicit template release.
alter table cyberrange_private.templates add column is_current boolean not null default false;
alter table cyberrange_private.templates add constraint current_requires_approval check (not is_current or approved);
create unique index cyberrange_one_current_template on cyberrange_private.templates(id) where is_current;

create function cyberrange_private.prevent_template_mutation()
returns trigger language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 if (old.id,old.version,old.digest,old.ttl_seconds) is distinct from (new.id,new.version,new.digest,new.ttl_seconds) then
  raise exception 'template versions are immutable';
 end if;
 return new;
end $$;
revoke all on function cyberrange_private.prevent_template_mutation() from public,anon,authenticated;
create trigger cyberrange_immutable_template before update on cyberrange_private.templates
for each row execute function cyberrange_private.prevent_template_mutation();

create function cyberrange_private.reserve_current_session(p_owner uuid,p_template text)
returns uuid language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare t cyberrange_private.templates%rowtype;
begin
 select * into t from cyberrange_private.templates where id=p_template and approved and is_current for share;
 if not found then raise exception 'template unavailable'; end if;
 return cyberrange_private.reserve_session(p_owner,t.id,t.version);
end $$;
revoke all on function cyberrange_private.reserve_current_session(uuid,text) from public,anon,authenticated;

-- Acquire the session lock before its job lock. A superseded provision job
-- cannot claim a new epoch once the session enters cleanup.
create or replace function cyberrange_private.claim_fenced_job()
returns setof cyberrange_private.jobs language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare sid uuid; j cyberrange_private.jobs%rowtype; epoch bigint;
begin
 select s.id into sid
 from cyberrange_private.sessions s
 join cyberrange_private.jobs q on q.session_id=s.id
 where ((q.state='queued' and q.available_at<=clock_timestamp()) or
        (q.state='leased' and q.lease_until<=clock_timestamp()))
 and q.attempts<5
 and ((q.kind='provision' and s.state in ('requested','provisioning','validating','active') and s.expires_at>clock_timestamp())
   or (q.kind='cleanup' and s.state in ('cleanup_pending','terminated')))
 order by case when q.kind='cleanup' then 0 else 1 end,q.available_at,q.id
 for update of s skip locked limit 1;
 if not found then return; end if;
 select q.* into j from cyberrange_private.jobs q
 join cyberrange_private.sessions s on s.id=q.session_id
 where q.session_id=sid
 and ((q.state='queued' and q.available_at<=clock_timestamp()) or
      (q.state='leased' and q.lease_until<=clock_timestamp()))
 and q.attempts<5
 and ((q.kind='provision' and s.state in ('requested','provisioning','validating','active') and s.expires_at>clock_timestamp())
   or (q.kind='cleanup' and s.state in ('cleanup_pending','terminated')))
 for update of q skip locked limit 1;
 if not found then return; end if;
 update cyberrange_private.sessions s set fence_epoch=s.fence_epoch+1
 where s.id=sid returning s.fence_epoch into epoch;
 return query update cyberrange_private.jobs q set state='leased',attempts=q.attempts+1,
 lease_until=clock_timestamp()+interval '60 seconds',lease_token=gen_random_uuid(),fence_epoch=epoch
 where q.id=j.id returning q.*;
end $$;

-- Cancellation stops renewal even before another worker claims cleanup.
create or replace function cyberrange_private.renew_fenced_job(p_id uuid,p_token uuid,p_epoch bigint)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 update cyberrange_private.jobs j set lease_until=clock_timestamp()+interval '60 seconds'
 where j.id=p_id and j.state='leased' and j.lease_token=p_token and j.fence_epoch=p_epoch
 and j.lease_until>clock_timestamp()
 and exists(select 1 from cyberrange_private.sessions s where s.id=j.session_id and s.fence_epoch=p_epoch
 and ((j.kind='provision' and s.state in ('requested','provisioning','validating','active') and s.expires_at>clock_timestamp())
 or (j.kind='cleanup' and s.state in ('cleanup_pending','terminated'))));
 return found;
end $$;

-- Reconcile stranded sessions. A dead cleanup job remains visible and keeps
-- quota occupied; operator remediation is required before termination.
create function cyberrange_private.reconcile_jobs()
returns bigint language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare n bigint;
begin
 perform cyberrange_private.expire_sessions();
 perform cyberrange_private.reap_exhausted_jobs();
 update cyberrange_private.sessions s set state='cleanup_pending'
 where s.state in ('requested','provisioning','validating','active')
 and exists(select 1 from cyberrange_private.jobs q where q.session_id=s.id and q.kind='provision' and q.state='dead');
 get diagnostics n=row_count;
 -- Superseded provision attempts cannot run again. Their provider-side
 -- operations still require fencing and a durable cleanup tombstone.
 update cyberrange_private.jobs q set state='dead',lease_until=null,lease_token=null
 where q.kind='provision' and q.state in ('queued','leased')
 and exists(select 1 from cyberrange_private.sessions s where s.id=q.session_id and s.state in ('cleanup_pending','terminated'));
 return n;
end $$;
revoke all on function cyberrange_private.reconcile_jobs() from public,anon,authenticated;
