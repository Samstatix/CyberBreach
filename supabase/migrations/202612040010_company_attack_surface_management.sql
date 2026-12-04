-- CyberBreach Phase 94: curated external attack-surface inventory and exposure tracking.
create table if not exists public.company_workspace_attack_surface_exposures (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null references public.company_workspaces(id) on delete cascade,asset_id uuid,
 exposure_type text not null check(exposure_type in ('domain','ip','url','cloud-resource','external-service','certificate')),
 exposure_value text not null check(length(trim(exposure_value)) between 3 and 500),normalized_value text not null check(length(normalized_value) between 3 and 500),
 service_name text not null default '' check(length(service_name)<=120),port integer check(port between 1 and 65535),public_facing boolean not null default true,
 risk_score integer not null default 50 check(risk_score between 0 and 100),status text not null default 'open' check(status in ('open','reviewing','accepted','remediated','false-positive')),
 discovery_source text not null check(length(trim(discovery_source)) between 2 and 120),evidence_reference text not null default '' check(length(evidence_reference)<=500),
 notes text not null default '' check(length(notes)<=2000),owner_id uuid references auth.users(id) on delete set null,
 first_observed_at timestamptz not null default now(),last_observed_at timestamptz not null default now(),reviewed_by uuid references auth.users(id) on delete set null,reviewed_at timestamptz,
 created_by uuid not null references auth.users(id) on delete restrict,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(workspace_id,id),unique(workspace_id,exposure_type,normalized_value),foreign key(workspace_id,asset_id) references public.company_workspace_assets(workspace_id,id) on delete restrict
);
create index if not exists company_workspace_attack_surface_priority_idx on public.company_workspace_attack_surface_exposures(workspace_id,status,risk_score desc,last_observed_at desc);
alter table public.company_workspace_attack_surface_exposures enable row level security;
revoke all on public.company_workspace_attack_surface_exposures from public,anon,authenticated;

create or replace function public.upsert_company_workspace_attack_surface_exposure(
 p_workspace_id uuid,p_asset_id uuid,p_exposure_type text,p_exposure_value text,p_service_name text,p_port integer,p_public_facing boolean,p_risk_score integer,p_discovery_source text,p_evidence_reference text,p_notes text,p_owner_id uuid default null
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_value text:=trim(coalesce(p_exposure_value,''));v_norm text;v_id uuid;v_inserted boolean;v_previous integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_exposure_type not in ('domain','ip','url','cloud-resource','external-service','certificate') or length(v_value) not between 3 and 500 then raise exception 'Invalid exposure type or value' using errcode='22023';end if;
 if p_risk_score not between 0 and 100 or (p_port is not null and p_port not between 1 and 65535) then raise exception 'Invalid risk score or port' using errcode='22023';end if;
 if length(coalesce(p_service_name,''))>120 or length(trim(coalesce(p_discovery_source,''))) not between 2 and 120 or length(coalesce(p_evidence_reference,''))>500 or length(coalesce(p_notes,''))>2000 then raise exception 'Exposure metadata exceeds allowed limits' using errcode='22023';end if;
 if p_asset_id is not null and not exists(select 1 from public.company_workspace_assets where workspace_id=p_workspace_id and id=p_asset_id) then raise exception 'Asset does not belong to this workspace' using errcode='22023';end if;
 if p_owner_id is not null and not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_owner_id) then raise exception 'Exposure owner must be a current workspace member' using errcode='22023';end if;
 v_norm:=lower(rtrim(v_value,'.'));
 select risk_score into v_previous from public.company_workspace_attack_surface_exposures where workspace_id=p_workspace_id and exposure_type=p_exposure_type and normalized_value=v_norm;
 if p_exposure_type='url' and v_norm !~ '^https?://' then raise exception 'URL exposures must use HTTP or HTTPS' using errcode='22023';end if;
 if p_exposure_type='ip' then begin perform v_value::inet;exception when others then raise exception 'Invalid IP address' using errcode='22023';end;end if;
 if p_exposure_type='domain' and (v_norm like '%/%' or v_norm like '% %' or position('.' in v_norm)=0) then raise exception 'Invalid domain name' using errcode='22023';end if;
 insert into public.company_workspace_attack_surface_exposures(workspace_id,asset_id,exposure_type,exposure_value,normalized_value,service_name,port,public_facing,risk_score,discovery_source,evidence_reference,notes,owner_id,created_by)
 values(p_workspace_id,p_asset_id,p_exposure_type,v_value,v_norm,coalesce(p_service_name,''),p_port,coalesce(p_public_facing,true),p_risk_score,trim(p_discovery_source),coalesce(p_evidence_reference,''),coalesce(p_notes,''),p_owner_id,v_user)
 on conflict(workspace_id,exposure_type,normalized_value) do update set asset_id=excluded.asset_id,service_name=excluded.service_name,port=excluded.port,public_facing=excluded.public_facing,risk_score=excluded.risk_score,discovery_source=excluded.discovery_source,evidence_reference=excluded.evidence_reference,notes=excluded.notes,owner_id=coalesce(excluded.owner_id,company_workspace_attack_surface_exposures.owner_id),last_observed_at=now(),updated_at=now()
 returning id into v_id;
 if p_risk_score>=90 and coalesce(p_public_facing,true) then
  insert into public.company_workspace_alerts(workspace_id,alert_key,title,category,severity,status,source,rule_name,description,observed_at,created_by)
  values(p_workspace_id,'ASM-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),left('Critical external exposure: '||v_value,160),'network','p1','new','other','Attack surface exposure review',left('High-risk public-facing exposure recorded: '||v_value||'. Source: '||p_discovery_source||'. Evidence: '||coalesce(p_evidence_reference,''),3000),now(),v_user);
 end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'attack_surface.exposure_upserted','attack_surface_exposure',v_id::text,jsonb_build_object('type',p_exposure_type,'risk_score',p_risk_score,'public_facing',p_public_facing));
 return jsonb_build_object('id',v_id,'exposure_type',p_exposure_type,'normalized_value',v_norm,'risk_score',p_risk_score);
