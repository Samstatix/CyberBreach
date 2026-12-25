-- CyberBreach Phase 25: automated collection, indicator provenance, history and intelligence scoring.
-- Requires Phase 24 connector registry and Phase 22/90 IOC ingestion tables.

alter table public.company_workspace_threat_connectors
 add column if not exists next_sync_at timestamptz not null default now(),
 add column if not exists last_attempt_at timestamptz,
 add column if not exists consecutive_failures integer not null default 0 check(consecutive_failures between 0 and 20);

alter table public.company_workspace_threat_indicators
 add column if not exists first_seen_at timestamptz not null default now(),
 add column if not exists last_seen_at timestamptz not null default now(),
 add column if not exists observation_count bigint not null default 1 check(observation_count>=1);

create table if not exists public.company_workspace_threat_indicator_history (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 indicator_id uuid not null,
 event_type text not null check(event_type in ('first_seen','updated','observed','disabled','enabled')),
 indicator_type text not null,
 value_norm text not null,
 source_name text not null,
 source_reference text not null default '',
 confidence integer not null,
 risk_score integer not null,
 tags text[] not null default '{}',
 expires_at timestamptz,
 observed_at timestamptz not null default now(),
 foreign key(workspace_id,indicator_id) references public.company_workspace_threat_indicators(workspace_id,id) on delete cascade
);
create index if not exists company_threat_indicator_history_recent_idx
 on public.company_workspace_threat_indicator_history(workspace_id,indicator_id,observed_at desc);
alter table public.company_workspace_threat_indicator_history enable row level security;
revoke all on public.company_workspace_threat_indicator_history from public,anon,authenticated;

create table if not exists public.company_workspace_threat_indicator_sources (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 indicator_id uuid not null,
 source_id uuid not null,
 first_seen_at timestamptz not null default now(),
 last_seen_at timestamptz not null default now(),
 observation_count bigint not null default 1 check(observation_count>=1),
 source_reference text not null default '',
 unique(workspace_id,indicator_id,source_id),
 foreign key(workspace_id,indicator_id) references public.company_workspace_threat_indicators(workspace_id,id) on delete cascade,
 foreign key(workspace_id,source_id) references public.company_workspace_threat_sources(workspace_id,id) on delete cascade
);
create index if not exists company_threat_indicator_sources_lookup_idx
 on public.company_workspace_threat_indicator_sources(workspace_id,indicator_id);
alter table public.company_workspace_threat_indicator_sources enable row level security;
revoke all on public.company_workspace_threat_indicator_sources from public,anon,authenticated;

create or replace function public.track_company_threat_indicator_observation()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if tg_op='INSERT' then
  new.first_seen_at:=coalesce(new.first_seen_at,now());
  new.last_seen_at:=coalesce(new.last_seen_at,now());
  new.observation_count:=greatest(coalesce(new.observation_count,1),1);
 else
  new.first_seen_at:=old.first_seen_at;
  if old.enabled is distinct from new.enabled
   and old.source_name is not distinct from new.source_name
   and old.source_reference is not distinct from new.source_reference
   and old.confidence is not distinct from new.confidence
   and old.risk_score is not distinct from new.risk_score
   and old.tags is not distinct from new.tags
   and old.expires_at is not distinct from new.expires_at then
   new.last_seen_at:=old.last_seen_at;
   new.observation_count:=old.observation_count;
  else
   new.last_seen_at:=now();
   new.observation_count:=old.observation_count+1;
  end if;
 end if;
 return new;
end;$$;
drop trigger if exists company_threat_indicator_observation_before on public.company_workspace_threat_indicators;
create trigger company_threat_indicator_observation_before
 before insert or update on public.company_workspace_threat_indicators
 for each row execute function public.track_company_threat_indicator_observation();

create or replace function public.append_company_threat_indicator_history()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_event text;
begin
 if tg_op='INSERT' then
  v_event:='first_seen';
 else
  v_event:=case
   when old.enabled is distinct from new.enabled then case when new.enabled then 'enabled' else 'disabled' end
   when old.source_name is distinct from new.source_name or old.source_reference is distinct from new.source_reference
    or old.confidence is distinct from new.confidence or old.risk_score is distinct from new.risk_score
    or old.tags is distinct from new.tags or old.expires_at is distinct from new.expires_at
   then 'updated' else 'observed' end;
 end if;
 insert into public.company_workspace_threat_indicator_history(
  workspace_id,indicator_id,event_type,indicator_type,value_norm,source_name,source_reference,
  confidence,risk_score,tags,expires_at,observed_at
 ) values(new.workspace_id,new.id,v_event,new.indicator_type,new.value_norm,new.source_name,
  new.source_reference,new.confidence,new.risk_score,new.tags,new.expires_at,new.last_seen_at);
 return new;
