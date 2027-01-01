-- Trusted backend only. Not exposed through public RPC.
create function cyberrange_private.reserve_session(p_owner uuid,p_template text,p_version text)
returns uuid language plpgsql security invoker set search_path = pg_catalog, cyberrange_private as $$
declare t cyberrange_private.templates%rowtype; sid uuid; ts timestamptz;
begin
 if p_owner is null then raise exception 'authentication required'; end if;
 select * into t from cyberrange_private.templates where id=p_template and version=p_version and approved for share;
 if not found then raise exception 'template unavailable'; end if;
 ts := clock_timestamp();
 insert into cyberrange_private.sessions(owner_id,template_id,template_version,created_at,expires_at)
 values(p_owner,t.id,t.version,ts,ts+make_interval(secs=>t.ttl_seconds)) returning id into sid;
 return sid;
end $$;
revoke all on function cyberrange_private.reserve_session(uuid,text,text) from public,anon,authenticated;
create function cyberrange_private.cancel_session(p_owner uuid,p_session uuid)
returns boolean language plpgsql security invoker set search_path = pg_catalog, cyberrange_private as $$
begin
 update cyberrange_private.sessions set state='cleanup_pending'
 where id=p_session and owner_id=p_owner and state in ('requested','provisioning','validating','active');
 return found;
end $$;
revoke all on function cyberrange_private.cancel_session(uuid,uuid) from public,anon,authenticated;
