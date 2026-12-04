-- CyberBreach Phase 91: governed SOAR playbook library and response request queue.
create or replace function public.is_valid_company_response_steps(p_steps jsonb)
returns boolean language plpgsql immutable set search_path=public,pg_temp as $$
declare v_step jsonb;v_action text;v_count integer;
begin
 if p_steps is null or jsonb_typeof(p_steps)<>'array' or jsonb_array_length(p_steps) not between 1 and 10 or pg_column_size(p_steps)>8192 then return false;end if;
 for v_step in select value from jsonb_array_elements(p_steps) loop
  if jsonb_typeof(v_step)<>'object' then return false;end if;
  v_action:=v_step->>'action';
  if coalesce(v_action,'') not in ('assign_alert','set_alert_status','add_triage_note','create_incident') then return false;end if;
  if exists(select 1 from jsonb_object_keys(v_step) k where k not in ('action','assignee_id','status','note')) then return false;end if;
  if v_action='assign_alert' and (coalesce(v_step->>'assignee_id','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') then return false;end if;
  if v_action='set_alert_status' and coalesce(v_step->>'status','') not in ('new','triage','investigating','contained','resolved','false-positive') then return false;end if;
  if v_action='add_triage_note' and length(trim(coalesce(v_step->>'note',''))) not between 3 and 1000 then return false;end if;
 end loop;
 return true;
exception when others then return false;
end; $$;

create table if not exists public.company_workspace_response_playbooks (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 name text not null check(length(trim(name)) between 3 and 120),
 description text not null default '' check(length(description)<=1000),
 category text not null check(category in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other')),
 minimum_severity text not null check(minimum_severity in ('p1','p2','p3','p4')),
 steps jsonb not null check(public.is_valid_company_response_steps(steps)),
 requires_approval boolean not null default true,
 enabled boolean not null default true,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id)
);
create index if not exists company_workspace_response_playbooks_idx on public.company_workspace_response_playbooks(workspace_id,enabled,created_at desc);
create table if not exists public.company_workspace_playbook_runs (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 playbook_id uuid not null,
 alert_id uuid not null,
 status text not null default 'pending_approval' check(status in ('pending_approval','approved','rejected','running','completed','failed','cancelled')),
 playbook_snapshot jsonb not null check(jsonb_typeof(playbook_snapshot)='object' and pg_column_size(playbook_snapshot)<=12000),
 requested_by uuid not null references auth.users(id) on delete restrict,
 requested_at timestamptz not null default now(),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 review_note text not null default '' check(length(review_note)<=1000),
 completed_at timestamptz,
 result jsonb not null default '{}'::jsonb check(jsonb_typeof(result)='object' and pg_column_size(result)<=12000),
 unique(workspace_id,id),
 foreign key(workspace_id,playbook_id) references public.company_workspace_response_playbooks(workspace_id,id) on delete restrict,
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete restrict
);
create index if not exists company_workspace_playbook_runs_queue_idx on public.company_workspace_playbook_runs(workspace_id,status,requested_at desc);
alter table public.company_workspace_response_playbooks enable row level security;
alter table public.company_workspace_playbook_runs enable row level security;
revoke all on public.company_workspace_response_playbooks,public.company_workspace_playbook_runs from public,anon,authenticated;

create or replace function public.create_company_workspace_response_playbook(
 p_workspace_id uuid,p_name text,p_description text,p_category text,p_minimum_severity text,p_steps jsonb,p_requires_approval boolean default true
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;v_name text:=trim(coalesce(p_name,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can create response playbooks' using errcode='42501';end if;
 if length(v_name) not between 3 and 120 or length(coalesce(p_description,''))>1000 then raise exception 'Invalid playbook name or description' using errcode='22023';end if;
 if p_category not in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other') or p_minimum_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid playbook trigger category or severity' using errcode='22023';end if;
 if not public.is_valid_company_response_steps(p_steps) then raise exception 'Playbook contains invalid or unsupported response steps' using errcode='22023';end if;
 if not coalesce(p_requires_approval,true) then raise exception 'Response playbooks must require approval' using errcode='22023';end if;
 if (select count(*) from public.company_workspace_response_playbooks where workspace_id=p_workspace_id)>=50 then raise exception 'Workspace playbook limit reached' using errcode='54000';end if;
 insert into public.company_workspace_response_playbooks(workspace_id,name,description,category,minimum_severity,steps,requires_approval,created_by)
 values(p_workspace_id,v_name,coalesce(p_description,''),p_category,p_minimum_severity,p_steps,coalesce(p_requires_approval,true),v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'response_playbook.created','response_playbook',v_id::text,jsonb_build_object('name',v_name,'category',p_category,'requires_approval',p_requires_approval));
 return jsonb_build_object('id',v_id,'name',v_name,'enabled',true,'requires_approval',p_requires_approval);
end; $$;

create or replace function public.get_company_workspace_response_playbooks(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'description',p.description,'category',p.category,'minimum_severity',p.minimum_severity,'steps',p.steps,'requires_approval',p.requires_approval,'enabled',p.enabled,'created_at',p.created_at,'run_count',(select count(*) from public.company_workspace_playbook_runs r where r.workspace_id=p.workspace_id and r.playbook_id=p.id)) order by p.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_response_playbooks p where p.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.request_company_workspace_playbook_run(p_workspace_id uuid,p_playbook_id uuid,p_alert_id uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_playbook public.company_workspace_response_playbooks%rowtype;v_alert public.company_workspace_alerts%rowtype;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select * into v_playbook from public.company_workspace_response_playbooks where workspace_id=p_workspace_id and id=p_playbook_id and enabled;
 if not found then raise exception 'Enabled playbook not found in this workspace' using errcode='P0002';end if;
 select * into v_alert from public.company_workspace_alerts where workspace_id=p_workspace_id and id=p_alert_id;
 if not found then raise exception 'Alert not found in this workspace' using errcode='P0002';end if;
 if v_alert.category<>v_playbook.category then raise exception 'Playbook category does not match alert category' using errcode='22023';end if;
 if (case v_alert.severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end)>(case v_playbook.minimum_severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end) then raise exception 'Alert severity is below this playbook threshold' using errcode='22023';end if;
 if exists(select 1 from public.company_workspace_playbook_runs where workspace_id=p_workspace_id and playbook_id=p_playbook_id and alert_id=p_alert_id and status in ('pending_approval','approved','running','completed')) then raise exception 'An active or completed run already exists for this playbook and alert' using errcode='23505';end if;
 insert into public.company_workspace_playbook_runs(workspace_id,playbook_id,alert_id,status,playbook_snapshot,requested_by)
 values(p_workspace_id,p_playbook_id,p_alert_id,'pending_approval',jsonb_build_object('name',v_playbook.name,'category',v_playbook.category,'minimum_severity',v_playbook.minimum_severity,'steps',v_playbook.steps,'requires_approval',v_playbook.requires_approval),v_user) returning id into v_id;
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_alert_id,v_user,'playbook.requested','A response playbook run was requested and awaits approval',jsonb_build_object('playbook_id',p_playbook_id,'run_id',v_id));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'response_playbook.run_requested','playbook_run',v_id::text,jsonb_build_object('playbook_id',p_playbook_id,'alert_id',p_alert_id));
 return jsonb_build_object('id',v_id,'status','pending_approval');
end; $$;

create or replace function public.set_company_workspace_response_playbook_enabled(p_workspace_id uuid,p_playbook_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;v_name text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can change playbook status' using errcode='42501';end if;
 update public.company_workspace_response_playbooks set enabled=p_enabled,updated_at=now() where workspace_id=p_workspace_id and id=p_playbook_id and enabled is distinct from p_enabled returning name into v_name;
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Playbook not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'response_playbook.enabled' else 'response_playbook.disabled' end,'response_playbook',p_playbook_id::text,jsonb_build_object('name',v_name));
 return true;
end; $$;

create or replace function public.get_company_workspace_playbook_runs(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'playbook_id',r.playbook_id,'playbook_name',r.playbook_snapshot->>'name','alert_id',r.alert_id,'alert_key',a.alert_key,'alert_title',a.title,'status',r.status,'requested_by',r.requested_by,'requested_at',r.requested_at,'reviewed_by',r.reviewed_by,'reviewed_at',r.reviewed_at,'review_note',r.review_note,'completed_at',r.completed_at) order by r.requested_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_playbook_runs r join public.company_workspace_alerts a on a.workspace_id=r.workspace_id and a.id=r.alert_id where r.workspace_id=p_workspace_id;
 return v_result;
end; $$;

revoke all on function public.is_valid_company_response_steps(jsonb) from public,anon,authenticated;
revoke all on function public.create_company_workspace_response_playbook(uuid,text,text,text,text,jsonb,boolean) from public,anon;
revoke all on function public.get_company_workspace_response_playbooks(uuid) from public,anon;
revoke all on function public.request_company_workspace_playbook_run(uuid,uuid,uuid) from public,anon;
revoke all on function public.set_company_workspace_response_playbook_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.get_company_workspace_playbook_runs(uuid) from public,anon;
grant execute on function public.create_company_workspace_response_playbook(uuid,text,text,text,text,jsonb,boolean) to authenticated;
grant execute on function public.get_company_workspace_response_playbooks(uuid) to authenticated;
grant execute on function public.request_company_workspace_playbook_run(uuid,uuid,uuid) to authenticated;
grant execute on function public.set_company_workspace_response_playbook_enabled(uuid,uuid,boolean) to authenticated;
grant execute on function public.get_company_workspace_playbook_runs(uuid) to authenticated;