end;$$;
revoke all on function public.track_company_threat_indicator_observation() from public,anon,authenticated;\nrevoke all on function public.append_company_threat_indicator_history() from public,anon,authenticated;\ndrop trigger if exists company_threat_indicator_history_after on public.company_workspace_threat_indicators;
create trigger company_threat_indicator_history_after
 after insert or update on public.company_workspace_threat_indicators
 for each row execute function public.append_company_threat_indicator_history();

create or replace function public.claim_due_company_workspace_threat_connectors(p_limit integer default 10)
returns table(id uuid,workspace_id uuid,provider text,created_by uuid)
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'Service role required' using errcode='42501';end if;
 if p_limit not between 1 and 20 then raise exception 'Claim limit must be between 1 and 20' using errcode='22023';end if;
 return query
 with due as (
  select c.id from public.company_workspace_threat_connectors c
  where c.enabled and c.next_sync_at<=now()
   and (c.last_attempt_at is null or c.last_attempt_at<now()-interval '2 minutes')
  order by c.next_sync_at,c.created_at limit p_limit
  for update skip locked
 ), claimed as (
  update public.company_workspace_threat_connectors c
  set last_attempt_at=now(),next_sync_at=now()+interval '10 minutes',updated_at=now()
  from due where c.id=due.id
  returning c.id,c.workspace_id,c.provider,c.created_by
 )
 select claimed.id,claimed.workspace_id,claimed.provider,claimed.created_by from claimed;
end;$$;
revoke all on function public.claim_due_company_workspace_threat_connectors(integer) from public,anon,authenticated;
grant execute on function public.claim_due_company_workspace_threat_connectors(integer) to service_role;

create or replace function public.get_company_workspace_threat_intelligence_scores(p_workspace_id uuid,p_limit integer default 100)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_limit not between 1 and 200 then raise exception 'Limit must be between 1 and 200' using errcode='22023';end if;
 select coalesce(jsonb_agg(x.item order by x.score desc),'[]'::jsonb) into v_result
 from (
  select jsonb_build_object(
   'id',i.id,'indicator_type',i.indicator_type,'value',i.value,'source_name',i.source_name,
   'confidence',i.confidence,'risk_score',i.risk_score,'first_seen_at',i.first_seen_at,
   'last_seen_at',i.last_seen_at,'observation_count',i.observation_count,
   'source_count',coalesce(s.source_count,0),'average_source_trust',coalesce(s.avg_trust,0),
   'freshness_score',case when i.last_seen_at>=now()-interval '1 day' then 100
    when i.last_seen_at>=now()-interval '7 days' then 80
    when i.last_seen_at>=now()-interval '30 days' then 55 else 20 end,
   'intelligence_score',round((
    i.confidence*0.35 +
    coalesce(s.avg_trust,50)*0.25 +
    (case when i.last_seen_at>=now()-interval '1 day' then 100
      when i.last_seen_at>=now()-interval '7 days' then 80
      when i.last_seen_at>=now()-interval '30 days' then 55 else 20 end)*0.20 +
    (case when coalesce(s.source_count,0)>=3 then 100
      when coalesce(s.source_count,0)=2 then 75
      when coalesce(s.source_count,0)=1 then 45 else 0 end)*0.20
   )::numeric,1),
   'expires_at',i.expires_at,'enabled',i.enabled
  ) item,
  (i.confidence*0.35 + coalesce(s.avg_trust,50)*0.25 +
   (case when i.last_seen_at>=now()-interval '1 day' then 100 when i.last_seen_at>=now()-interval '7 days' then 80 when i.last_seen_at>=now()-interval '30 days' then 55 else 20 end)*0.20 +
   (case when coalesce(s.source_count,0)>=3 then 100 when coalesce(s.source_count,0)=2 then 75 when coalesce(s.source_count,0)=1 then 45 else 0 end)*0.20) score
  from public.company_workspace_threat_indicators i
  left join lateral (
   select count(*)::integer source_count,avg(src.trust_score)::numeric avg_trust
   from public.company_workspace_threat_indicator_sources a
   join public.company_workspace_threat_sources src on src.workspace_id=a.workspace_id and src.id=a.source_id
   where a.workspace_id=i.workspace_id and a.indicator_id=i.id and src.enabled
  ) s on true
  where i.workspace_id=p_workspace_id and i.enabled and (i.expires_at is null or i.expires_at>now())
  order by score desc,i.last_seen_at desc limit p_limit
 ) x;
 return v_result;
