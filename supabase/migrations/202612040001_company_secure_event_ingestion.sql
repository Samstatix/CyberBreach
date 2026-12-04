-- CyberBreach Phase 85: authenticated, replay-resistant security event ingestion.
create table if not exists public.company_workspace_event_sources (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 name text not null check(length(trim(name)) between 3 and 100),
 source_type text not null check(source_type in ('siem','edr','cloud','email','network','other')),
 key_prefix text not null check(length(key_prefix)=12),
 key_digest bytea not null check(octet_length(key_digest)=32),
 enabled boolean not null default true,
 last_received_at timestamptz,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 revoked_at timestamptz,
 unique(workspace_id,id),
 unique(key_digest)
);
create index if not exists company_workspace_event_sources_workspace_idx on public.company_workspace_event_sources(workspace_id,created_at desc);
create table if not exists public.company_workspace_security_events (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 external_id text not null check(length(external_id) between 1 and 160),
 event_type text not null check(length(event_type) between 2 and 100),
 severity text not null check(severity in ('p1','p2','p3','p4','informational')),
 title text not null check(length(trim(title)) between 3 and 200),
 description text not null default '' check(length(description)<=3000),
 asset_tag text not null default '' check(length(asset_tag)<=100),
 occurred_at timestamptz not null,
 received_at timestamptz not null default now(),
 payload jsonb not null default '{}'::jsonb check(jsonb_typeof(payload)='object' and pg_column_size(payload)<=12000),
 unique(workspace_id,source_id,external_id),
 foreign key(workspace_id,source_id) references public.company_workspace_event_sources(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_security_events_recent_idx on public.company_workspace_security_events(workspace_id,received_at desc);
create index if not exists company_workspace_security_events_type_idx on public.company_workspace_security_events(workspace_id,event_type,occurred_at desc);
alter table public.company_workspace_event_sources enable row level security;
alter table public.company_workspace_security_events enable row level security;
revoke all on public.company_workspace_event_sources,public.company_workspace_security_events from public,anon,authenticated;

create or replace function public.create_company_workspace_event_source(p_workspace_id uuid,p_name text,p_source_type text)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_name text:=trim(coalesce(p_name,''));v_key text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can create event sources' using errcode='42501';end if;
 if length(v_name) not between 3 and 100 or p_source_type not in ('siem','edr','cloud','email','network','other') then raise exception 'Invalid event source name or type' using errcode='22023';end if;
 if (select count(*) from public.company_workspace_event_sources where workspace_id=p_workspace_id and enabled)>=20 then raise exception 'A workspace can have at most 20 active event sources' using errcode='54000';end if;
 v_key:='cbr_evt_'||encode(extensions.gen_random_bytes(32),'hex');
 insert into public.company_workspace_event_sources(workspace_id,name,source_type,key_prefix,key_digest,created_by)
 values(p_workspace_id,v_name,p_source_type,left(v_key,12),extensions.digest(v_key,'sha256'),v_user)
 returning id into v_id;
 return jsonb_build_object('id',v_id,'name',v_name,'source_type',p_source_type,'key_prefix',left(v_key,12),'api_key',v_key,'enabled',true,'created_at',now());
end; $$;

create or replace function public.get_company_workspace_event_sources(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'source_type',source_type,'key_prefix',key_prefix,'enabled',enabled,'last_received_at',last_received_at,'created_at',created_at,'revoked_at',revoked_at) order by created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_event_sources where workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.revoke_company_workspace_event_source(p_workspace_id uuid,p_source_id uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can revoke event sources' using errcode='42501';end if;
 update public.company_workspace_event_sources set enabled=false,revoked_at=coalesce(revoked_at,now()) where workspace_id=p_workspace_id and id=p_source_id and enabled;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Active event source not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'event_source.revoked','event_source',p_source_id::text,'{}'::jsonb);
 return true;
end; $$;

-- This RPC is callable only with the Supabase service-role JWT from the Edge Function.
-- The API key is stored as a SHA-256 digest and is never returned after creation.
create or replace function public.ingest_company_workspace_security_event(
 p_api_key text,p_external_id text,p_event_type text,p_severity text,p_title text,
 p_description text,p_asset_tag text,p_occurred_at timestamptz,p_payload jsonb
) returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare v_source public.company_workspace_event_sources%rowtype;v_id uuid;v_inserted integer;
begin
 if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required' using errcode='42501';end if;
 if p_api_key is null or length(p_api_key)<40 or length(p_api_key)>100 then raise exception 'Invalid source credential' using errcode='28000';end if;
 select * into v_source from public.company_workspace_event_sources where key_digest=extensions.digest(p_api_key,'sha256') and enabled and revoked_at is null;
 if not found then raise exception 'Invalid or revoked event source credential' using errcode='28000';end if;
 if length(coalesce(p_external_id,'')) not between 1 and 160 or length(coalesce(p_event_type,'')) not between 2 and 100 or length(trim(coalesce(p_title,''))) not between 3 and 200 then raise exception 'Invalid event fields' using errcode='22023';end if;
 if p_severity not in ('p1','p2','p3','p4','informational') or length(coalesce(p_description,''))>3000 or length(coalesce(p_asset_tag,''))>100 then raise exception 'Invalid event severity or text length' using errcode='22023';end if;
 if p_payload is null or jsonb_typeof(p_payload)<>'object' or pg_column_size(p_payload)>12000 then raise exception 'Event payload must be a JSON object under 12 KB' using errcode='22023';end if;
 if p_occurred_at is null or p_occurred_at>now()+interval '5 minutes' or p_occurred_at<now()-interval '90 days' then raise exception 'Event timestamp is outside the accepted 90-day window' using errcode='22023';end if;
 if (select count(*) from public.company_workspace_security_events where source_id=v_source.id and received_at>now()-interval '1 minute')>=120 then raise exception 'Event source rate limit exceeded' using errcode='54000';end if;
 insert into public.company_workspace_security_events(workspace_id,source_id,external_id,event_type,severity,title,description,asset_tag,occurred_at,payload)
 values(v_source.workspace_id,v_source.id,p_external_id,p_event_type,p_severity,trim(p_title),coalesce(p_description,''),coalesce(p_asset_tag,''),p_occurred_at,p_payload)
 on conflict(workspace_id,source_id,external_id) do nothing returning id into v_id;
 get diagnostics v_inserted=row_count;
 update public.company_workspace_event_sources set last_received_at=now() where id=v_source.id;
 if v_inserted=0 then return jsonb_build_object('accepted',true,'duplicate',true);end if;
 return jsonb_build_object('accepted',true,'duplicate',false,'event_id',v_id);
end; $$;

revoke all on function public.create_company_workspace_event_source(uuid,text,text) from public,anon;
revoke all on function public.get_company_workspace_event_sources(uuid) from public,anon;
revoke all on function public.revoke_company_workspace_event_source(uuid,uuid) from public,anon;
revoke all on function public.ingest_company_workspace_security_event(text,text,text,text,text,text,text,timestamptz,jsonb) from public,anon,authenticated;
grant execute on function public.create_company_workspace_event_source(uuid,text,text) to authenticated;
grant execute on function public.get_company_workspace_event_sources(uuid) to authenticated;
grant execute on function public.revoke_company_workspace_event_source(uuid,uuid) to authenticated;
grant execute on function public.ingest_company_workspace_security_event(text,text,text,text,text,text,text,timestamptz,jsonb) to service_role;
