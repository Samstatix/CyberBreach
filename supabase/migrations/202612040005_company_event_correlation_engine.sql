-- CyberBreach Phase 89: time-windowed multi-event correlation.
create table if not exists public.company_workspace_correlation_rules (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 name text not null check(length(trim(name)) between 3 and 120),
 description text not null default '' check(length(description)<=1000),
 category text not null check(category in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other')),
 severity text not null check(severity in ('p1','p2','p3','p4')),
 event_types text[] not null check(cardinality(event_types) between 1 and 10),
 severity_in text[] not null default array['p1','p2','p3','p4','informational'] check(cardinality(severity_in) between 1 and 5),
 minimum_events integer not null check(minimum_events between 2 and 100),
 window_minutes integer not null check(window_minutes between 1 and 60),
 minimum_distinct_sources integer not null default 1 check(minimum_distinct_sources between 1 and 20),
 enabled boolean not null default true,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id)
);
create index if not exists company_workspace_correlation_rules_enabled_idx on public.company_workspace_correlation_rules(workspace_id,enabled,created_at desc);
create table if not exists public.company_workspace_correlation_matches (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 rule_id uuid not null,
 asset_tag text not null check(length(asset_tag) between 1 and 100),
 window_start timestamptz not null,
 alert_id uuid not null,
 event_count integer not null check(event_count>=2),
 source_count integer not null check(source_count>=1),
 matched_at timestamptz not null default now(),
 unique(workspace_id,rule_id,asset_tag,window_start),
 foreign key(workspace_id,rule_id) references public.company_workspace_correlation_rules(workspace_id,id) on delete cascade,
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_correlation_matches_recent_idx on public.company_workspace_correlation_matches(workspace_id,matched_at desc);
alter table public.company_workspace_correlation_rules enable row level security;
alter table public.company_workspace_correlation_matches enable row level security;
revoke all on public.company_workspace_correlation_rules,public.company_workspace_correlation_matches from public,anon,authenticated;

create or replace function public.create_company_workspace_correlation_rule(
 p_workspace_id uuid,p_name text,p_description text,p_category text,p_severity text,
 p_event_types text[],p_severity_in text[],p_minimum_events integer,p_window_minutes integer,p_minimum_distinct_sources integer default 1
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;v_name text:=trim(coalesce(p_name,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can configure correlation rules' using errcode='42501';end if;
 if length(v_name) not between 3 and 120 or length(coalesce(p_description,''))>1000 then raise exception 'Invalid correlation rule name or description' using errcode='22023';end if;
 if p_category not in ('phishing','malware','suspicious-login','data-exfiltration','policy','endpoint','network','cloud','identity','other') or p_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid correlation category or severity' using errcode='22023';end if;
 if coalesce(cardinality(p_event_types),0) not between 1 and 10 or exists(select 1 from unnest(p_event_types) x where length(x) not between 2 and 100) then raise exception 'Provide 1–10 valid event types' using errcode='22023';end if;
 if coalesce(cardinality(p_severity_in),0) not between 1 and 5 or exists(select 1 from unnest(p_severity_in) x where x not in ('p1','p2','p3','p4','informational')) then raise exception 'Invalid severity filter' using errcode='22023';end if;
 if p_minimum_events not between 2 and 100 or p_window_minutes not between 1 and 60 or p_minimum_distinct_sources not between 1 and 20 or p_minimum_distinct_sources>p_minimum_events then raise exception 'Invalid event threshold, time window or source diversity' using errcode='22023';end if;
 if (select count(*) from public.company_workspace_correlation_rules where workspace_id=p_workspace_id)>=50 then raise exception 'Workspace correlation rule limit reached' using errcode='54000';end if;
 insert into public.company_workspace_correlation_rules(workspace_id,name,description,category,severity,event_types,severity_in,minimum_events,window_minutes,minimum_distinct_sources,created_by)
 values(p_workspace_id,v_name,coalesce(p_description,''),p_category,p_severity,p_event_types,p_severity_in,p_minimum_events,p_window_minutes,p_minimum_distinct_sources,v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'correlation_rule.created','correlation_rule',v_id::text,jsonb_build_object('name',v_name,'event_types',p_event_types,'minimum_events',p_minimum_events,'window_minutes',p_window_minutes));
 return jsonb_build_object('id',v_id,'name',v_name,'enabled',true);
end; $$;

create or replace function public.get_company_workspace_correlation_rules(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'description',r.description,'category',r.category,'severity',r.severity,'event_types',r.event_types,'severity_in',r.severity_in,'minimum_events',r.minimum_events,'window_minutes',r.window_minutes,'minimum_distinct_sources',r.minimum_distinct_sources,'enabled',r.enabled,'created_at',r.created_at,'match_count',(select count(*) from public.company_workspace_correlation_matches m where m.workspace_id=r.workspace_id and m.rule_id=r.id)) order by r.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_correlation_rules r where r.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.set_company_workspace_correlation_rule_enabled(p_workspace_id uuid,p_rule_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_name text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can change correlation rules' using errcode='42501';end if;
 update public.company_workspace_correlation_rules set enabled=p_enabled,updated_at=now() where workspace_id=p_workspace_id and id=p_rule_id and enabled is distinct from p_enabled returning name into v_name;
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Correlation rule not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'correlation_rule.enabled' else 'correlation_rule.disabled' end,'correlation_rule',p_rule_id::text,jsonb_build_object('name',v_name));
 return true;
end; $$;

create or replace function public.evaluate_company_workspace_correlation_rules()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_rule public.company_workspace_correlation_rules%rowtype;v_window timestamptz;v_count integer;v_sources integer;v_alert_id uuid;v_key text;v_source public.company_workspace_event_sources%rowtype;v_summary text;v_match_inserted boolean;
begin
 if length(trim(new.asset_tag))=0 then return new;end if;
 select * into v_source from public.company_workspace_event_sources where id=new.source_id and workspace_id=new.workspace_id;
 if not found then return new;end if;
 for v_rule in select * from public.company_workspace_correlation_rules where workspace_id=new.workspace_id and enabled and new.event_type=any(event_types) and new.severity=any(severity_in) loop
  v_window:=date_bin(make_interval(mins=>v_rule.window_minutes),new.occurred_at,timestamptz '2000-01-01 00:00:00+00');
  select count(*),count(distinct source_id) into v_count,v_sources
  from public.company_workspace_security_events
  where workspace_id=new.workspace_id and asset_tag=new.asset_tag
    and event_type=any(v_rule.event_types) and severity=any(v_rule.severity_in)
    and occurred_at>=v_window and occurred_at<v_window+make_interval(mins=>v_rule.window_minutes);
  if v_count<v_rule.minimum_events or v_sources<v_rule.minimum_distinct_sources then continue;end if;
  v_key:='COR-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
  select left(string_agg(title,'; ' order by occurred_at desc),2800) into v_summary
  from (select title,occurred_at from public.company_workspace_security_events where workspace_id=new.workspace_id and asset_tag=new.asset_tag and event_type=any(v_rule.event_types) and severity=any(v_rule.severity_in) and occurred_at>=v_window and occurred_at<v_window+make_interval(mins=>v_rule.window_minutes) order by occurred_at desc limit 20) recent;
  insert into public.company_workspace_alerts(workspace_id,alert_key,title,category,severity,status,source,rule_name,description,observed_at,created_by)
  values(new.workspace_id,v_key,left(v_rule.name||': correlated activity on '||new.asset_tag,160),v_rule.category,v_rule.severity,'new','other',v_rule.name,coalesce(v_summary,''),new.occurred_at,v_source.created_by)
  returning id into v_alert_id;
  insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
  values(new.workspace_id,v_alert_id,null,'correlation.rule_matched','Automatically generated by the event correlation engine',jsonb_build_object('rule_id',v_rule.id,'asset_tag',new.asset_tag,'window_start',v_window,'event_count',v_count,'source_count',v_sources));
  insert into public.company_workspace_correlation_matches(workspace_id,rule_id,asset_tag,window_start,alert_id,event_count,source_count)
  values(new.workspace_id,v_rule.id,new.asset_tag,v_window,v_alert_id,v_count,v_sources)
  on conflict(workspace_id,rule_id,asset_tag,window_start) do nothing;
  v_match_inserted:=found;
  if not v_match_inserted then delete from public.company_workspace_alert_events where workspace_id=new.workspace_id and alert_id=v_alert_id;delete from public.company_workspace_alerts where workspace_id=new.workspace_id and id=v_alert_id;end if;
  if v_match_inserted then
   insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
   values(new.workspace_id,v_source.created_by,'correlation.alert_created','alert',v_alert_id::text,jsonb_build_object('rule_id',v_rule.id,'asset_tag',new.asset_tag,'event_count',v_count,'source_count',v_sources));
  end if;
 end loop;
 return new;
end; $$;
drop trigger if exists company_workspace_correlation_event_trigger on public.company_workspace_security_events;
create trigger company_workspace_correlation_event_trigger after insert on public.company_workspace_security_events for each row execute function public.evaluate_company_workspace_correlation_rules();

revoke all on function public.create_company_workspace_correlation_rule(uuid,text,text,text,text,text[],text[],integer,integer,integer) from public,anon;
revoke all on function public.get_company_workspace_correlation_rules(uuid) from public,anon;
revoke all on function public.set_company_workspace_correlation_rule_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.evaluate_company_workspace_correlation_rules() from public,anon,authenticated;
grant execute on function public.create_company_workspace_correlation_rule(uuid,text,text,text,text,text[],text[],integer,integer,integer) to authenticated;
grant execute on function public.get_company_workspace_correlation_rules(uuid) to authenticated;
grant execute on function public.set_company_workspace_correlation_rule_enabled(uuid,uuid,boolean) to authenticated;
