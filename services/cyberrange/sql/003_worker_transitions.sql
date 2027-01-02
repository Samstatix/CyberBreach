-- Trusted worker helpers; no public grants.
create function cyberrange_private.expire_sessions()
returns bigint language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare n bigint;
begin
 update cyberrange_private.sessions set state='cleanup_pending'
 where expires_at <= clock_timestamp() and state in ('requested','provisioning','validating','active');
 get diagnostics n = row_count;
 return n;
end $$;
revoke all on function cyberrange_private.expire_sessions() from public,anon,authenticated;
-- Compare-and-set prevents stale workers overwriting cancellation.
-- Evidence must come from a trusted provider verifier, not the learner.
create function cyberrange_private.advance_session(p_id uuid,p_expected text,p_next text,p_verified boolean default false)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
begin
 if not coalesce((p_expected='requested' and p_next='provisioning') or
 (p_expected='provisioning' and p_next='validating') or
 (p_expected='validating' and p_next='active' and p_verified is true) or
 (p_expected='cleanup_pending' and p_next='terminated' and p_verified is true),false)
 then raise exception 'invalid transition'; end if;
 update cyberrange_private.sessions set state=p_next where id=p_id and state=p_expected
 and (p_next='terminated' or expires_at>clock_timestamp());
 return found;
end $$;
revoke all on function cyberrange_private.advance_session(uuid,text,text,boolean) from public,anon,authenticated;
