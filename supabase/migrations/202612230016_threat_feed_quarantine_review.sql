-- CyberBreach Phase 28.3: quarantine, deduplicate and govern external feed indicators.
-- Feed ingestion stages observations; only a workspace governance user can promote them
-- into the active indicator library. External HTTP fetching remains a trusted backend task.

create table if not exists public.company_workspace_threat_feed_batches (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 records_received integer not null default 0 check(records_received between 0 and 500),
 records_staged integer not null default 0 check(records_staged between 0 and 500),
 records_rejected integer not null default 0 check(records_rejected between 0 and 500),
 status text not null check(status in ('completed','partial')),
 created_by uuid not null references auth.users(id) on delete restrict,
 started_at timestamptz not null default now(),
 finished_at timestamptz not null default now()
);
create index if not exists company_workspace_threat_feed_batches_idx
 on public.company_workspace_threat_feed_batches(workspace_id,started_at desc);
alter table public.company_workspace_threat_feed_batches enable row level security;
revoke all on public.company_workspace_threat_feed_batches from public,anon,authenticated;

create table if not exists public.company_workspace_threat_feed_observations (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 indicator_type text not null check(indicator_type in ('ip','domain','url','email','md5','sha1','sha256')),
 value text not null check(length(value) between 3 and 500),
 value_norm text not null check(length(value_norm) between 3 and 500),
 source_reference text not null default '' check(length(source_reference)<=500),
 confidence integer not null check(confidence between 0 and 100),
 risk_score integer not null check(risk_score between 0 and 100),
 tags text[] not null default '{}',
 status text not null default 'pending' check(status in ('pending','approved','rejected','expired')),
 first_seen_at timestamptz not null default now(),
 last_seen_at timestamptz not null default now(),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 review_note text not null default '' check(length(review_note)<=1000),
 promoted_indicator_id uuid,
 raw_record jsonb not null default '{}'::jsonb check(jsonb_typeof(raw_record)='object' and pg_column_size(raw_record)<=4096),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,source_id,indicator_type,value_norm),
 foreign key(workspace_id,promoted_indicator_id)
  references public.company_workspace_threat_indicators(workspace_id,id),
 check((status in ('approved','rejected') and reviewed_by is not null and reviewed_at is not null) or status in ('pending','expired'))
);
create index if not exists company_workspace_threat_feed_review_idx
 on public.company_workspace_threat_feed_observations(workspace_id,status,last_seen_at desc);
alter table public.company_workspace_threat_feed_observations enable row level security;
revoke all on public.company_workspace_threat_feed_observations from public,anon,authenticated;

