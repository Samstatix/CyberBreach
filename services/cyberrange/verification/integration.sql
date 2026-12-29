begin;
do $$
declare
 a uuid := '00000000-0000-0000-0000-000000000001';
 b uuid := '00000000-0000-0000-0000-000000000002';
 sid uuid; sid2 uuid; v text;
 p cyberrange_private.jobs%rowtype; c cyberrange_private.jobs%rowtype;
begin
 insert into auth.users values(a),(b);
 insert into cyberrange_private.templates(id,version,digest,approved,ttl_seconds,is_current) values
 ('soc','1','sha256:'||repeat('a',64),true,60,false),
 ('soc','2','sha256:'||repeat('b',64),true,60,true),
 ('draft','1','sha256:'||repeat('c',64),false,60,false);
 if has_schema_privilege('anon','cyberrange_private','USAGE')
 or has_schema_privilege('authenticated','cyberrange_private','USAGE')
 or has_function_privilege('authenticated','cyberrange_private.reserve_current_session(uuid,text)','EXECUTE')
 then raise exception 'private schema/function accessible to browser role'; end if;
 begin
  perform cyberrange_private.reserve_current_session(a,'draft');
  raise exception 'draft accepted' using errcode='XX000';
 exception when raise_exception then null;
 end;
 begin
  update cyberrange_private.templates set digest='sha256:'||repeat('d',64) where id='soc' and version='2';
  raise exception 'mutation accepted' using errcode='XX000';
 exception when raise_exception then null;
 end;
 begin
  perform cyberrange_private.reserve_current_session(a,'soc');
  raise exception 'disabled range admitted learner' using errcode='XX000';
 exception when raise_exception then null;
 end;
 update cyberrange_private.capacity set max_sessions=2;
 sid := cyberrange_private.reserve_current_session(a,'soc');
 update cyberrange_private.capacity set max_sessions=1;
 begin
  perform cyberrange_private.reserve_current_session(b,'soc');
  raise exception 'global quota exceeded' using errcode='XX000';
 exception when raise_exception then null;
 end;
 update cyberrange_private.capacity set max_sessions=2;
 select template_version into v from cyberrange_private.sessions where id=sid;
 if v<>'2' then raise exception 'wrong template release'; end if;
 begin
  perform cyberrange_private.reserve_current_session(a,'soc');
  raise exception 'duplicate quota accepted';
 exception when unique_violation then null;
 end;
 if cyberrange_private.cancel_session(b,sid) then raise exception 'foreign cancellation accepted'; end if;
 select * into p from cyberrange_private.claim_fenced_job();
 if p.session_id is distinct from sid or p.kind is distinct from 'provision' then raise exception 'provision was not queued'; end if;
 if not cyberrange_private.fenced_transition(p.id,p.lease_token,p.fence_epoch,'provisioning') then raise exception 'provision transition rejected'; end if;
 if not cyberrange_private.fenced_transition(p.id,p.lease_token,p.fence_epoch,'validating') then raise exception 'validation transition rejected'; end if;
 if cyberrange_private.fenced_transition(p.id,p.lease_token,p.fence_epoch,'active',false) then raise exception 'unverified activation'; end if;
 if not cyberrange_private.cancel_session(a,sid) then raise exception 'owner cancellation rejected'; end if;
 if cyberrange_private.renew_fenced_job(p.id,p.lease_token,p.fence_epoch) then raise exception 'cancelled provision renewed'; end if;
 select * into c from cyberrange_private.claim_fenced_job();
 if c.session_id is distinct from sid or c.kind is distinct from 'cleanup' or c.fence_epoch<=p.fence_epoch then raise exception 'cleanup fence not advanced'; end if;
 if cyberrange_private.fenced_transition(p.id,p.lease_token,p.fence_epoch,'active',true) then raise exception 'stale provision activated'; end if;
 update cyberrange_private.jobs set lease_until=clock_timestamp()-interval '1 second' where id=p.id;
 if exists(select 1 from cyberrange_private.claim_fenced_job()) then raise exception 'superseded provision reclaimed'; end if;
 if cyberrange_private.fenced_transition(c.id,c.lease_token,c.fence_epoch,'terminated',false) then raise exception 'unverified cleanup'; end if;
 if not cyberrange_private.fenced_transition(c.id,c.lease_token,c.fence_epoch,'terminated',true) then raise exception 'verified cleanup rejected'; end if;
 if not cyberrange_private.finish_fenced_job(c.id,c.lease_token,c.fence_epoch,true) then raise exception 'cleanup completion rejected'; end if;
 sid2:=cyberrange_private.reserve_current_session(a,'soc');
 select * into p from cyberrange_private.claim_fenced_job();
 if p.session_id is distinct from sid2 then raise exception 'quota was not released'; end if;
 update cyberrange_private.jobs set attempts=5,lease_until=clock_timestamp()-interval '1 second' where id=p.id;
 perform cyberrange_private.reconcile_jobs();
 if not exists(select 1 from cyberrange_private.sessions where id=sid2 and state='cleanup_pending') then raise exception 'exhausted provision not reconciled'; end if;
 select * into c from cyberrange_private.claim_fenced_job();
 if c.session_id is distinct from sid2 or c.kind is distinct from 'cleanup' then raise exception 'reconciliation did not queue cleanup'; end if;
 update cyberrange_private.jobs set attempts=5 where id=c.id;
 if not cyberrange_private.finish_fenced_job(c.id,c.lease_token,c.fence_epoch,false) then raise exception 'cleanup failure not recorded'; end if;
 if not exists(select 1 from cyberrange_private.jobs where id=c.id and state='dead') then raise exception 'cleanup dead-letter missing'; end if;
 begin
  perform cyberrange_private.reserve_current_session(a,'soc');
  raise exception 'failed cleanup incorrectly released quota';
 exception when unique_violation then null;
 end;
 raise notice 'CyberRange integration assertions passed';
end $$;
rollback;
