-- CyberBreach Phase 22: governed threat-feed registration and normalized batch ingestion.
-- This phase accepts analyst/operator supplied normalized JSON batches.
-- It does not fetch arbitrary URLs or execute remote feed content.

create table if not exists public.company_workspace_threat_sources (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_name text not null check(length(trim(source_name)) between 2 and 120),
 source_type text not null check(source_type in ('manual-json','normalized-stix','normalized-csv')),
 source_reference text not null default '' check(length(source_reference)<=500),
 trust_score integer not null default 50 check(trust_score between 0 and 100),
 tlp_label text not null default 'clear' check(tlp_label in ('clear','green','amber','red')),
 enabled boolean not null default true,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,source_name),
 unique(workspace_id,id)
);

create table if not exists public.company_workspace_threat_feed_runs (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 status text not null check(status in ('processing','completed','partial','failed')),
 records_received integer not null default 0 check(records_received between 0 and 500),
 records_created_or_updated integer not null default 0 check(records_created_or_updated between 0 and 500),
 records_rejected integer not null default 0 check(records_rejected between 0 and 500),
 error_summary text not null default '' check(length(error_summary)<=3000),
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 initiated_by uuid not null references auth.users(id) on delete restrict,
 foreign key(workspace_id,source_id) references public.company_workspace_threat_sources(workspace_id,id) on delete cascade
);

create index if not exists company_workspace_threat_sources_workspace_idx
 on public.company_workspace_threat_sources(workspace_id,created_at desc);
create index if not exists company_workspace_threat_feed_runs_recent_idx
 on public.company_workspace_threat_feed_runs(workspace_id,started_at desc);

alter table public.company_workspace_threat_sources enable row level security;
alter table public.company_workspace_threat_feed_runs enable row level security;
revoke all on public.company_workspace_threat_sources,public.company_workspace_threat_feed_runs from public,anon,authenticated;

create or replace function public.create_company_workspace_threat_source(
 p_workspace_id uuid,p_source_name text,p_source_type text,p_source_reference text default '',
 p_trust_score integer default 50,p_tlp_label text default 'clear'
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_name text:=trim(coalesce(p_source_name,''));v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can manage threat sources' using errcode='42501';end if;
 if length(v_name) not between 2 and 120 or p_source_type not in ('manual-json','normalized-stix','normalized-csv') then raise exception 'Invalid source name or source type' using errcode='22023';end if;
 if length(coalesce(p_source_reference,''))>500 or p_trust_score not between 0 and 100 or p_tlp_label not in ('clear','green','amber','red') then raise exception 'Invalid source reference, trust score or TLP label' using errcode='22023';end if;
 insert into public.company_workspace_threat_sources(workspace_id,source_name,source_type,source_reference,trust_score,tlp_label,created_by)
 values(p_workspace_id,v_name,p_source_type,coalesce(p_source_reference,''),p_trust_score,p_tlp_label,v_user)
 on conflict(workspace_id,source_name) do update set source_type=excluded.source_type,source_reference=excluded.source_reference,
 trust_score=excluded.trust_score,tlp_label=excluded.tlp_label,enabled=true,updated_at=now()
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_feed.source_upserted','threat_source',v_id::text,
 jsonb_build_object('source_name',v_name,'source_type',p_source_type,'trust_score',p_trust_score,'tlp_label',p_tlp_label));
 return jsonb_build_object('id',v_id,'source_name',v_name,'source_type',p_source_type,'trust_score',p_trust_score,'tlp_label',p_tlp_label,'enabled',true);
end;$$;

create or replace function public.get_company_workspace_threat_sources(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',s.id,'source_name',s.source_name,'source_type',s.source_type,'source_reference',s.source_reference,
  'trust_score',s.trust_score,'tlp_label',s.tlp_label,'enabled',s.enabled,'created_at',s.created_at,
  'last_ingested_at',(select max(r.finished_at) from public.company_workspace_threat_feed_runs r where r.workspace_id=s.workspace_id and r.source_id=s.id),
  'run_count',(select count(*) from public.company_workspace_threat_feed_runs r where r.workspace_id=s.workspace_id and r.source_id=s.id)
 ) order by s.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_threat_sources s where s.workspace_id=p_workspace_id;
 return v_result;
end;$$;

create or replace function public.set_company_workspace_threat_source_enabled(
 p_workspace_id uuid,p_source_id uuid,p_enabled boolean
)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can change threat sources' using errcode='42501';end if;
 update public.company_workspace_threat_sources set enabled=p_enabled,updated_at=now()
 where workspace_id=p_workspace_id and id=p_source_id and enabled is distinct from p_enabled;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Threat source not found or already in requested state' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,case when p_enabled then 'threat_feed.source_enabled' else 'threat_feed.source_disabled' end,
 'threat_source',p_source_id::text,jsonb_build_object('enabled',p_enabled));
 return true;
end;$$;

