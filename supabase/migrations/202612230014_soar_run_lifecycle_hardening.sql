-- CyberBreach Phase 28.1: SOAR approval lifecycle, expiry and duplicate-request hardening.
alter table public.company_workspace_playbook_runs
 add column if not exists expires_at timestamptz;

update public.company_workspace_playbook_runs
set expires_at=requested_at+interval '24 hours'
where expires_at is null;

alter table public.company_workspace_playbook_runs
 alter column expires_at set default (now()+interval '24 hours');
alter table public.company_workspace_playbook_runs
 alter column expires_at set not null;

alter table public.company_workspace_playbook_runs
 drop constraint if exists company_workspace_playbook_runs_status_check;
alter table public.company_workspace_playbook_runs
 add constraint company_workspace_playbook_runs_status_check
 check(status in ('pending_approval','approved','rejected','running','completed','failed','cancelled','expired'));

create index if not exists company_workspace_playbook_runs_expiry_idx
 on public.company_workspace_playbook_runs(workspace_id,expires_at)
 where status in ('pending_approval','approved');

-- Serialize requests for a specific workspace/playbook/alert tuple. This closes
-- the race in the previous EXISTS check when two analysts submit simultaneously.
create or replace function public.request_company_workspace_playbook_run(
 p_workspace_id uuid,p_playbook_id uuid,p_alert_id uuid
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_playbook public.company_workspace_response_playbooks%rowtype;
 v_alert public.company_workspace_alerts%rowtype;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_workspace_id::text||':'||p_playbook_id::text||':'||p_alert_id::text,0));
 perform public.expire_company_workspace_playbook_runs(p_workspace_id);
 select * into v_playbook from public.company_workspace_response_playbooks
 where workspace_id=p_workspace_id and id=p_playbook_id and enabled;
 if not found then raise exception 'Enabled playbook not found in this workspace' using errcode='P0002';end if;
 select * into v_alert from public.company_workspace_alerts where workspace_id=p_workspace_id and id=p_alert_id;
 if not found then raise exception 'Alert not found in this workspace' using errcode='P0002';end if;
 if v_alert.category<>v_playbook.category then raise exception 'Playbook category does not match alert category' using errcode='22023';end if;
 if (case v_alert.severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end)>
    (case v_playbook.minimum_severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end) then
  raise exception 'Alert severity is below this playbook threshold' using errcode='22023';end if;
 if exists(select 1 from public.company_workspace_playbook_runs
  where workspace_id=p_workspace_id and playbook_id=p_playbook_id and alert_id=p_alert_id
  and status in ('pending_approval','approved','running','completed')) then
  raise exception 'An active or completed run already exists for this playbook and alert' using errcode='23505';end if;
 insert into public.company_workspace_playbook_runs(
  workspace_id,playbook_id,alert_id,status,playbook_snapshot,requested_by,expires_at
 ) values(p_workspace_id,p_playbook_id,p_alert_id,'pending_approval',
  jsonb_build_object('name',v_playbook.name,'category',v_playbook.category,
   'minimum_severity',v_playbook.minimum_severity,'steps',v_playbook.steps,
   'requires_approval',v_playbook.requires_approval),v_user,now()+interval '24 hours')
 returning id into v_id;
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_alert_id,v_user,'playbook.requested',
  'A response playbook run was requested and awaits approval',
  jsonb_build_object('playbook_id',p_playbook_id,'run_id',v_id,'expires_at',now()+interval '24 hours'));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'response_playbook.run_requested','playbook_run',v_id::text,
  jsonb_build_object('playbook_id',p_playbook_id,'alert_id',p_alert_id,'expires_at',now()+interval '24 hours'));
 return jsonb_build_object('id',v_id,'status','pending_approval','expires_at',now()+interval '24 hours');
end;$$;

-- Defense in depth: even if a caller reaches an approval/execution RPC after expiry,
-- a stale run cannot transition into an actionable state.
create or replace function public.guard_company_workspace_playbook_run_expiry()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if new.status in ('approved','running') and old.status in ('pending_approval','approved')
  and old.expires_at<=now() then
  raise exception 'Playbook run approval window has expired; request a new run' using errcode='22023';
 end if;
 return new;
end;$$;
drop trigger if exists company_workspace_playbook_run_expiry_guard on public.company_workspace_playbook_runs;
create trigger company_workspace_playbook_run_expiry_guard
 before update of status on public.company_workspace_playbook_runs
 for each row execute function public.guard_company_workspace_playbook_run_expiry();

