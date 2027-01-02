-- CyberBreach Phase 82: tenant-scoped enterprise asset inventory.
-- Asset metadata only: no scanning, agent installation or network probing is performed.
create table if not exists public.company_workspace_assets (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 asset_tag text not null check (length(trim(asset_tag)) between 2 and 40),
 name text not null check (length(trim(name)) between 2 and 120),
 asset_type text not null check (asset_type in ('endpoint','server','network','cloud-service','application','database','identity','mobile','iot','vendor-service','other')),
 environment text not null check (environment in ('production','staging','development','corporate','personal','third-party')),
 criticality text not null check (criticality in ('critical','high','medium','low')),
 data_classification text not null default 'internal' check (data_classification in ('restricted','confidential','internal','public')),
 status text not null default 'active' check (status in ('active','maintenance','retired','under-review')),
 reference text not null default '' check (length(reference)<=500),
 description text not null default '' check (length(description)<=2000),
 owner_id uuid references auth.users(id) on delete set null,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,asset_tag),
 unique(workspace_id,id)
);
create index if not exists company_workspace_assets_recent_idx on public.company_workspace_assets(workspace_id,updated_at desc);
create index if not exists company_workspace_assets_criticality_idx on public.company_workspace_assets(workspace_id,criticality,status);
create table if not exists public.company_workspace_asset_events (
 id bigint generated always as identity primary key,
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 asset_id uuid not null,
 actor_id uuid references auth.users(id) on delete set null,
 event_type text not null check (length(event_type) between 2 and 60),
 note text not null default '' check (length(note)<=1500),
 created_at timestamptz not null default now(),
 foreign key(workspace_id,asset_id) references public.company_workspace_assets(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_asset_events_recent_idx on public.company_workspace_asset_events(workspace_id,asset_id,created_at);
create table if not exists public.company_workspace_asset_links (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 asset_id uuid not null,
 link_type text not null check (link_type in ('risk','evidence','incident')),
 risk_id uuid,
 evidence_id uuid,
 incident_id uuid,
 added_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 check ((link_type='risk' and risk_id is not null and evidence_id is null and incident_id is null)
     or (link_type='evidence' and risk_id is null and evidence_id is not null and incident_id is null)
     or (link_type='incident' and risk_id is null and evidence_id is null and incident_id is not null)),
 foreign key(workspace_id,asset_id) references public.company_workspace_assets(workspace_id,id) on delete cascade,
 foreign key(workspace_id,risk_id) references public.company_workspace_risks(workspace_id,id) on delete restrict,
 foreign key(workspace_id,evidence_id) references public.company_workspace_evidence(workspace_id,id) on delete restrict,
 foreign key(workspace_id,incident_id) references public.company_workspace_incidents(workspace_id,id) on delete restrict
);
create unique index if not exists company_workspace_asset_risk_link_unique on public.company_workspace_asset_links(workspace_id,asset_id,risk_id) where link_type='risk';
create unique index if not exists company_workspace_asset_evidence_link_unique on public.company_workspace_asset_links(workspace_id,asset_id,evidence_id) where link_type='evidence';
create unique index if not exists company_workspace_asset_incident_link_unique on public.company_workspace_asset_links(workspace_id,asset_id,incident_id) where link_type='incident';
create index if not exists company_workspace_asset_links_asset_idx on public.company_workspace_asset_links(workspace_id,asset_id);
alter table public.company_workspace_assets enable row level security;
alter table public.company_workspace_asset_events enable row level security;
alter table public.company_workspace_asset_links enable row level security;
revoke all on public.company_workspace_assets,public.company_workspace_asset_events,public.company_workspace_asset_links from public,anon,authenticated;
revoke all on sequence public.company_workspace_asset_events_id_seq from public,anon,authenticated;

create or replace function public.get_company_workspace_assets(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',a.id,'workspace_id',a.workspace_id,'asset_tag',a.asset_tag,'name',a.name,'asset_type',a.asset_type,
  'environment',a.environment,'criticality',a.criticality,'data_classification',a.data_classification,
  'status',a.status,'reference',a.reference,'description',a.description,'owner_id',a.owner_id,
  'owner_name',coalesce(p.display_name,p.username,'Unassigned'),'created_at',a.created_at,'updated_at',a.updated_at,
  'events',(select coalesce(jsonb_agg(jsonb_build_object('id',ev.id,'event_type',ev.event_type,'note',ev.note,'actor',coalesce(ep.display_name,ep.username,'Former member'),'created_at',ev.created_at) order by ev.created_at desc),'[]'::jsonb) from public.company_workspace_asset_events ev left join public.profiles ep on ep.id=ev.actor_id where ev.workspace_id=a.workspace_id and ev.asset_id=a.id),
  'links',(select coalesce(jsonb_agg(jsonb_build_object('link_type',l.link_type,'linked_id',coalesce(l.risk_id,l.evidence_id,l.incident_id),'title',coalesce(r.title,e.title,i.title),'created_at',l.created_at) order by l.created_at desc),'[]'::jsonb) from public.company_workspace_asset_links l left join public.company_workspace_risks r on r.workspace_id=l.workspace_id and r.id=l.risk_id left join public.company_workspace_evidence e on e.workspace_id=l.workspace_id and e.id=l.evidence_id left join public.company_workspace_incidents i on i.workspace_id=l.workspace_id and i.id=l.incident_id where l.workspace_id=a.workspace_id and l.asset_id=a.id)
 ) order by case a.criticality when 'critical' then 1 when 'high' then 2 when 'medium' then 3 else 4 end,a.updated_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_assets a left join public.profiles p on p.id=a.owner_id where a.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.create_company_workspace_asset(
 p_workspace_id uuid,p_asset_tag text,p_name text,p_asset_type text,p_environment text,p_criticality text,
 p_data_classification text,p_reference text,p_description text,p_owner_id uuid default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_id uuid; v_owner uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(trim(coalesce(p_asset_tag,''))) not between 2 and 40 or length(trim(coalesce(p_name,''))) not between 2 and 120 then raise exception 'Asset tag or name is invalid' using errcode='22023'; end if;
 if p_asset_type not in ('endpoint','server','network','cloud-service','application','database','identity','mobile','iot','vendor-service','other') then raise exception 'Invalid asset type' using errcode='22023'; end if;
 if p_environment not in ('production','staging','development','corporate','personal','third-party') then raise exception 'Invalid environment' using errcode='22023'; end if;
 if p_criticality not in ('critical','high','medium','low') or p_data_classification not in ('restricted','confidential','internal','public') then raise exception 'Invalid criticality or data classification' using errcode='22023'; end if;
 if length(coalesce(p_reference,''))>500 or length(coalesce(p_description,''))>2000 then raise exception 'Asset reference or description is too long' using errcode='22023'; end if;
 v_owner:=coalesce(p_owner_id,v_user);
 if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_owner) then raise exception 'Asset owner must be a current workspace member' using errcode='22023'; end if;
 insert into public.company_workspace_assets(workspace_id,asset_tag,name,asset_type,environment,criticality,data_classification,reference,description,owner_id,created_by)
 values(p_workspace_id,upper(trim(p_asset_tag)),trim(p_name),p_asset_type,p_environment,p_criticality,p_data_classification,coalesce(p_reference,''),coalesce(p_description,''),v_owner,v_user)
 returning id into v_id;
 insert into public.company_workspace_asset_events(workspace_id,asset_id,actor_id,event_type,note) values(p_workspace_id,v_id,v_user,'asset.created','Asset added to inventory');
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'asset.created','asset',v_id::text,jsonb_build_object('asset_tag',upper(trim(p_asset_tag)),'name',trim(p_name),'criticality',p_criticality));
 return v_id;
end; $$;

create or replace function public.update_company_workspace_asset(
 p_workspace_id uuid,p_asset_id uuid,p_criticality text,p_data_classification text,p_status text,p_description text,p_note text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_name text; v_note text:=trim(coalesce(p_note,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if p_criticality not in ('critical','high','medium','low') or p_data_classification not in ('restricted','confidential','internal','public') or p_status not in ('active','maintenance','retired','under-review') then raise exception 'Invalid asset classification or status' using errcode='22023'; end if;
 if length(coalesce(p_description,''))>2000 or length(v_note)<3 or length(v_note)>1500 then raise exception 'Description or update note is invalid' using errcode='22023'; end if;
 select name into v_name from public.company_workspace_assets where id=p_asset_id and workspace_id=p_workspace_id for update;
 if v_name is null then raise exception 'Asset not found in this workspace' using errcode='P0002'; end if;
 update public.company_workspace_assets set criticality=p_criticality,data_classification=p_data_classification,status=p_status,description=coalesce(p_description,''),updated_at=now() where id=p_asset_id and workspace_id=p_workspace_id;
 insert into public.company_workspace_asset_events(workspace_id,asset_id,actor_id,event_type,note) values(p_workspace_id,p_asset_id,v_user,'asset.updated',v_note);
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,'asset.updated','asset',p_asset_id::text,jsonb_build_object('name',v_name,'criticality',p_criticality,'status',p_status));
 return true;
end; $$;

create or replace function public.link_company_workspace_asset_record(p_workspace_id uuid,p_asset_id uuid,p_link_type text,p_link_id uuid,p_note text default '')
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_asset_name text; v_link_name text; v_note text:=coalesce(p_note,''); v_inserted integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_note)>1000 then raise exception 'Link note is too long' using errcode='22023'; end if;
 select name into v_asset_name from public.company_workspace_assets where id=p_asset_id and workspace_id=p_workspace_id;
 if v_asset_name is null then raise exception 'Asset not found in this workspace' using errcode='P0002'; end if;
 if p_link_type='risk' then select title into v_link_name from public.company_workspace_risks where id=p_link_id and workspace_id=p_workspace_id;
 elsif p_link_type='evidence' then select title into v_link_name from public.company_workspace_evidence where id=p_link_id and workspace_id=p_workspace_id;
 elsif p_link_type='incident' then select title into v_link_name from public.company_workspace_incidents where id=p_link_id and workspace_id=p_workspace_id;
 else raise exception 'Invalid link type' using errcode='22023'; end if;
 if v_link_name is null then raise exception 'Linked record not found in this workspace' using errcode='P0002'; end if;
 if p_link_type='risk' then insert into public.company_workspace_asset_links(workspace_id,asset_id,link_type,risk_id,added_by) values(p_workspace_id,p_asset_id,'risk',p_link_id,v_user) on conflict do nothing;
 elsif p_link_type='evidence' then insert into public.company_workspace_asset_links(workspace_id,asset_id,link_type,evidence_id,added_by) values(p_workspace_id,p_asset_id,'evidence',p_link_id,v_user) on conflict do nothing;
 else insert into public.company_workspace_asset_links(workspace_id,asset_id,link_type,incident_id,added_by) values(p_workspace_id,p_asset_id,'incident',p_link_id,v_user) on conflict do nothing; end if;
 get diagnostics v_inserted = row_count;
 if v_inserted=0 then return true; end if;
 insert into public.company_workspace_asset_events(workspace_id,asset_id,actor_id,event_type,note) values(p_workspace_id,p_asset_id,v_user,'asset.record_linked',concat(p_link_type,': ',v_link_name,case when v_note<>'' then ' — '||v_note else '' end));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,'asset.record_linked','asset',p_asset_id::text,jsonb_build_object('link_type',p_link_type,'linked_title',v_link_name));
 return true;
end; $$;

revoke all on function public.get_company_workspace_assets(uuid) from public,anon;
revoke all on function public.create_company_workspace_asset(uuid,text,text,text,text,text,text,text,text,uuid) from public,anon;
revoke all on function public.update_company_workspace_asset(uuid,uuid,text,text,text,text,text) from public,anon;
revoke all on function public.link_company_workspace_asset_record(uuid,uuid,text,uuid,text) from public,anon;
grant execute on function public.get_company_workspace_assets(uuid) to authenticated;
grant execute on function public.create_company_workspace_asset(uuid,text,text,text,text,text,text,text,text,uuid) to authenticated;
grant execute on function public.update_company_workspace_asset(uuid,uuid,text,text,text,text,text) to authenticated;
grant execute on function public.link_company_workspace_asset_record(uuid,uuid,text,uuid,text) to authenticated;
