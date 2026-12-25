-- CyberBreach Phase 24: workspace-scoped live threat feed connector registry.
-- Provider API credentials remain in Supabase Edge Function secrets; never store them in browser-visible rows.

create table if not exists public.company_workspace_threat_connectors (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 provider text not null check(provider in ('otx','urlhaus','threatfox')),
 enabled boolean not null default true,
 sync_interval_minutes integer not null default 360 check(sync_interval_minutes between 60 and 10080),
 last_synced_at timestamptz,
 last_sync_status text not null default 'never' check(last_sync_status in ('never','completed','partial','failed')),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,provider),
 unique(workspace_id,id),
 foreign key(workspace_id,source_id) references public.company_workspace_threat_sources(workspace_id,id) on delete cascade
);
create table if not exists public.company_workspace_threat_connector_runs (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 connector_id uuid not null,
 provider text not null check(provider in ('otx','urlhaus','threatfox')),
 status text not null check(status in ('processing','completed','partial','failed')),
 records_received integer not null default 0 check(records_received between 0 and 5000),
 records_created_or_updated integer not null default 0 check(records_created_or_updated between 0 and 5000),
 records_rejected integer not null default 0 check(records_rejected between 0 and 5000),
 error_summary text not null default '' check(length(error_summary)<=3000),
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 initiated_by uuid references auth.users(id) on delete set null,
 foreign key(workspace_id,connector_id) references public.company_workspace_threat_connectors(workspace_id,id) on delete cascade
);
create index if not exists company_threat_connectors_due_idx on public.company_workspace_threat_connectors(enabled,last_synced_at);
create index if not exists company_threat_connector_runs_idx on public.company_workspace_threat_connector_runs(workspace_id,started_at desc);
alter table public.company_workspace_threat_connectors enable row level security;
alter table public.company_workspace_threat_connector_runs enable row level security;
revoke all on public.company_workspace_threat_connectors,public.company_workspace_threat_connector_runs from public,anon,authenticated;

create or replace function public.create_company_workspace_threat_connector(
 p_workspace_id uuid,p_provider text,p_source_name text,p_trust_score integer default 60,
 p_tlp_label text default 'amber',p_sync_interval_minutes integer default 360
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_source_id uuid;v_connector_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can configure connectors' using errcode='42501';end if;
 if p_provider not in ('otx','urlhaus','threatfox') then raise exception 'Unsupported threat intelligence provider' using errcode='22023';end if;
 if length(trim(coalesce(p_source_name,''))) not between 2 and 120 or p_trust_score not between 0 and 100
  or p_tlp_label not in ('clear','green','amber','red') or p_sync_interval_minutes not between 60 and 10080 then
  raise exception 'Invalid source or connector settings' using errcode='22023';
 end if;
 insert into public.company_workspace_threat_sources(workspace_id,source_name,source_type,source_reference,trust_score,tlp_label,created_by)
 values(p_workspace_id,trim(p_source_name),'manual-json','provider:'||p_provider,p_trust_score,p_tlp_label,v_user)
 on conflict(workspace_id,source_name) do update set source_reference=excluded.source_reference,trust_score=excluded.trust_score,
 tlp_label=excluded.tlp_label,enabled=true,updated_at=now() returning id into v_source_id;
 insert into public.company_workspace_threat_connectors(workspace_id,source_id,provider,sync_interval_minutes,created_by)
 values(p_workspace_id,v_source_id,p_provider,p_sync_interval_minutes,v_user)
 on conflict(workspace_id,provider) do update set source_id=excluded.source_id,enabled=true,
 sync_interval_minutes=excluded.sync_interval_minutes,updated_at=now()
 returning id into v_connector_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_connector.configured','threat_connector',v_connector_id::text,
 jsonb_build_object('provider',p_provider,'sync_interval_minutes',p_sync_interval_minutes,'source_id',v_source_id));
 return jsonb_build_object('id',v_connector_id,'source_id',v_source_id,'provider',p_provider,'enabled',true);
end;$$;