end; $$;

create or replace function public.get_company_workspace_attack_surface(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'asset_id',e.asset_id,'asset_tag',coalesce(a.asset_tag,''),'asset_name',coalesce(a.name,''),'exposure_type',e.exposure_type,'exposure_value',e.exposure_value,'service_name',e.service_name,'port',e.port,'public_facing',e.public_facing,'risk_score',e.risk_score,'status',e.status,'discovery_source',e.discovery_source,'evidence_reference',e.evidence_reference,'notes',e.notes,'owner_id',e.owner_id,'first_observed_at',e.first_observed_at,'last_observed_at',e.last_observed_at,'reviewed_by',e.reviewed_by,'reviewed_at',e.reviewed_at,'created_at',e.created_at) order by e.risk_score desc,e.last_observed_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_attack_surface_exposures e left join public.company_workspace_assets a on a.workspace_id=e.workspace_id and a.id=e.asset_id where e.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.review_company_workspace_attack_surface_exposure(p_workspace_id uuid,p_exposure_id uuid,p_status text,p_note text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if coalesce(p_status,'') not in ('open','reviewing','accepted','remediated','false-positive') or length(trim(coalesce(p_note,''))) not between 3 and 1000 then raise exception 'Invalid exposure status or review note' using errcode='22023';end if;
 update public.company_workspace_attack_surface_exposures set status=p_status,notes=left(coalesce(notes,'')||E'\n'||trim(p_note),2000),reviewed_by=v_user,reviewed_at=now(),updated_at=now() where workspace_id=p_workspace_id and id=p_exposure_id;
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Exposure not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,'attack_surface.exposure_reviewed','attack_surface_exposure',p_exposure_id::text,jsonb_build_object('status',p_status,'note',p_note));
 return true;
end; $$;
revoke all on function public.upsert_company_workspace_attack_surface_exposure(uuid,uuid,text,text,text,integer,boolean,integer,text,text,text,uuid) from public,anon;
revoke all on function public.get_company_workspace_attack_surface(uuid) from public,anon;
revoke all on function public.review_company_workspace_attack_surface_exposure(uuid,uuid,text,text) from public,anon;
grant execute on function public.upsert_company_workspace_attack_surface_exposure(uuid,uuid,text,text,text,integer,boolean,integer,text,text,text,uuid) to authenticated;
grant execute on function public.get_company_workspace_attack_surface(uuid) to authenticated;
grant execute on function public.review_company_workspace_attack_surface_exposure(uuid,uuid,text,text) to authenticated;
