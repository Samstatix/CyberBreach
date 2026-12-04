-- CyberBreach Phase 92: four-eyes approval and constrained internal playbook execution.
-- No external vendor calls, endpoint isolation, shell execution or arbitrary external actions are supported.
create table if not exists public.company_workspace_playbook_run_events (
 id bigint generated always as identity primary key,
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 run_id uuid not null,
 actor_id uuid references auth.users(id) on delete set null,
 event_type text not null check(length(event_type) between 2 and 60),
 note text not null default '' check(length(note)<=1000),
 metadata jsonb not null default '{}'::jsonb check(jsonb_typeof(metadata)='object' and pg_column_size(metadata)<=4096),
 created_at timestamptz not null default now(),
 foreign key(workspace_id,run_id) references public.company_workspace_playbook_runs(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_playbook_run_events_idx on public.company_workspace_playbook_run_events(workspace_id,run_id,created_at desc);
alter table public.company_workspace_playbook_run_events enable row level security;
revoke all on public.company_workspace_playbook_run_events from public,anon,authenticated;

create or replace function public.review_company_workspace_playbook_run(
 p_workspace_id uuid,p_run_id uuid,p_approve boolean,p_note text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_run public.company_workspace_playbook_runs%rowtype;v_note text:=trim(coalesce(p_note,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only governance roles can approve response playbook runs' using errcode='42501';end if;
 if length(v_note) not between 3 and 1000 then raise exception 'A review note of 3–1000 characters is required' using errcode='22023';end if;
 select * into v_run from public.company_workspace_playbook_runs where workspace_id=p_workspace_id and id=p_run_id for update;
 if not found then raise exception 'Playbook run not found in this workspace' using errcode='P0002';end if;
 if v_run.status<>'pending_approval' then raise exception 'Only pending playbook runs can be reviewed' using errcode='22023';end if;
 if v_run.requested_by=v_user then raise exception 'Four-eyes control: the requester cannot approve or reject their own run' using errcode='42501';end if;
 update public.company_workspace_playbook_runs set status=case when p_approve then 'approved' else 'rejected' end,reviewed_by=v_user,reviewed_at=now(),review_note=v_note
 where workspace_id=p_workspace_id and id=p_run_id;
 insert into public.company_workspace_playbook_run_events(workspace_id,run_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_run_id,v_user,case when p_approve then 'run.approved' else 'run.rejected' end,v_note,jsonb_build_object('requested_by',v_run.requested_by));
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,v_run.alert_id,v_user,case when p_approve then 'playbook.approved' else 'playbook.rejected' end,v_note,jsonb_build_object('run_id',p_run_id,'playbook_id',v_run.playbook_id));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_approve then 'response_playbook.approved' else 'response_playbook.rejected' end,'playbook_run',p_run_id::text,jsonb_build_object('requested_by',v_run.requested_by,'note',v_note));
 return true;
end; $$;

create or replace function public.execute_company_workspace_playbook_run(p_workspace_id uuid,p_run_id uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_run public.company_workspace_playbook_runs%rowtype;v_step jsonb;v_action text;v_index integer:=0;v_assignee uuid;v_status text;v_note text;v_result jsonb:='[]'::jsonb;v_incident jsonb;v_alert public.company_workspace_alerts%rowtype;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only governance roles can execute response playbooks' using errcode='42501';end if;
 select * into v_run from public.company_workspace_playbook_runs where workspace_id=p_workspace_id and id=p_run_id for update;
 if not found then raise exception 'Playbook run not found in this workspace' using errcode='P0002';end if;
 if v_run.status<>'approved' then raise exception 'Only approved playbook runs can execute' using errcode='22023';end if;
 if v_run.reviewed_by is distinct from v_user then raise exception 'Only the independent approver can execute this run' using errcode='42501';end if;
 if not public.is_valid_company_response_steps(v_run.playbook_snapshot->'steps') then raise exception 'Stored playbook snapshot failed validation' using errcode='22023';end if;
 select * into v_alert from public.company_workspace_alerts where workspace_id=p_workspace_id and id=v_run.alert_id for update;
 if not found then raise exception 'Target SOC alert no longer exists' using errcode='P0002';end if;
 update public.company_workspace_playbook_runs set status='running' where workspace_id=p_workspace_id and id=p_run_id;
 for v_step in select value from jsonb_array_elements(v_run.playbook_snapshot->'steps') loop
  v_index:=v_index+1;v_action:=v_step->>'action';v_note:=coalesce(v_step->>'note','');
  if v_action='assign_alert' then
   v_assignee:=(v_step->>'assignee_id')::uuid;
   if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_assignee) then raise exception 'Playbook step % references a user who is no longer a workspace member',v_index using errcode='22023';end if;
   update public.company_workspace_alerts set assigned_to=v_assignee,updated_at=now() where workspace_id=p_workspace_id and id=v_run.alert_id;
   insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata) values(p_workspace_id,v_run.alert_id,v_user,'playbook.assigned','Alert assigned by approved response playbook',jsonb_build_object('run_id',p_run_id,'assignee_id',v_assignee));
  elsif v_action='set_alert_status' then
   v_status:=v_step->>'status';
   if v_status not in ('new','triage','investigating','contained','resolved','false-positive') then raise exception 'Invalid status in playbook step %',v_index using errcode='22023';end if;
   update public.company_workspace_alerts set status=v_status,updated_at=now(),resolved_at=case when v_status in ('resolved','false-positive') then coalesce(resolved_at,now()) else null end where workspace_id=p_workspace_id and id=v_run.alert_id;
   insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata) values(p_workspace_id,v_run.alert_id,v_user,'playbook.status_changed','Alert status changed by approved response playbook',jsonb_build_object('run_id',p_run_id,'status',v_status));
  elsif v_action='add_triage_note' then
   insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata) values(p_workspace_id,v_run.alert_id,v_user,'playbook.note',v_note,jsonb_build_object('run_id',p_run_id,'step',v_index));
  elsif v_action='create_incident' then
   select * into v_alert from public.company_workspace_alerts where workspace_id=p_workspace_id and id=v_run.alert_id for update;
   if v_alert.incident_id is null then v_incident:=public.convert_company_workspace_alert_to_incident(p_workspace_id,v_run.alert_id);end if;
  else
   raise exception 'Unsupported playbook action at step %',v_index using errcode='22023';
  end if;
  v_result:=v_result||jsonb_build_array(jsonb_build_object('step',v_index,'action',v_action,'status','completed'));
  insert into public.company_workspace_playbook_run_events(workspace_id,run_id,actor_id,event_type,note,metadata)
  values(p_workspace_id,p_run_id,v_user,'step.completed','Approved internal playbook step completed',jsonb_build_object('step',v_index,'action',v_action));
 end loop;
 update public.company_workspace_playbook_runs set status='completed',completed_at=now(),result=jsonb_build_object('steps',v_result,'completed_by',v_user) where workspace_id=p_workspace_id and id=p_run_id;
 insert into public.company_workspace_playbook_run_events(workspace_id,run_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_run_id,v_user,'run.completed','All approved internal steps completed',jsonb_build_object('step_count',v_index));
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,v_run.alert_id,v_user,'playbook.completed','Approved response playbook completed',jsonb_build_object('run_id',p_run_id,'steps',v_result));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'response_playbook.completed','playbook_run',p_run_id::text,jsonb_build_object('alert_id',v_run.alert_id,'step_count',v_index));
 return jsonb_build_object('id',p_run_id,'status','completed','steps',v_result);
