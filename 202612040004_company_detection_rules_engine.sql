-- CyberBreach Phase 88: deterministic, tenant-scoped detection rules and alert generation.
create or replace function public.is_valid_company_detection_conditions(p_conditions jsonb)
returns boolean language plpgsql immutable set search_path=public,pg_temp as $$
declare v_key text;v_value jsonb;v_count integer:=0;v_text text;
begin
 if p_conditions is null or jsonb_typeof(p_conditions)<>'object' or pg_column_size(p_conditions)>4096 then return false;end if;
 for v_key,v_value in select key,value from jsonb_each(p_conditions) loop
  if v_key not in ('severity_in','event_type_in','asset_tag_contains','title_contains','description_contains') then return false;end if;
  if v_key in ('severity_in','event_type_in') then
   if jsonb_typeof(v_value)<>'array' or jsonb_array_length(v_value)<1 or jsonb_array_length(v_value)>20 then return false;end if;
   if exists(select 1 from jsonb_array_elements(v_value) x where jsonb_typeof(x)<>'string') then return false;end if;
   if v_key='severity_in' and exists(select 1 from jsonb_array_elements_text(v_value) x where x not in ('p1','p2','p3','p4','informational')) then return false;end if;
   if v_key='event_type_in' and exists(select 1 from jsonb_array_elements_text(v_value) x where length(x) not between 2 and 100) then return false;end if;
  else
   if jsonb_typeof(v_value)<>'string' then return false;end if;
   v_text:=trim(v_value#>>'{}');if length(v_text) not between 2 and 100 then return false;end if;
  end if;
  v_count:=v_count+1;
 end loop;
 return v_count>0;
exception when others then return false;
end; $$;

create table if not exists public.company_workspace_detection_rules (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 name text not null check(length(trim(name)) between 3 and 120),
 description text not null default '' check(length(description)<=1000),
 category text not null check(category in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other')),
 severity text not null check(severity in ('p1','p2','p3','p4')),
 conditions jsonb not null check(public.is_valid_company_detection_conditions(conditions)),
 enabled boolean not null default true,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id)
);
create index if not exists company_workspace_detection_rules_enabled_idx on public.company_workspace_detection_rules(workspace_id,enabled,created_at desc);
create table if not exists public.company_workspace_detection_matches (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 rule_id uuid not null,
 event_id uuid not null references public.company_workspace_security_events(id) on delete cascade,
 alert_id uuid not null,
 matched_at timestamptz not null default now(),
 unique(workspace_id,rule_id,event_id),
 foreign key(workspace_id,rule_id) references public.company_workspace_detection_rules(workspace_id,id) on delete cascade,
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_detection_matches_recent_idx on public.company_workspace_detection_matches(workspace_id,matched_at desc);
alter table public.company_workspace_detection_rules enable row level security;
alter table public.company_workspace_detection_matches enable row level security;
revoke all on public.company_workspace_detection_rules,public.company_workspace_detection_matches from public,anon,authenticated;

create or replace function public.create_company_workspace_detection_rule(
 p_workspace_id uuid,p_name text,p_description text,p_category text,p_severity text,p_conditions jsonb
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;v_name text:=trim(coalesce(p_name,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can configure detection rules' using errcode='42501';end if;
 if length(v_name) not between 3 and 120 or length(coalesce(p_description,''))>1000 then raise exception 'Invalid detection rule name or description' using errcode='22023';end if;
 if p_category not in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other') or p_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid detection category or severity' using errcode='22023';end if;
 if not public.is_valid_company_detection_conditions(p_conditions) then raise exception 'Detection conditions are invalid or contain unsupported fields' using errcode='22023';end if;
 if (select count(*) from public.company_workspace_detection_rules where workspace_id=p_workspace_id)>=100 then raise exception 'Workspace detection rule limit reached' using errcode='54000';end if;
 insert into public.company_workspace_detection_rules(workspace_id,name,description,category,severity,conditions,created_by)
 values(p_workspace_id,v_name,coalesce(p_description,''),p_category,p_severity,p_conditions,v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'detection_rule.created','detection_rule',v_id::text,jsonb_build_object('name',v_name,'category',p_category,'severity',p_severity));
 return jsonb_build_object('id',v_id,'name',v_name,'category',p_category,'severity',p_severity,'conditions',p_conditions,'enabled',true);
end; $$;

create or replace function public.get_company_workspace_detection_rules(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'description',r.description,'category',r.category,'severity',r.severity,'conditions',r.conditions,'enabled',r.enabled,'created_at',r.created_at,'updated_at',r.updated_at,'match_count',(select count(*) from public.company_workspace_detection_matches m where m.workspace_id=r.workspace_id and m.rule_id=r.id)) order by r.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_detection_rules r where r.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.set_company_workspace_detection_rule_enabled(p_workspace_id uuid,p_rule_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_name text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can change detection rules' using errcode='42501';end if;
 update public.company_workspace_detection_rules set enabled=p_enabled,updated_at=now() where workspace_id=p_workspace_id and id=p_rule_id and enabled is distinct from p_enabled returning name into v_name;
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Detection rule not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'detection_rule.enabled' else 'detection_rule.disabled' end,'detection_rule',p_rule_id::text,jsonb_build_object('name',v_name));
 return true;
end; $$;

create or replace function public.evaluate_company_workspace_detection_rules()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_source public.company_workspace_event_sources%rowtype;v_rule public.company_workspace_detection_rules%rowtype;v_conditions jsonb;v_match boolean;v_alert_id uuid;v_alert_key text;v_alert_source text;
begin
 select * into v_source from public.company_workspace_event_sources where id=new.source_id and workspace_id=new.workspace_id;
 if not found then return new;end if;
 v_alert_source:=case when v_source.source_type in ('siem','edr','cloud','email','network','other') then v_source.source_type else 'other' end;
 for v_rule in select * from public.company_workspace_detection_rules where workspace_id=new.workspace_id and enabled order by created_at asc loop
  v_conditions:=v_rule.conditions;v_match:=true;
  if v_conditions ? 'severity_in' and not (v_conditions->'severity_in' ? new.severity) then v_match:=false;end if;
  if v_conditions ? 'event_type_in' and not (v_conditions->'event_type_in' ? new.event_type) then v_match:=false;end if;
  if v_conditions ? 'asset_tag_contains' and position(lower(v_conditions->>'asset_tag_contains') in lower(new.asset_tag))=0 then v_match:=false;end if;
  if v_conditions ? 'title_contains' and position(lower(v_conditions->>'title_contains') in lower(new.title))=0 then v_match:=false;end if;
  if v_conditions ? 'description_contains' and position(lower(v_conditions->>'description_contains') in lower(new.description))=0 then v_match:=false;end if;
  if not v_match then continue;end if;
  v_alert_key:='DET-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
  insert into public.company_workspace_alerts(workspace_id,alert_key,title,category,severity,status,source,rule_name,description,assigned_to,observed_at,created_by)
  values(new.workspace_id,v_alert_key,left(v_rule.name||': '||new.title,160),v_rule.category,v_rule.severity,'new',v_alert_source,v_rule.name,left(new.description,3000),v_source.created_by,new.occurred_at,v_source.created_by)
  returning id into v_alert_id;
  insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
  values(new.workspace_id,v_alert_id,null,'detection.rule_matched','Automatically generated by the detection rules engine',jsonb_build_object('rule_id',v_rule.id,'event_id',new.id,'source_id',new.source_id));
  insert into public.company_workspace_detection_matches(workspace_id,rule_id,event_id,alert_id)
  values(new.workspace_id,v_rule.id,new.id,v_alert_id) on conflict(workspace_id,rule_id,event_id) do nothing;
  insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
  values(new.workspace_id,v_source.created_by,'detection.alert_created','alert',v_alert_id::text,jsonb_build_object('rule_id',v_rule.id,'event_id',new.id,'source_id',new.source_id));
 end loop;
 return new;
end; $$;
drop trigger if exists company_workspace_detection_event_trigger on public.company_workspace_security_events;
create trigger company_workspace_detection_event_trigger after insert on public.company_workspace_security_events for each row execute function public.evaluate_company_workspace_detection_rules();

revoke all on function public.is_valid_company_detection_conditions(jsonb) from public,anon,authenticated;
revoke all on function public.create_company_workspace_detection_rule(uuid,text,text,text,text,jsonb) from public,anon;
revoke all on function public.get_company_workspace_detection_rules(uuid) from public,anon;
revoke all on function public.set_company_workspace_detection_rule_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.evaluate_company_workspace_detection_rules() from public,anon,authenticated;
grant execute on function public.create_company_workspace_detection_rule(uuid,text,text,text,text,jsonb) to authenticated;
grant execute on function public.get_company_workspace_detection_rules(uuid) to authenticated;
grant execute on function public.set_company_workspace_detection_rule_enabled(uuid,uuid,boolean) to authenticated;
