-- Fenced completion and failure; provider teardown remains independently verified.
create function cyberrange_private.finish_fenced_job(p_id uuid,p_token uuid,p_epoch bigint,p_success boolean)
returns boolean language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare j cyberrange_private.jobs%rowtype; s cyberrange_private.sessions%rowtype;
begin
 select * into j from cyberrange_private.jobs where id=p_id and state='leased' and lease_token=p_token and fence_epoch=p_epoch and lease_until>clock_timestamp() for update;
 if not found then return false; end if;
 select * into s from cyberrange_private.sessions where id=j.session_id and fence_epoch=p_epoch for update nowait;
 if not found then return false; end if;
 if p_success is true then
  if not ((j.kind='provision' and s.state in ('active','cleanup_pending','terminated')) or (j.kind='cleanup' and s.state='terminated')) then return false; end if;
 elsif j.kind='provision' and s.state in ('requested','provisioning','validating','active') then
  update cyberrange_private.sessions set state='cleanup_pending' where id=s.id;
 end if;
 update cyberrange_private.jobs set state=case when p_success is true then 'done' when j.kind='provision' or attempts>=5 then 'dead' else 'queued' end,
 available_at=clock_timestamp()+interval '30 seconds',lease_until=null,lease_token=null where id=j.id;
 return true;
end $$;
revoke all on function cyberrange_private.finish_fenced_job(uuid,uuid,bigint,boolean) from public,anon,authenticated;
drop function cyberrange_private.finish_job(uuid,uuid,boolean);