create or replace function public.stage_company_workspace_threat_feed_batch(
 p_workspace_id uuid,p_source_id uuid,p_records jsonb
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_source record;v_item jsonb;v_type text;v_value text;
 v_norm text;v_conf integer;v_risk integer;v_ref text;v_tags text[];
 v_received integer:=0;v_staged integer:=0;v_rejected integer:=0;v_id uuid;v_batch_id uuid;v_error text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then
  raise exception 'Only workspace governance roles can stage external feed data' using errcode='42501';end if;
 if p_records is null or jsonb_typeof(p_records)<>'array' then
  raise exception 'Batch must be a JSON array' using errcode='22023';end if;
 if jsonb_array_length(p_records) not between 1 and 500 then
  raise exception 'Batch must contain 1–500 JSON records' using errcode='22023';end if;
 select s.source_name,s.trust_score,s.enabled into v_source
 from public.company_workspace_threat_sources s
 where s.workspace_id=p_workspace_id and s.id=p_source_id;
 if not found then raise exception 'Feed source not found in this workspace' using errcode='P0002';end if;
 if not v_source.enabled then raise exception 'Feed source is disabled' using errcode='P0002';end if;

 for v_item in select value from jsonb_array_elements(p_records) loop
  v_received:=v_received+1;v_error:=null;
  if jsonb_typeof(v_item)<>'object' or pg_column_size(v_item)>4096 then
   v_error:='Record must be a JSON object no larger than 4 KB';
  else
   v_type:=lower(trim(coalesce(v_item->>'indicator_type','')));
   v_value:=trim(coalesce(v_item->>'value',''));v_norm:=lower(v_value);
   v_ref:=trim(coalesce(v_item->>'source_reference',''));
   begin v_conf:=coalesce((v_item->>'confidence')::integer,50);exception when others then v_conf:=50;end;
   begin v_risk:=coalesce((v_item->>'risk_score')::integer,50);exception when others then v_risk:=50;end;
   if v_type not in ('ip','domain','url','email','md5','sha1','sha256') then v_error:='Unsupported indicator type';
   elsif length(v_value) not between 3 and 500 then v_error:='Indicator value length is invalid';
   elsif length(v_ref)>500 then v_error:='Source reference exceeds 500 characters';
   elsif v_conf not between 0 and 100 or v_risk not between 0 and 100 then v_error:='Confidence or risk score is outside 0–100';
   elsif v_type='md5' and v_norm !~ '^[a-f0-9]{32}$' then v_error:='Invalid MD5 hash';
   elsif v_type='sha1' and v_norm !~ '^[a-f0-9]{40}$' then v_error:='Invalid SHA-1 hash';
   elsif v_type='sha256' and v_norm !~ '^[a-f0-9]{64}$' then v_error:='Invalid SHA-256 hash';
   elsif v_type='email' and v_norm !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then v_error:='Invalid email address';
   elsif v_type='domain' and (v_norm like '%/%' or v_norm like '% %' or position('.' in v_norm)=0) then v_error:='Invalid domain';
   elsif v_type='url' and v_norm !~ '^https?://' then v_error:='URL must use HTTP or HTTPS';
   elsif v_type='ip' then begin perform v_value::inet;exception when others then v_error:='Invalid IP address';end;
   end if;
  end if;

  if v_error is not null then
   v_rejected:=v_rejected+1;
   continue;
  end if;
  v_conf:=least(v_conf,v_source.trust_score);
  v_tags:=array[]::text[];
  if jsonb_typeof(v_item->'tags')='array' then
   select coalesce(array_agg(left(trim(tag.value#>>'{}'),40)),'{}'::text[]) into v_tags
   from (
    select value from jsonb_array_elements(v_item->'tags') with ordinality as t(value,ord)
    where jsonb_typeof(value)='string' and length(trim(value#>>'{}')) between 1 and 40
    order by ord limit 20
   ) tag;
  end if;
  v_id:=null;
  insert into public.company_workspace_threat_feed_observations(
   workspace_id,source_id,indicator_type,value,value_norm,source_reference,
   confidence,risk_score,tags,raw_record
  ) values(p_workspace_id,p_source_id,v_type,v_value,v_norm,v_ref,v_conf,v_risk,v_tags,v_item)
  on conflict(workspace_id,source_id,indicator_type,value_norm) do update
   set last_seen_at=now(),confidence=greatest(public.company_workspace_threat_feed_observations.confidence,excluded.confidence),
    risk_score=greatest(public.company_workspace_threat_feed_observations.risk_score,excluded.risk_score),
    source_reference=case when excluded.source_reference<>'' then excluded.source_reference else public.company_workspace_threat_feed_observations.source_reference end,
    tags=(select coalesce(array_agg(distinct tag),'{}'::text[]) from unnest(public.company_workspace_threat_feed_observations.tags||excluded.tags) tag),
    updated_at=now()
   where public.company_workspace_threat_feed_observations.status='pending'
  returning id into v_id;
  if v_id is not null then v_staged:=v_staged+1;else v_rejected:=v_rejected+1;end if;
 end loop;

 insert into public.company_workspace_threat_feed_batches(
  workspace_id,source_id,records_received,records_staged,records_rejected,status,created_by
 ) values(p_workspace_id,p_source_id,v_received,v_staged,v_rejected,
  case when v_rejected>0 then 'partial' else 'completed' end,v_user)
 returning id into v_batch_id;

 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_feed.batch_staged','threat_feed_source',p_source_id::text,
  jsonb_build_object('batch_id',v_batch_id,'received',v_received,'staged_or_refreshed',v_staged,'rejected',v_rejected));
 return jsonb_build_object('id',v_batch_id,'status','staged','records_received',v_received,
  'records_created_or_updated',v_staged,'records_rejected',v_rejected);
end;$$;

create or replace function public.get_company_workspace_threat_feed_batch_history(
 p_workspace_id uuid,p_limit integer default 40
) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',b.id,'source_id',b.source_id,'source_name',s.source_name,'status',b.status,
  'records_received',b.records_received,'records_created_or_updated',b.records_staged,
  'records_rejected',b.records_rejected,'error_summary','',
  'started_at',b.started_at,'finished_at',b.finished_at
 ) order by b.started_at desc),'[]'::jsonb)
 into v_result from (
  select * from public.company_workspace_threat_feed_batches
  where workspace_id=p_workspace_id order by started_at desc limit greatest(1,least(coalesce(p_limit,40),100))
 ) b left join public.company_workspace_threat_sources s
  on s.workspace_id=b.workspace_id and s.id=b.source_id;
 return v_result;
end;$;

create or replace function public.get_company_workspace_threat_feed_review_queue(
 p_workspace_id uuid,p_limit integer default 100
) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',o.id,'source_id',o.source_id,'source_name',s.source_name,
  'indicator_type',o.indicator_type,'value',o.value,'source_reference',o.source_reference,
  'confidence',o.confidence,'risk_score',o.risk_score,'tags',o.tags,'status',o.status,
  'first_seen_at',o.first_seen_at,'last_seen_at',o.last_seen_at,
  'reviewed_by',o.reviewed_by,'reviewed_at',o.reviewed_at,'review_note',o.review_note,
  'promoted_indicator_id',o.promoted_indicator_id
 ) order by case o.status when 'pending' then 0 when 'approved' then 1 else 2 end,o.last_seen_at desc),'[]'::jsonb)
 into v_result from (
  select * from public.company_workspace_threat_feed_observations
  where workspace_id=p_workspace_id order by last_seen_at desc limit greatest(1,least(coalesce(p_limit,100),300))
 ) o
 left join public.company_workspace_threat_sources s on s.workspace_id=o.workspace_id and s.id=o.source_id;
 return v_result;
