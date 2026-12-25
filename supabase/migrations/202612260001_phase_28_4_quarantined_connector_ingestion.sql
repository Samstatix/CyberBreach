-- CyberBreach Phase 28.4: route all automated connector observations through quarantine.
-- Replaces the legacy active-ingestion connector RPC with a service-role-only staging RPC.
-- Provider expiry is retained and approved indicators gain source provenance only after review.

alter table public.company_workspace_threat_feed_observations
 add column if not exists expires_at timestamptz;

create or replace function public.stage_company_workspace_threat_feed_batch(
 p_workspace_id uuid,p_source_id uuid,p_records jsonb
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_source record;v_item jsonb;v_type text;v_value text;
 v_norm text;v_conf integer;v_risk integer;v_ref text;v_tags text[];v_expires timestamptz;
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
   v_ref:=trim(coalesce(v_item->>'source_reference',''));v_expires:=null;
   if nullif(trim(coalesce(v_item->>'expires_at','')),'') is not null then
    begin v_expires:=(v_item->>'expires_at')::timestamptz;exception when others then v_error:='Invalid expiry timestamp';end;
   end if;
   begin v_conf:=coalesce((v_item->>'confidence')::integer,50);exception when others then v_conf:=50;end;
   begin v_risk:=coalesce((v_item->>'risk_score')::integer,50);exception when others then v_risk:=50;end;
   if v_error is not null then null;
   elsif v_type not in ('ip','domain','url','email','md5','sha1','sha256') then v_error:='Unsupported indicator type';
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
   elsif v_expires is not null and v_expires<=now() then v_error:='Indicator is already expired';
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
   confidence,risk_score,tags,expires_at,raw_record
  ) values(p_workspace_id,p_source_id,v_type,v_value,v_norm,v_ref,v_conf,v_risk,v_tags,v_expires,v_item)
  on conflict(workspace_id,source_id,indicator_type,value_norm) do update
   set last_seen_at=now(),confidence=greatest(public.company_workspace_threat_feed_observations.confidence,excluded.confidence),
    risk_score=greatest(public.company_workspace_threat_feed_observations.risk_score,excluded.risk_score),
    source_reference=case when excluded.source_reference<>'' then excluded.source_reference else public.company_workspace_threat_feed_observations.source_reference end,
    tags=(select coalesce(array_agg(distinct tag),'{}'::text[]) from unnest(public.company_workspace_threat_feed_observations.tags||excluded.tags) tag),
    expires_at=case when excluded.expires_at is null then public.company_workspace_threat_feed_observations.expires_at else excluded.expires_at end,
    raw_record=excluded.raw_record,updated_at=now()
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
  'first_seen_at',o.first_seen_at,'last_seen_at',o.last_seen_at,'expires_at',o.expires_at,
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
 if p_approve and v_obs.expires_at is not null and v_obs.expires_at<=now() then
  update public.company_workspace_threat_feed_observations set status='expired',
   review_note='Feed indicator expired before approval.',updated_at=now()
  where workspace_id=p_workspace_id and id=p_observation_id;
  insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
  values(p_workspace_id,v_user,'threat_feed.indicator_expired','threat_feed_observation',p_observation_id::text,
   jsonb_build_object('source_id',v_obs.source_id,'expires_at',v_obs.expires_at));
  return jsonb_build_object('status','expired','indicator_id',null,'indicator_enabled',false);
 end if;
 if p_approve then
  select source_name into v_source_name from public.company_workspace_threat_sources
  where workspace_id=p_workspace_id and id=v_obs.source_id and enabled;
  if not found then raise exception 'Feed source is disabled or unavailable' using errcode='22023';end if;
  insert into public.company_workspace_threat_indicators(
   workspace_id,indicator_type,value,value_norm,source_name,source_reference,
   confidence,risk_score,tags,enabled,expires_at,created_by
  ) values(p_workspace_id,v_obs.indicator_type,v_obs.value,v_obs.value_norm,
   'Feed: '||v_source_name,v_obs.source_reference,v_obs.confidence,v_obs.risk_score,
   v_obs.tags,true,least(coalesce(v_obs.expires_at,now()+interval '30 days'),now()+interval '90 days'),v_user)
  on conflict(workspace_id,indicator_type,value_norm) do update set
   confidence=greatest(public.company_workspace_threat_indicators.confidence,excluded.confidence),
   risk_score=greatest(public.company_workspace_threat_indicators.risk_score,excluded.risk_score),
   tags=(select coalesce(array_agg(distinct tag),'{}'::text[]) from unnest(public.company_workspace_threat_indicators.tags||excluded.tags) tag),
   source_reference=case when public.company_workspace_threat_indicators.source_reference='' then excluded.source_reference else public.company_workspace_threat_indicators.source_reference end,
   updated_at=now()
  returning id into v_indicator_id;
  select enabled into v_indicator_enabled from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and id=v_indicator_id;
  insert into public.company_workspace_threat_indicator_sources(workspace_id,indicator_id,source_id,source_reference)
  values(p_workspace_id,v_indicator_id,v_obs.source_id,v_obs.source_reference)
  on conflict(workspace_id,indicator_id,source_id) do update set last_seen_at=now(),
   observation_count=public.company_workspace_threat_indicator_sources.observation_count+1,
   source_reference=case when excluded.source_reference<>'' then excluded.source_reference else public.company_workspace_threat_indicator_sources.source_reference end;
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