create or replace function public.ingest_company_workspace_threat_feed_batch(
 p_workspace_id uuid,p_source_id uuid,p_records jsonb
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_source public.company_workspace_threat_sources%rowtype;
 v_run uuid;v_record jsonb;v_created integer:=0;v_rejected integer:=0;v_received integer;
 v_error text;v_errors text[]:='{}'::text[];v_tags text[];v_confidence integer;v_risk integer;v_value text;
 v_reference text;v_expires timestamptz;v_result jsonb;v_status text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can ingest threat feeds' using errcode='42501';end if;
 if jsonb_typeof(p_records)<>'array' then raise exception 'Feed payload must be a JSON array of normalized indicators' using errcode='22023';end if;
 v_received:=jsonb_array_length(p_records);
 if v_received<1 or v_received>500 then raise exception 'A feed batch must contain between 1 and 500 records' using errcode='22023';end if;
 select * into v_source from public.company_workspace_threat_sources
 where workspace_id=p_workspace_id and id=p_source_id and enabled for update;
 if not found then raise exception 'Enabled threat source not found in this workspace' using errcode='P0002';end if;

 insert into public.company_workspace_threat_feed_runs(workspace_id,source_id,status,records_received,initiated_by)
 values(p_workspace_id,p_source_id,'processing',v_received,v_user) returning id into v_run;

 for v_record in select value from jsonb_array_elements(p_records) loop
  begin
   if jsonb_typeof(v_record)<>'object' then raise exception 'Record must be a JSON object';end if;
   v_value:=trim(coalesce(v_record->>'value',''));
   v_confidence:=least(coalesce(nullif(v_record->>'confidence','')::integer,50),v_source.trust_score);
   v_risk:=coalesce(nullif(v_record->>'risk_score','')::integer,50);
   v_reference:=coalesce(v_record->>'source_reference',v_source.source_reference,'');
   if jsonb_typeof(coalesce(v_record->'tags','[]'::jsonb))<>'array' then raise exception 'tags must be a JSON array';end if;
   select coalesce(array_agg(value),'{}'::text[]) into v_tags from jsonb_array_elements_text(coalesce(v_record->'tags','[]'::jsonb));
   v_expires:=nullif(v_record->>'expires_at','')::timestamptz;
   v_result:=public.create_company_workspace_threat_indicator(
    p_workspace_id,coalesce(v_record->>'indicator_type',''),v_value,v_source.source_name,
    v_reference,v_confidence,v_risk,v_tags,v_expires
   );
   v_created:=v_created+1;
  exception when others then
   v_rejected:=v_rejected+1;
   if cardinality(v_errors)<10 then v_errors:=array_append(v_errors,'Record '|| (v_created+v_rejected)::text || ': '||left(sqlerrm,180));end if;
  end;
 end loop;

 v_status:=case when v_created=0 then 'failed' when v_rejected>0 then 'partial' else 'completed' end;
 update public.company_workspace_threat_feed_runs set status=v_status,records_created_or_updated=v_created,
 records_rejected=v_rejected,error_summary=array_to_string(v_errors,E'\n'),finished_at=now() where id=v_run;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_feed.batch_ingested','threat_feed_run',v_run::text,
 jsonb_build_object('source_id',p_source_id,'received',v_received,'created_or_updated',v_created,'rejected',v_rejected,'status',v_status));
 return jsonb_build_object('run_id',v_run,'status',v_status,'records_received',v_received,
 'records_created_or_updated',v_created,'records_rejected',v_rejected,'error_summary',array_to_string(v_errors,E'\n'));
end;$$;

create or replace function public.get_company_workspace_threat_feed_runs(p_workspace_id uuid,p_limit integer default 30)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_limit not between 1 and 100 then raise exception 'Limit must be between 1 and 100' using errcode='22023';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',r.id,'source_id',r.source_id,'source_name',s.source_name,'status',r.status,
  'records_received',r.records_received,'records_created_or_updated',r.records_created_or_updated,
  'records_rejected',r.records_rejected,'error_summary',r.error_summary,
  'started_at',r.started_at,'finished_at',r.finished_at
 ) order by r.started_at desc),'[]'::jsonb)
 into v_result from (
  select * from public.company_workspace_threat_feed_runs where workspace_id=p_workspace_id
  order by started_at desc limit p_limit
 ) r join public.company_workspace_threat_sources s on s.workspace_id=r.workspace_id and s.id=r.source_id;
 return v_result;
end;$$;

revoke all on function public.create_company_workspace_threat_source(uuid,text,text,text,integer,text) from public,anon;
revoke all on function public.get_company_workspace_threat_sources(uuid) from public,anon;
revoke all on function public.set_company_workspace_threat_source_enabled(uuid,uuid,boolean) from public,anon;
revoke all on function public.ingest_company_workspace_threat_feed_batch(uuid,uuid,jsonb) from public,anon;
revoke all on function public.get_company_workspace_threat_feed_runs(uuid,integer) from public,anon;
grant execute on function public.create_company_workspace_threat_source(uuid,text,text,text,integer,text) to authenticated;
grant execute on function public.get_company_workspace_threat_sources(uuid) to authenticated;
grant execute on function public.set_company_workspace_threat_source_enabled(uuid,uuid,boolean) to authenticated;
grant execute on function public.ingest_company_workspace_threat_feed_batch(uuid,uuid,jsonb) to authenticated;
grant execute on function public.get_company_workspace_threat_feed_runs(uuid,integer) to authenticated;