end;$$;
revoke all on function public.get_company_workspace_threat_intelligence_scores(uuid,integer) from public,anon;
grant execute on function public.get_company_workspace_threat_intelligence_scores(uuid,integer) to authenticated;

create or replace function public.get_company_workspace_threat_indicator_history(p_workspace_id uuid,p_indicator_id uuid,p_limit integer default 50)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_limit not between 1 and 100 then raise exception 'Limit must be between 1 and 100' using errcode='22023';end if;
 if not exists(select 1 from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and id=p_indicator_id) then
  raise exception 'Indicator not found in this workspace' using errcode='P0002';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',h.id,'event_type',h.event_type,'source_name',h.source_name,
  'source_reference',h.source_reference,'confidence',h.confidence,'risk_score',h.risk_score,'tags',h.tags,
  'expires_at',h.expires_at,'observed_at',h.observed_at) order by h.observed_at desc),'[]'::jsonb)
 into v_result from (
  select * from public.company_workspace_threat_indicator_history
  where workspace_id=p_workspace_id and indicator_id=p_indicator_id
  order by observed_at desc limit p_limit
 ) h;
 return v_result;
end;$$;
revoke all on function public.get_company_workspace_threat_indicator_history(uuid,uuid,integer) from public,anon;
grant execute on function public.get_company_workspace_threat_indicator_history(uuid,uuid,integer) to authenticated;

