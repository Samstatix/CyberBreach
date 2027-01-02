-- CyberBreach Phase 86: vendor-specific SIEM adapter profiles.
create table if not exists public.company_workspace_siem_integrations (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 source_id uuid not null,
 provider text not null check(provider in ('splunk','sentinel','elastic','wazuh')),
 display_name text not null check(length(trim(display_name)) between 3 and 100),
 mapping_config jsonb not null default '{}'::jsonb check(jsonb_typeof(mapping_config)='object' and pg_column_size(mapping_config)<=8192),
 enabled boolean not null default true,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id),
 unique(workspace_id,source_id),
 foreign key(workspace_id,source_id) references public.company_workspace_event_sources(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_siem_integrations_workspace_idx on public.company_workspace_siem_integrations(workspace_id,created_at desc);
alter table public.company_workspace_siem_integrations enable row level security;
revoke all on public.company_workspace_siem_integrations from public,anon,authenticated;

create or replace function public.create_company_workspace_siem_integration(
 p_workspace_id uuid,p_source_id uuid,p_provider text,p_display_name text,p_mapping_config jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_name text:=trim(coalesce(p_display_name,''));v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can configure SIEM integrations' using errcode='42501';end if;
 if p_provider not in ('splunk','sentinel','elastic','wazuh') or length(v_name) not between 3 and 100 then raise exception 'Invalid SIEM provider or integration name' using errcode='22023';end if;
 if p_mapping_config is null or jsonb_typeof(p_mapping_config)<>'object' or pg_column_size(p_mapping_config)>8192 then raise exception 'Mapping configuration must be a JSON object under 8 KB' using errcode='22023';end if;
 if not exists(select 1 from public.company_workspace_event_sources where workspace_id=p_workspace_id and id=p_source_id and source_type='siem' and enabled and revoked_at is null) then raise exception 'An active SIEM event source in this workspace is required' using errcode='22023';end if;
 insert into public.company_workspace_siem_integrations(workspace_id,source_id,provider,display_name,mapping_config,created_by)
 values(p_workspace_id,p_source_id,p_provider,v_name,p_mapping_config,v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'siem_integration.created','siem_integration',v_id::text,jsonb_build_object('provider',p_provider,'source_id',p_source_id));
 return jsonb_build_object('id',v_id,'source_id',p_source_id,'provider',p_provider,'display_name',v_name,'enabled',true,'created_at',now());
end; $$;

create or replace function public.get_company_workspace_siem_integrations(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'source_id',i.source_id,'provider',i.provider,'display_name',i.display_name,'mapping_config',i.mapping_config,'enabled',i.enabled,'source_name',s.name,'key_prefix',s.key_prefix,'created_at',i.created_at,'updated_at',i.updated_at) order by i.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_siem_integrations i join public.company_workspace_event_sources s on s.workspace_id=i.workspace_id and s.id=i.source_id
 where i.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.disable_company_workspace_siem_integration(p_workspace_id uuid,p_integration_id uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;v_source uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only workspace governance roles can disable SIEM integrations' using errcode='42501';end if;
 update public.company_workspace_siem_integrations set enabled=false,updated_at=now()
 where workspace_id=p_workspace_id and id=p_integration_id and enabled returning source_id into v_source;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Active SIEM integration not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'siem_integration.disabled','siem_integration',p_integration_id::text,jsonb_build_object('source_id',v_source));
 return true;
end; $$;

-- Service-role-only lookup used by the SIEM Edge Function after HMAC verification.
create or replace function public.get_company_workspace_siem_adapter(p_api_key text)
returns jsonb language plpgsql stable security definer set search_path=public,extensions,pg_temp as $$
declare v_result jsonb;
begin
 if coalesce(auth.role(),'')<>'service_role' then raise exception 'Service role required' using errcode='42501';end if;
 if p_api_key is null or length(p_api_key)<40 or length(p_api_key)>100 then raise exception 'Invalid source credential' using errcode='28000';end if;
 select jsonb_build_object('workspace_id',s.workspace_id,'source_id',s.id,'provider',i.provider,'integration_id',i.id,'mapping_config',i.mapping_config)
 into v_result
 from public.company_workspace_event_sources s
 join public.company_workspace_siem_integrations i on i.workspace_id=s.workspace_id and i.source_id=s.id
 where s.key_digest=extensions.digest(p_api_key,'sha256') and s.enabled and s.revoked_at is null and s.source_type='siem' and i.enabled;
 if v_result is null then raise exception 'No active SIEM adapter is configured for this source' using errcode='28000';end if;
 return v_result;
end; $$;

revoke all on function public.create_company_workspace_siem_integration(uuid,uuid,text,text,jsonb) from public,anon;
revoke all on function public.get_company_workspace_siem_integrations(uuid) from public,anon;
revoke all on function public.disable_company_workspace_siem_integration(uuid,uuid) from public,anon;
revoke all on function public.get_company_workspace_siem_adapter(text) from public,anon,authenticated;
grant execute on function public.create_company_workspace_siem_integration(uuid,uuid,text,text,jsonb) to authenticated;
grant execute on function public.get_company_workspace_siem_integrations(uuid) to authenticated;
grant execute on function public.disable_company_workspace_siem_integration(uuid,uuid) to authenticated;
grant execute on function public.get_company_workspace_siem_adapter(text) to service_role;