create or replace function public.expire_company_workspace_playbook_runs(p_workspace_id uuid)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_run record;v_count integer:=0;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 for v_run in
  update public.company_workspace_playbook_runs
   set status='expired'
   where workspace_id=p_workspace_id and status in ('pending_approval','approved') and expires_at<=now()
   returning id,alert_id,playbook_id,requested_by
 loop
  v_count:=v_count+1;
  insert into public.company_workspace_playbook_run_events(workspace_id,run_id,actor_id,event_type,note,metadata)
  values(p_workspace_id,v_run.id,v_user,'run.expired','Approval window elapsed before execution',
   jsonb_build_object('playbook_id',v_run.playbook_id,'requested_by',v_run.requested_by));
  insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
  values(p_workspace_id,v_run.alert_id,v_user,'playbook.expired','Response playbook approval window expired',
   jsonb_build_object('run_id',v_run.id,'playbook_id',v_run.playbook_id));
  insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
  values(p_workspace_id,v_user,'response_playbook.expired','playbook_run',v_run.id::text,
   jsonb_build_object('playbook_id',v_run.playbook_id,'requested_by',v_run.requested_by));
 end loop;
 return v_count;
end;$$;

create or replace function public.cancel_company_workspace_playbook_run(
 p_workspace_id uuid,p_run_id uuid,p_note text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_run public.company_workspace_playbook_runs%rowtype;
 v_note text:=trim(coalesce(p_note,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if length(v_note) not between 3 and 1000 then raise exception 'A cancellation note of 3–1000 characters is required' using errcode='22023';end if;
 select * into v_run from public.company_workspace_playbook_runs
 where workspace_id=p_workspace_id and id=p_run_id for update;
 if not found then raise exception 'Playbook run not found in this workspace' using errcode='P0002';end if;
 if v_run.requested_by<>v_user and v_role not in ('owner','admin','security_lead') then
  raise exception 'Only the requester or workspace governance can cancel this run' using errcode='42501';end if;
 if v_run.status not in ('pending_approval','approved') then
  raise exception 'Only pending or approved, not-yet-executed runs can be cancelled' using errcode='22023';end if;
 update public.company_workspace_playbook_runs set status='cancelled',review_note=left(v_run.review_note||case when v_run.review_note='' then '' else E'\n' end||'Cancellation: '||v_note,1000)
 where workspace_id=p_workspace_id and id=p_run_id;
 insert into public.company_workspace_playbook_run_events(workspace_id,run_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_run_id,v_user,'run.cancelled',v_note,jsonb_build_object('previous_status',v_run.status,'requested_by',v_run.requested_by));
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,v_run.alert_id,v_user,'playbook.cancelled',v_note,jsonb_build_object('run_id',p_run_id,'previous_status',v_run.status));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'response_playbook.cancelled','playbook_run',p_run_id::text,
  jsonb_build_object('previous_status',v_run.status,'note',v_note));
 return true;
end;$$;

revoke all on function public.guard_company_workspace_playbook_run_expiry() from public,anon,authenticated;
revoke all on function public.expire_company_workspace_playbook_runs(uuid) from public,anon;
revoke all on function public.cancel_company_workspace_playbook_run(uuid,uuid,text) from public,anon;
grant execute on function public.expire_company_workspace_playbook_runs(uuid) to authenticated;
grant execute on function public.cancel_company_workspace_playbook_run(uuid,uuid,text) to authenticated;

create or replace function public.get_company_workspace_playbook_runs(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',r.id,'playbook_id',r.playbook_id,'playbook_name',r.playbook_snapshot->>'name',
  'alert_id',r.alert_id,'alert_key',a.alert_key,'alert_title',a.title,'status',r.status,
  'requested_by',r.requested_by,'requested_at',r.requested_at,'expires_at',r.expires_at,
  'reviewed_by',r.reviewed_by,'reviewed_at',r.reviewed_at,'review_note',r.review_note,
  'completed_at',r.completed_at,'result',r.result,
  'events',(select coalesce(jsonb_agg(jsonb_build_object(
   'event_type',e.event_type,'note',e.note,'created_at',e.created_at,'metadata',e.metadata
  ) order by e.created_at desc),'[]'::jsonb)
   from public.company_workspace_playbook_run_events e
   where e.workspace_id=r.workspace_id and e.run_id=r.id)
 ) order by r.requested_at desc),'[]'::jsonb)
 into v_result
 from public.company_workspace_playbook_runs r
 join public.company_workspace_alerts a on a.workspace_id=r.workspace_id and a.id=r.alert_id
 where r.workspace_id=p_workspace_id;
 return v_result;
end;$$;