create or replace function public.get_company_workspace_threat_connectors(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',c.id,'provider',c.provider,'enabled',c.enabled,'sync_interval_minutes',c.sync_interval_minutes,
  'last_synced_at',c.last_synced_at,'last_sync_status',c.last_sync_status,'source_id',c.source_id,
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

create or replace function public.set_company_workspace_threat_connector_enabled(
 p_workspace_id uuid,p_connector_id uuid,p_enabled boolean
)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can manage connectors' using errcode='42501';end if;
 update public.company_workspace_threat_connectors set enabled=p_enabled,updated_at=now()
 where workspace_id=p_workspace_id and id=p_connector_id and enabled is distinct from p_enabled;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Connector not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'threat_connector.enabled' else 'threat_connector.disabled' end,
 'threat_connector',p_connector_id::text,jsonb_build_object('enabled',p_enabled));
 return true;
end;$$;

-- Called only by the Edge Function using the service-role JWT. It restores the initiating
-- user's identity for the existing membership-checked ingestion RPC inside this transaction.
create or replace function public.ingest_company_workspace_connector_batch(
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
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=p_actor_id;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Connector owner no longer has permission' using errcode='42501';end if;
 if jsonb_typeof(p_records)<>'array' or jsonb_array_length(p_records)>500 then
  raise exception 'Connector batch must be a JSON array of at most 500 records' using errcode='22023';
 end if;
 insert into public.company_workspace_threat_connector_runs(workspace_id,connector_id,provider,status,records_received,initiated_by)
 values(p_workspace_id,p_connector_id,v_connector.provider,'processing',jsonb_array_length(p_records),p_actor_id)
 returning id into v_run;
 if jsonb_array_length(p_records)=0 then
  update public.company_workspace_threat_connector_runs set status='completed',finished_at=now() where id=v_run;
  update public.company_workspace_threat_connectors set last_synced_at=now(),last_sync_status='completed',updated_at=now() where id=p_connector_id;
  insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
  values(p_workspace_id,p_actor_id,'threat_connector.sync_completed','threat_connector',p_connector_id::text,
   jsonb_build_object('provider',v_connector.provider,'run_id',v_run,'records_received',0,'records_accepted',0,'records_rejected',0,'status','completed'));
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
 v_status:=case when coalesce((v_ingest->>'records_rejected')::integer,0)>0 then 'partial' else 'completed' end;
 update public.company_workspace_threat_connector_runs set status=v_status,
 records_received=coalesce((v_ingest->>'records_received')::integer,0),
 records_created_or_updated=coalesce((v_ingest->>'records_created_or_updated')::integer,0),
 records_rejected=coalesce((v_ingest->>'records_rejected')::integer,0),
 error_summary=coalesce(v_ingest->>'error_summary',''),finished_at=now() where id=v_run;
 update public.company_workspace_threat_connectors set last_synced_at=now(),last_sync_status=v_status,updated_at=now()
 where id=p_connector_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,p_actor_id,'threat_connector.sync_completed','threat_connector',p_connector_id::text,
 jsonb_build_object('provider',v_connector.provider,'run_id',v_run,'records_received',v_ingest->'records_received',
 'records_accepted',v_ingest->'records_created_or_updated','records_rejected',v_ingest->'records_rejected','status',v_status));
 return jsonb_build_object('run_id',v_run,'provider',v_connector.provider,'status',v_status,
 'records_received',v_ingest->'records_received','records_created_or_updated',v_ingest->'records_created_or_updated',
 'records_rejected',v_ingest->'records_rejected','error_summary',v_ingest->'error_summary');
end;$$;

revoke all on function public.create_company_workspace_threat_connector(uuid,text,text,integer,text,integer) from public,anon;
revoke all on function public.get_company_workspace_threat_connectors(uuid) from public,anon;
revoke all on function public.set_company_workspace_threat_connector_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.create_company_workspace_threat_connector(uuid,text,text,integer,text,integer) to authenticated;
grant execute on function public.get_company_workspace_threat_connectors(uuid) to authenticated;
grant execute on function public.set_company_workspace_threat_connector_enabled(uuid,uuid,boolean) to authenticated;
grant execute on function public.ingest_company_workspace_connector_batch(uuid,uuid,uuid,jsonb) to service_role;