-- Replace the Phase 24 wrapper so every accepted connector observation is attributed to its
-- workspace source, enabling source corroboration scoring without overwriting provenance.
create or replace function public.ingest_company_workspace_connector_batch(
 p_workspace_id uuid,p_connector_id uuid,p_actor_id uuid,p_records jsonb
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_connector public.company_workspace_threat_connectors%rowtype;
 v_role text;v_run uuid;v_old_sub text;v_old_role text;v_ingest jsonb;v_status text;
 v_record jsonb;v_type text;v_value text;v_indicator_id uuid;v_reference text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'Service role required' using errcode='42501';end if;
 select * into v_connector from public.company_workspace_threat_connectors
 where workspace_id=p_workspace_id and id=p_connector_id and enabled for update;
 if not found then raise exception 'Enabled connector not found' using errcode='P0002';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_actor_id;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Connector owner no longer has permission' using errcode='42501';end if;
 if jsonb_typeof(p_records)<>'array' or jsonb_array_length(p_records)>500 then raise exception 'Connector batch must be a JSON array of at most 500 records' using errcode='22023';end if;
 insert into public.company_workspace_threat_connector_runs(workspace_id,connector_id,provider,status,records_received,initiated_by)
 values(p_workspace_id,p_connector_id,v_connector.provider,'processing',jsonb_array_length(p_records),p_actor_id) returning id into v_run;
 if jsonb_array_length(p_records)=0 then
  update public.company_workspace_threat_connector_runs set status='completed',finished_at=now() where id=v_run;
  update public.company_workspace_threat_connectors set last_synced_at=now(),last_sync_status='completed',
   consecutive_failures=0,last_attempt_at=now(),next_sync_at=now()+make_interval(mins=>v_connector.sync_interval_minutes),updated_at=now()
   where id=p_connector_id;
  return jsonb_build_object('run_id',v_run,'provider',v_connector.provider,'status','completed',
   'records_received',0,'records_created_or_updated',0,'records_rejected',0,'error_summary','');
 end if;
 v_old_sub:=current_setting('request.jwt.claim.sub',true);
 v_old_role:=current_setting('request.jwt.claim.role',true);
 perform set_config('request.jwt.claim.sub',p_actor_id::text,true);
 perform set_config('request.jwt.claim.role','authenticated',true);
 begin
  v_ingest:=public.ingest_company_workspace_threat_feed_batch(p_workspace_id,v_connector.source_id,p_records);
 exception when others then
  perform set_config('request.jwt.claim.sub',coalesce(v_old_sub,''),true);
  perform set_config('request.jwt.claim.role',coalesce(v_old_role,'service_role'),true);
  raise;
 end;
 perform set_config('request.jwt.claim.sub',coalesce(v_old_sub,''),true);
 perform set_config('request.jwt.claim.role',coalesce(v_old_role,'service_role'),true);
 for v_record in select value from jsonb_array_elements(p_records) loop
  v_type:=lower(coalesce(v_record->>'indicator_type',''));
  if v_type in ('ipv4','ip-address') then v_type:='ip';end if;
  v_value:=lower(trim(coalesce(v_record->>'value','')));
  v_reference:=left(coalesce(v_record->>'source_reference',''),500);
  if v_type in ('ip','domain','url','email','md5','sha1','sha256') and length(v_value) between 3 and 500 then
   select id into v_indicator_id from public.company_workspace_threat_indicators
   where workspace_id=p_workspace_id and indicator_type=v_type and value_norm=v_value;
   if v_indicator_id is not null then
    insert into public.company_workspace_threat_indicator_sources(workspace_id,indicator_id,source_id,source_reference)
    values(p_workspace_id,v_indicator_id,v_connector.source_id,v_reference)
    on conflict(workspace_id,indicator_id,source_id) do update set last_seen_at=now(),
     observation_count=public.company_workspace_threat_indicator_sources.observation_count+1,
     source_reference=excluded.source_reference;
   end if;
  end if;
 end loop;
 v_status:=case when coalesce((v_ingest->>'records_rejected')::integer,0)>0 then 'partial' else 'completed' end;
 update public.company_workspace_threat_connector_runs set status=v_status,
  records_received=coalesce((v_ingest->>'records_received')::integer,0),
  records_created_or_updated=coalesce((v_ingest->>'records_created_or_updated')::integer,0),
  records_rejected=coalesce((v_ingest->>'records_rejected')::integer,0),
  error_summary=coalesce(v_ingest->>'error_summary',''),finished_at=now() where id=v_run;
 update public.company_workspace_threat_connectors set last_synced_at=now(),last_sync_status=v_status,
  consecutive_failures=0,last_attempt_at=now(),next_sync_at=now()+make_interval(mins=>v_connector.sync_interval_minutes),updated_at=now()
 where id=p_connector_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,p_actor_id,'threat_connector.sync_completed','threat_connector',p_connector_id::text,
 jsonb_build_object('provider',v_connector.provider,'run_id',v_run,'records_received',v_ingest->'records_received',
 'records_accepted',v_ingest->'records_created_or_updated','records_rejected',v_ingest->'records_rejected','status',v_status));
 return jsonb_build_object('run_id',v_run,'provider',v_connector.provider,'status',v_status,
  'records_received',v_ingest->'records_received','records_created_or_updated',v_ingest->'records_created_or_updated',
  'records_rejected',v_ingest->'records_rejected','error_summary',v_ingest->'error_summary');
end;$$;
revoke all on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb) to service_role;


create or replace function public.get_company_workspace_threat_connectors(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',c.id,'provider',c.provider,'enabled',c.enabled,'sync_interval_minutes',c.sync_interval_minutes,
  'last_synced_at',c.last_synced_at,'last_attempt_at',c.last_attempt_at,'next_sync_at',c.next_sync_at,
  'consecutive_failures',c.consecutive_failures,'last_sync_status',c.last_sync_status,'source_id',c.source_id,
  'source_name',s.source_name,'trust_score',s.trust_score,'tlp_label',s.tlp_label,
  'last_run',(select jsonb_build_object('status',r.status,'records_received',r.records_received,
   'records_created_or_updated',r.records_created_or_updated,'records_rejected',r.records_rejected,
   'error_summary',r.error_summary,'started_at',r.started_at)
   from public.company_workspace_threat_connector_runs r where r.workspace_id=c.workspace_id and r.connector_id=c.id
   order by r.started_at desc limit 1)
 ) order by c.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_threat_connectors c
 join public.company_workspace_threat_sources s on s.workspace_id=c.workspace_id and s.id=c.source_id
 where c.workspace_id=p_workspace_id;
 return v_result;
end;$$;