end;$$;

create or replace function public.review_company_workspace_threat_feed_observation(
 p_workspace_id uuid,p_observation_id uuid,p_approve boolean,p_note text default ''
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_obs public.company_workspace_threat_feed_observations%rowtype;
 v_source_name text;v_indicator_id uuid;v_indicator_enabled boolean;v_note text:=trim(coalesce(p_note,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then
  raise exception 'Only workspace governance roles can approve or reject feed indicators' using errcode='42501';end if;
 if length(v_note)>1000 then raise exception 'Review note exceeds 1000 characters' using errcode='22023';end if;
 select * into v_obs from public.company_workspace_threat_feed_observations
 where workspace_id=p_workspace_id and id=p_observation_id for update;
 if not found then raise exception 'Feed observation not found in this workspace' using errcode='P0002';end if;
 if v_obs.status<>'pending' then raise exception 'Only pending observations can be reviewed' using errcode='22023';end if;
 if p_approve then
  select source_name into v_source_name from public.company_workspace_threat_sources
  where workspace_id=p_workspace_id and id=v_obs.source_id and enabled;
  if not found then raise exception 'Feed source is disabled or unavailable' using errcode='22023';end if;
  insert into public.company_workspace_threat_indicators(
   workspace_id,indicator_type,value,value_norm,source_name,source_reference,
   confidence,risk_score,tags,enabled,expires_at,created_by
  ) values(p_workspace_id,v_obs.indicator_type,v_obs.value,v_obs.value_norm,
   'Feed: '||v_source_name,v_obs.source_reference,v_obs.confidence,v_obs.risk_score,
   v_obs.tags,true,now()+interval '30 days',v_user)
  on conflict(workspace_id,indicator_type,value_norm) do update set
   confidence=greatest(public.company_workspace_threat_indicators.confidence,excluded.confidence),
   risk_score=greatest(public.company_workspace_threat_indicators.risk_score,excluded.risk_score),
   tags=(select coalesce(array_agg(distinct tag),'{}'::text[]) from unnest(public.company_workspace_threat_indicators.tags||excluded.tags) tag),
   source_reference=case when public.company_workspace_threat_indicators.source_reference='' then excluded.source_reference else public.company_workspace_threat_indicators.source_reference end,
   expires_at=case when public.company_workspace_threat_indicators.expires_at is null then null else greatest(public.company_workspace_threat_indicators.expires_at,excluded.expires_at) end,
   updated_at=now()
  returning id into v_indicator_id;
  select enabled into v_indicator_enabled from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and id=v_indicator_id;
  update public.company_workspace_threat_feed_observations set status='approved',
   reviewed_by=v_user,reviewed_at=now(),review_note=v_note,promoted_indicator_id=v_indicator_id,updated_at=now()
  where workspace_id=p_workspace_id and id=p_observation_id;
 else
  update public.company_workspace_threat_feed_observations set status='rejected',
   reviewed_by=v_user,reviewed_at=now(),review_note=v_note,updated_at=now()
  where workspace_id=p_workspace_id and id=p_observation_id;
 end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_approve then 'threat_feed.indicator_approved' else 'threat_feed.indicator_rejected' end,
  'threat_feed_observation',p_observation_id::text,
  jsonb_build_object('indicator_id',v_indicator_id,'note',v_note,'source_id',v_obs.source_id));
 return jsonb_build_object('status',case when p_approve then 'approved' else 'rejected' end,'indicator_id',v_indicator_id,'indicator_enabled',v_indicator_enabled);
end;$$;

revoke all on function public.stage_company_workspace_threat_feed_batch(uuid,uuid,jsonb) from public,anon;
revoke all on function public.get_company_workspace_threat_feed_review_queue(uuid,integer) from public,anon;
revoke all on function public.get_company_workspace_threat_feed_batch_history(uuid,integer) from public,anon;
revoke all on function public.review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text) from public,anon;
grant execute on function public.stage_company_workspace_threat_feed_batch(uuid,uuid,jsonb) to authenticated;
grant execute on function public.get_company_workspace_threat_feed_review_queue(uuid,integer) to authenticated;
grant execute on function public.get_company_workspace_threat_feed_batch_history(uuid,integer) to authenticated;
grant execute on function public.review_company_workspace_threat_feed_observation(uuid,uuid,boolean,text) to authenticated;
