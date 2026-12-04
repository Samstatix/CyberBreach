-- CyberBreach Phase 90: tenant-scoped threat intelligence indicators and event enrichment.
create table if not exists public.company_workspace_threat_indicators (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 indicator_type text not null check(indicator_type in ('ip','domain','url','email','md5','sha1','sha256')),
 value text not null check(length(trim(value)) between 3 and 500),
 value_norm text not null check(length(value_norm) between 3 and 500),
 source_name text not null check(length(trim(source_name)) between 2 and 120),
 source_reference text not null default '' check(length(source_reference)<=500),
 confidence integer not null default 50 check(confidence between 0 and 100),
 risk_score integer not null default 50 check(risk_score between 0 and 100),
 tags text[] not null default '{}',
 enabled boolean not null default true,
 expires_at timestamptz,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id),
 unique(workspace_id,indicator_type,value_norm)
);
create index if not exists company_workspace_threat_indicators_lookup_idx on public.company_workspace_threat_indicators(workspace_id,indicator_type,value_norm) where enabled;
create table if not exists public.company_workspace_threat_matches (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 indicator_id uuid not null,
 event_id uuid not null references public.company_workspace_security_events(id) on delete cascade,
 alert_id uuid,
 matched_value text not null check(length(matched_value)<=500),
 matched_at timestamptz not null default now(),
 unique(workspace_id,indicator_id,event_id),
 foreign key(workspace_id,indicator_id) references public.company_workspace_threat_indicators(workspace_id,id) on delete cascade,
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete set null
);
create index if not exists company_workspace_threat_matches_recent_idx on public.company_workspace_threat_matches(workspace_id,matched_at desc);
alter table public.company_workspace_threat_indicators enable row level security;
alter table public.company_workspace_threat_matches enable row level security;
revoke all on public.company_workspace_threat_indicators,public.company_workspace_threat_matches from public,anon,authenticated;

