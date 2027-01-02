-- CyberBreach Phase 84: tenant-scoped SOC alert intake and triage.
-- Alerts are entered by analysts or trusted integrations; this phase does not collect telemetry.
create table if not exists public.company_workspace_alerts (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 alert_key text not null check(length(alert_key) between 8 and 40),
 title text not null check(length(trim(title)) between 3 and 160),
 category text not null check(category in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other')),
 severity text not null check(severity in ('p1','p2','p3','p4')),
 status text not null default 'new' check(status in ('new','triage','investigating','contained','resolved','false-positive')),
 source text not null default 'manual' check(source in ('manual','siem','edr','cloud','email','network','other')),
 rule_name text not null default '' check(length(rule_name)<=160),
 description text not null default '' check(length(description)<=3000),
 asset_id uuid,
 assigned_to uuid references auth.users(id) on delete set null,
 incident_id uuid,
 observed_at timestamptz not null default now(),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 resolved_at timestamptz,
 unique(workspace_id,alert_key),
 unique(workspace_id,id),
 foreign key(workspace_id,asset_id) references public.company_workspace_assets(workspace_id,id) on delete restrict,
 foreign key(workspace_id,incident_id) references public.company_workspace_incidents(workspace_id,id) on delete restrict
);
create index if not exists company_workspace_alerts_queue_idx on public.company_workspace_alerts(workspace_id,status,severity,observed_at desc);
create index if not exists company_workspace_alerts_assignee_idx on public.company_workspace_alerts(workspace_id,assigned_to,status);
create table if not exists public.company_workspace_alert_events (
 id bigint generated always as identity primary key,
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 alert_id uuid not null,
 actor_id uuid references auth.users(id) on delete set null,
 event_type text not null check(length(event_type) between 2 and 60),
 note text not null default '' check(length(note)<=2000),
 metadata jsonb not null default '{}'::jsonb check(pg_column_size(metadata)<=4096),
 created_at timestamptz not null default now(),
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_alert_events_recent_idx on public.company_workspace_alert_events(workspace_id,alert_id,created_at desc);
alter table public.company_workspace_alerts enable row level security;
alter table public.company_workspace_alert_events enable row level security;
revoke all on public.company_workspace_alerts,public.company_workspace_alert_events from public,anon,authenticated;
revoke all on sequence public.company_workspace_alert_events_id_seq from public,anon,authenticated;

create or replace function public.get_company_workspace_alerts(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',a.id,'workspace_id',a.workspace_id,'alert_key',a.alert_key,'title',a.title,'category',a.category,
  'severity',a.severity,'status',a.status,'source',a.source,'rule_name',a.rule_name,'description',a.description,
  'asset_id',a.asset_id,'asset_tag',coalesce(ast.asset_tag,''),'asset_name',coalesce(ast.name,'Unlinked asset'),
  'assigned_to',a.assigned_to,'assignee_name',coalesce(p.display_name,p.username,'Unassigned'),
  'incident_id',a.incident_id,'incident_key',coalesce(i.case_key,''),'observed_at',a.observed_at,
  'created_at',a.created_at,'updated_at',a.updated_at,'resolved_at',a.resolved_at,
  'events',(select coalesce(jsonb_agg(jsonb_build_object('id',ev.id,'event_type',ev.event_type,'note',ev.note,'actor',coalesce(ep.display_name,ep.username,'Former member'),'created_at',ev.created_at,'metadata',ev.metadata) order by ev.created_at desc),'[]'::jsonb) from public.company_workspace_alert_events ev left join public.profiles ep on ep.id=ev.actor_id where ev.workspace_id=a.workspace_id and ev.alert_id=a.id)
 ) order by case a.severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end,a.observed_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_alerts a
 left join public.company_workspace_assets ast on ast.workspace_id=a.workspace_id and ast.id=a.asset_id
 left join public.profiles p on p.id=a.assigned_to
 left join public.company_workspace_incidents i on i.workspace_id=a.workspace_id and i.id=a.incident_id
 where a.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.create_company_workspace_alert(
 p_workspace_id uuid,p_title text,p_category text,p_severity text,p_source text,p_rule_name text,
 p_description text,p_asset_id uuid default null,p_assigned_to uuid default null,p_observed_at timestamptz default now()
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_assignee uuid; v_id uuid; v_key text; v_title text:=trim(coalesce(p_title,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_title) not between 3 and 160 or length(coalesce(p_rule_name,''))>160 or length(coalesce(p_description,''))>3000 then raise exception 'Alert title or details are invalid' using errcode='22023'; end if;
 if p_category not in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other') then raise exception 'Invalid alert category' using errcode='22023'; end if;
 if p_severity not in ('p1','p2','p3','p4') or p_source not in ('manual','siem','edr','cloud','email','network','other') then raise exception 'Invalid alert severity or source' using errcode='22023'; end if;
 if p_asset_id is not null and not exists(select 1 from public.company_workspace_assets where workspace_id=p_workspace_id and id=p_asset_id) then raise exception 'Asset does not belong to this workspace' using errcode='22023'; end if;
 v_assignee:=coalesce(p_assigned_to,v_user);
 if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_assignee) then raise exception 'Assignee must be a current workspace member' using errcode='22023'; end if;
 v_key:='ALT-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 insert into public.company_workspace_alerts(workspace_id,alert_key,title,category,severity,source,rule_name,description,asset_id,assigned_to,observed_at,created_by)
 values(p_workspace_id,v_key,v_title,p_category,p_severity,p_source,coalesce(p_rule_name,''),coalesce(p_description,''),p_asset_id,v_assignee,coalesce(p_observed_at,now()),v_user)
 returning id into v_id;
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,v_id,v_user,'alert.created','Alert added to SOC queue',jsonb_build_object('alert_key',v_key,'severity',p_severity,'source',p_source));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'alert.created','alert',v_id::text,jsonb_build_object('alert_key',v_key,'title',v_title,'severity',p_severity));
 return jsonb_build_object('id',v_id,'alert_key',v_key,'status','new');
end; $$;

create or replace function public.update_company_workspace_alert(
 p_workspace_id uuid,p_alert_id uuid,p_status text,p_severity text,p_assigned_to uuid,p_note text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_title text; v_note text:=trim(coalesce(p_note,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if p_status not in ('new','triage','investigating','contained','resolved','false-positive') or p_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid alert status or severity' using errcode='22023'; end if;
 if length(v_note)<3 or length(v_note)>2000 then raise exception 'A triage note of 3–2000 characters is required' using errcode='22023'; end if;
 if p_assigned_to is not null and not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_assigned_to) then raise exception 'Assignee must be a current workspace member' using errcode='22023'; end if;
 select title into v_title from public.company_workspace_alerts where workspace_id=p_workspace_id and id=p_alert_id for update;
 if v_title is null then raise exception 'Alert not found in this workspace' using errcode='P0002'; end if;
 update public.company_workspace_alerts set status=p_status,severity=p_severity,assigned_to=p_assigned_to,updated_at=now(),
 resolved_at=case when p_status in ('resolved','false-positive') then coalesce(resolved_at,now()) else null end
 where workspace_id=p_workspace_id and id=p_alert_id;
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_alert_id,v_user,'alert.updated',v_note,jsonb_build_object('status',p_status,'severity',p_severity,'assigned_to',p_assigned_to));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'alert.updated','alert',p_alert_id::text,jsonb_build_object('title',v_title,'status',p_status,'severity',p_severity));
 return true;
end; $$;

create or replace function public.convert_company_workspace_alert_to_incident(p_workspace_id uuid,p_alert_id uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_alert public.company_workspace_alerts%rowtype; v_incident jsonb; v_category text; v_severity text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select * into v_alert from public.company_workspace_alerts where workspace_id=p_workspace_id and id=p_alert_id for update;
 if not found then raise exception 'Alert not found in this workspace' using errcode='P0002'; end if;
 if v_alert.incident_id is not null then raise exception 'This alert is already linked to an incident' using errcode='23505'; end if;
 v_category:=case v_alert.category when 'phishing' then 'phishing' when 'malware' then 'malware' when 'data-exfiltration' then 'data-exposure' when 'suspicious-login' then 'unauthorised-access' when 'identity' then 'unauthorised-access' when 'endpoint' then 'other' when 'network' then 'availability' when 'cloud' then 'third-party' when 'policy' then 'policy-violation' else 'other' end;
 v_severity:=v_alert.severity;
 v_incident:=public.create_company_workspace_incident(p_workspace_id,v_alert.title,v_category,v_severity,v_alert.description,'Escalated from SOC alert '||v_alert.alert_key,v_alert.assigned_to);
 update public.company_workspace_alerts set incident_id=(v_incident->>'id')::uuid,status='investigating',updated_at=now() where workspace_id=p_workspace_id and id=p_alert_id;
 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_alert_id,v_user,'alert.escalated','Converted into incident '||(v_incident->>'case_key'),jsonb_build_object('incident_id',v_incident->>'id','incident_key',v_incident->>'case_key'));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'alert.escalated','alert',p_alert_id::text,jsonb_build_object('incident_id',v_incident->>'id','incident_key',v_incident->>'case_key'));
 return v_incident;
end; $$;

revoke all on function public.get_company_workspace_alerts(uuid) from public,anon;
revoke all on function public.create_company_workspace_alert(uuid,text,text,text,text,text,text,uuid,uuid,timestamptz) from public,anon;
revoke all on function public.update_company_workspace_alert(uuid,uuid,text,text,uuid,text) from public,anon;
revoke all on function public.convert_company_workspace_alert_to_incident(uuid,uuid) from public,anon;
grant execute on function public.get_company_workspace_alerts(uuid) to authenticated;
grant execute on function public.create_company_workspace_alert(uuid,text,text,text,text,text,text,uuid,uuid,timestamptz) to authenticated;
grant execute on function public.update_company_workspace_alert(uuid,uuid,text,text,uuid,text) to authenticated;
grant execute on function public.convert_company_workspace_alert_to_incident(uuid,uuid) to authenticated;
