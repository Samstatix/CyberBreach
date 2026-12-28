-- Guard state changes with both current session epoch and unexpired job lease.
create function cyberrange_private.fenced_transition(p_job uuid,p_token uuid,p_epoch bigint,p_next text,p_verified boolean default false)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare j cyberrange_private.jobs%rowtype; s cyberrange_private.sessions%rowtype;
begin
 select * into j from cyberrange_private.jobs where id=p_job and state='leased' and lease_token=p_token and fence_epoch=p_epoch and lease_until>clock_timestamp() for update;
 if not found then return false; end if;
 select * into s from cyberrange_private.sessions where id=j.session_id and fence_epoch=p_epoch for update nowait;
 if not found then return false; end if;
 if not coalesce(
 (j.kind='provision' and s.expires_at>clock_timestamp() and (
 (s.state in ('requested','provisioning','validating') and p_next='provisioning') or
 (s.state='provisioning' and p_next='validating') or
 (s.state='validating' and p_next='active' and p_verified is true))) or
 (j.kind='cleanup' and s.state='cleanup_pending' and p_next='terminated' and p_verified is true),false)
 then return false; end if;
 update cyberrange_private.sessions set state=p_next where id=s.id;
 return true;
end $$;
revoke all on function cyberrange_private.fenced_transition(uuid,uuid,bigint,text,boolean) from public,anon,authenticated;
drop function cyberrange_private.advance_session(uuid,text,text,boolean);
-- Provider evidence remains a trusted backend assertion; no public RPC.