create or replace function public.company_extract_event_iocs(p_payload jsonb)
returns table(indicator_type text,indicator_value text)
language sql immutable set search_path=public,pg_temp as $$
 with recursive nodes(value,key_name) as (
  select coalesce(p_payload,'{}'::jsonb),null::text
  union all
  select child.value,child.key_name
  from nodes n
  cross join lateral (
   select e.value,e.key as key_name from jsonb_each(case when jsonb_typeof(n.value)='object' then n.value else '{}'::jsonb end) e
   union all
   select a.value,null::text from jsonb_array_elements(case when jsonb_typeof(n.value)='array' then n.value else '[]'::jsonb end) a
  ) child
 )
 select case lower(key_name)
  when 'ip' then 'ip' when 'src_ip' then 'ip' when 'source_ip' then 'ip' when 'dst_ip' then 'ip' when 'destination_ip' then 'ip' when 'remote_ip' then 'ip' when 'local_ip' then 'ip' when 'ip_address' then 'ip'
  when 'domain' then 'domain' when 'hostname' then 'domain' when 'host_name' then 'domain' when 'fqdn' then 'domain'
  when 'url' then 'url' when 'uri' then 'url'
  when 'email' then 'email' when 'email_address' then 'email'
  when 'md5' then 'md5' when 'sha1' then 'sha1' when 'sha256' then 'sha256' when 'file_hash' then 'sha256' when 'hash' then 'sha256'
 end,
 lower(trim(value#>>'{}'))
 from nodes
 where jsonb_typeof(value)='string' and key_name is not null
 and lower(key_name) in ('ip','src_ip','source_ip','dst_ip','destination_ip','remote_ip','local_ip','ip_address','domain','hostname','host_name','fqdn','url','uri','email','email_address','md5','sha1','sha256','file_hash','hash')
 and length(trim(value#>>'{}')) between 3 and 500;
$$;

create or replace function public.create_company_workspace_threat_indicator(
 p_workspace_id uuid,p_indicator_type text,p_value text,p_source_name text,p_source_reference text default '',p_confidence integer default 50,p_risk_score integer default 50,p_tags text[] default '{}',p_expires_at timestamptz default null
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_value text:=trim(coalesce(p_value,''));v_source text:=trim(coalesce(p_source_name,''));v_id uuid;v_norm text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can manage threat indicators' using errcode='42501';end if;
 if p_indicator_type not in ('ip','domain','url','email','md5','sha1','sha256') or length(v_value) not between 3 and 500 or length(v_source) not between 2 and 120 then raise exception 'Invalid indicator type, value or source name' using errcode='22023';end if;
 v_norm:=lower(v_value);
 if p_indicator_type='md5' and v_norm !~ '^[a-f0-9]{32}$' then raise exception 'Invalid MD5 indicator' using errcode='22023';end if;
 if p_indicator_type='sha1' and v_norm !~ '^[a-f0-9]{40}$' then raise exception 'Invalid SHA-1 indicator' using errcode='22023';end if;
 if p_indicator_type='sha256' and v_norm !~ '^[a-f0-9]{64}$' then raise exception 'Invalid SHA-256 indicator' using errcode='22023';end if;
 if p_indicator_type='email' and v_norm !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid email indicator' using errcode='22023';end if;
 if p_indicator_type='domain' and (v_norm like '%/%' or v_norm like '% %' or position('.' in v_norm)=0) then raise exception 'Invalid domain indicator' using errcode='22023';end if;
 if p_indicator_type='url' and v_norm !~ '^https?://' then raise exception 'URL indicators must use HTTP or HTTPS' using errcode='22023';end if;
 if p_indicator_type='ip' then begin perform v_value::inet;exception when others then raise exception 'Invalid IP indicator' using errcode='22023';end;end if;
 if p_confidence not between 0 and 100 or p_risk_score not between 0 and 100 or coalesce(cardinality(p_tags),0)>20 then raise exception 'Invalid confidence, risk score or tag count' using errcode='22023';end if;
 if exists(select 1 from unnest(coalesce(p_tags,'{}')) t where length(t)>40) then raise exception 'Indicator tags must be 40 characters or fewer' using errcode='22023';end if;
 insert into public.company_workspace_threat_indicators(workspace_id,indicator_type,value,value_norm,source_name,source_reference,confidence,risk_score,tags,expires_at,created_by)
 values(p_workspace_id,p_indicator_type,v_value,v_norm,v_source,coalesce(p_source_reference,''),p_confidence,p_risk_score,coalesce(p_tags,'{}'),p_expires_at,v_user)
 on conflict(workspace_id,indicator_type,value_norm) do update set source_name=excluded.source_name,source_reference=excluded.source_reference,confidence=excluded.confidence,risk_score=excluded.risk_score,tags=excluded.tags,expires_at=excluded.expires_at,enabled=true,updated_at=now()
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_indicator.upserted','threat_indicator',v_id::text,jsonb_build_object('type',p_indicator_type,'source',v_source,'confidence',p_confidence,'risk_score',p_risk_score));
 return jsonb_build_object('id',v_id,'indicator_type',p_indicator_type,'value',v_value,'confidence',p_confidence,'risk_score',p_risk_score,'enabled',true);
end; $$;

create or replace function public.get_company_workspace_threat_indicators(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'indicator_type',i.indicator_type,'value',i.value,'source_name',i.source_name,'source_reference',i.source_reference,'confidence',i.confidence,'risk_score',i.risk_score,'tags',i.tags,'enabled',i.enabled,'expires_at',i.expires_at,'created_at',i.created_at,'match_count',(select count(*) from public.company_workspace_threat_matches m where m.workspace_id=i.workspace_id and m.indicator_id=i.id)) order by i.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_threat_indicators i where i.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.set_company_workspace_threat_indicator_enabled(p_workspace_id uuid,p_indicator_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can change threat indicators' using errcode='42501';end if;
 update public.company_workspace_threat_indicators set enabled=p_enabled,updated_at=now() where workspace_id=p_workspace_id and id=p_indicator_id and enabled is distinct from p_enabled;
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Threat indicator not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'threat_indicator.enabled' else 'threat_indicator.disabled' end,'threat_indicator',p_indicator_id::text,'{}'::jsonb);
 return true;
end; $$;

create or replace function public.enrich_company_workspace_event_with_threat_intel()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_ioc record;v_indicator public.company_workspace_threat_indicators%rowtype;v_match_id uuid;v_alert_id uuid;v_key text;v_category text;v_title text;v_source public.company_workspace_event_sources%rowtype;
begin
 select * into v_source from public.company_workspace_event_sources where id=new.source_id and workspace_id=new.workspace_id;
 if not found then return new;end if;
 for v_ioc in select distinct indicator_type,indicator_value from public.company_extract_event_iocs(new.payload)
 union select 'domain',lower(trim(new.asset_tag)) where length(trim(new.asset_tag))>=3 loop
  select * into v_indicator from public.company_workspace_threat_indicators
  where workspace_id=new.workspace_id and indicator_type=v_ioc.indicator_type and value_norm=v_ioc.indicator_value
    and enabled and (expires_at is null or expires_at>now()) and confidence>=50;
  if not found then continue;end if;
  insert into public.company_workspace_threat_matches(workspace_id,indicator_id,event_id,matched_value)
  values(new.workspace_id,v_indicator.id,new.id,v_ioc.indicator_value)
  on conflict(workspace_id,indicator_id,event_id) do nothing returning id into v_match_id;
  if v_match_id is null then continue;end if;
  if v_indicator.risk_score>=85 and v_indicator.confidence>=80 then
   v_category:=case when v_indicator.indicator_type in ('md5','sha1','sha256') then 'malware' when v_indicator.indicator_type='email' then 'phishing' else 'network' end;
   v_title:=left('Threat intelligence match: '||v_indicator.indicator_type||' on '||coalesce(new.asset_tag,'asset'),160);
   v_key:='IOC-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
   insert into public.company_workspace_alerts(workspace_id,alert_key,title,category,severity,status,source,rule_name,description,observed_at,created_by)
   values(new.workspace_id,v_key,v_title,v_category,case when v_indicator.risk_score>=95 then 'p1' else 'p2' end,'new','other','Threat intelligence: '||v_indicator.source_name,left('Matched '||v_indicator.indicator_type||' indicator '||v_indicator.value||'. Event: '||new.title,3000),new.occurred_at,v_source.created_by)
   returning id into v_alert_id;
   update public.company_workspace_threat_matches set alert_id=v_alert_id where id=v_match_id;
   insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
   values(new.workspace_id,v_alert_id,null,'threat_intel.match','High-confidence threat indicator matched an ingested event',jsonb_build_object('indicator_id',v_indicator.id,'event_id',new.id,'risk_score',v_indicator.risk_score,'confidence',v_indicator.confidence));
   insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
   values(new.workspace_id,v_source.created_by,'threat_intel.alert_created','alert',v_alert_id::text,jsonb_build_object('indicator_id',v_indicator.id,'event_id',new.id,'risk_score',v_indicator.risk_score));
  end if;
 end loop;
 return new;
end; $$;
drop trigger if exists company_workspace_threat_intel_event_trigger on public.company_workspace_security_events;
create trigger company_workspace_threat_intel_event_trigger after insert on public.company_workspace_security_events for each row execute function public.enrich_company_workspace_event_with_threat_intel();

revoke all on function public.company_extract_event_iocs(jsonb) from public,anon,authenticated;
revoke all on function public.create_company_workspace_threat_indicator(uuid,text,text,text,text,integer,integer,text[],timestamptz) from public,anon;
revoke all on function public.get_company_workspace_threat_indicators(uuid) from public,anon;
revoke all on function public.set_company_workspace_threat_indicator_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.enrich_company_workspace_event_with_threat_intel() from public,anon,authenticated;
grant execute on function public.create_company_workspace_threat_indicator(uuid,text,text,text,text,integer,integer,text[],timestamptz) to authenticated;
grant execute on function public.get_company_workspace_threat_indicators(uuid) to authenticated;
grant execute on function public.set_company_workspace_threat_indicator_enabled(uuid,uuid,boolean) to authenticated;