-- The legacy RPC is replaced below with a safe compatibility alias for older deployed Edge Functions.

create or replace function public.stage_company_workspace_connector_batch(
 p_workspace_id uuid,p_connector_id uuid,p_actor_id uuid,p_records jsonb
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_connector public.company_workspace_threat_connectors%rowtype;
 v_role text;v_run uuid;v_old_sub text;v_old_role text;v_ingest jsonb;v_status text;

begin
 if auth.role() is distinct from 'service_role' then raise exception 'Service role required' using errcode='42501';end if;
 select * into v_connector from public.company_workspace_threat_connectors
 where workspace_id=p_workspace_id and id=p_connector_id and enabled for update;
 if not found then raise exception 'Enabled connector not found' using errcode='P0002';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_actor_id;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Connector owner no longer has permission' using errcode='42501';end if;
 if p_records is null or jsonb_typeof(p_records)<>'array' then raise exception 'Connector batch must be a JSON array' using errcode='22023';end if;
 if jsonb_array_length(p_records)>500 then raise exception 'Connector batch may contain at most 500 records' using errcode='22023';end if;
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
  v_ingest:=public.stage_company_workspace_threat_feed_batch(p_workspace_id,v_connector.source_id,p_records);
 exception when others then
  perform set_config('request.jwt.claim.sub',coalesce(v_old_sub,''),true);
  perform set_config('request.jwt.claim.role',coalesce(v_old_role,'service_role'),true);
  raise;
 end;
 perform set_config('request.jwt.claim.sub',coalesce(v_old_sub,''),true);
 perform set_config('request.jwt.claim.role',coalesce(v_old_role,'service_role'),true);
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
 'records_staged',v_ingest->'records_created_or_updated','records_rejected',v_ingest->'records_rejected','status',v_status));
 return jsonb_build_object('run_id',v_run,'provider',v_connector.provider,'status',v_status,
  'records_received',v_ingest->'records_received','records_created_or_updated',v_ingest->'records_created_or_updated',
  'records_rejected',v_ingest->'records_rejected','error_summary',v_ingest->'error_summary');
end;$$;
revoke all on function public.stage_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)
 from public,anon,authenticated,service_role;
grant execute on function public.stage_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)
 to service_role;


-- Backward-compatible name for already-deployed Edge Functions. It delegates to quarantine;
-- it no longer calls the legacy active IOC ingestion function.
create or replace function public.ingest_company_workspace_connector_batch(
 p_workspace_id uuid,p_connector_id uuid,p_actor_id uuid,p_records jsonb
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.role() is distinct from 'service_role' then
  raise exception 'Service role required' using errcode='42501';
 end if;
 return public.stage_company_workspace_connector_batch(p_workspace_id,p_connector_id,p_actor_id,p_records);
end;$$;
revoke all on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)
 from public,anon,authenticated,service_role;
grant execute on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb)
 to service_role;