end; $$;

create or replace function public.get_company_workspace_playbook_runs(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'playbook_id',r.playbook_id,'playbook_name',r.playbook_snapshot->>'name','alert_id',r.alert_id,'alert_key',a.alert_key,'alert_title',a.title,'status',r.status,'requested_by',r.requested_by,'requested_at',r.requested_at,'reviewed_by',r.reviewed_by,'reviewed_at',r.reviewed_at,'review_note',r.review_note,'completed_at',r.completed_at,'result',r.result,'events',(select coalesce(jsonb_agg(jsonb_build_object('event_type',e.event_type,'note',e.note,'created_at',e.created_at,'metadata',e.metadata) order by e.created_at desc),'[]'::jsonb) from public.company_workspace_playbook_run_events e where e.workspace_id=r.workspace_id and e.run_id=r.id)) order by r.requested_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_playbook_runs r join public.company_workspace_alerts a on a.workspace_id=r.workspace_id and a.id=r.alert_id where r.workspace_id=p_workspace_id;
 return v_result;
end; $$;

revoke all on function public.review_company_workspace_playbook_run(uuid,uuid,boolean,text) from public,anon;
revoke all on function public.execute_company_workspace_playbook_run(uuid,uuid) from public,anon;
revoke all on function public.get_company_workspace_playbook_runs(uuid) from public,anon;
grant execute on function public.review_company_workspace_playbook_run(uuid,uuid,boolean,text) to authenticated;
grant execute on function public.execute_company_workspace_playbook_run(uuid,uuid) to authenticated;
grant execute on function public.get_company_workspace_playbook_runs(uuid) to authenticated;
