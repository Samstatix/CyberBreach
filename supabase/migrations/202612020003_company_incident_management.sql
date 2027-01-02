-- CyberBreach Phase 81: tenant-scoped incident and case management.
-- All browser access is mediated by authenticated SECURITY DEFINER RPCs.
create unique index if not exists company_workspace_evidence_workspace_id_id_idx
 on public.company_workspace_evidence(workspace_id,id);

create table if not exists public.company_workspace_incidents (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 case_key text not null check (length(case_key) between 8 and 32),
 title text not null check (length(trim(title)) between 3 and 120),
 category text not null check (category in ('phishing','malware','data-exposure','unauthorised-access','availability','third-party','policy-violation','other')),
 severity text not null check (severity in ('p1','p2','p3','p4')),
 status text not null default 'new' check (status in ('new','triage','contained','eradication','recovery','closed')),
 summary text not null default '' check (length(summary) <= 2000),
 impact text not null default '' check (length(impact) <= 2000),
 owner_id uuid references auth.users(id) on delete set null,
 created_by uuid not null references auth.users(id) on delete restrict,
 closed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,case_key)
);
create unique index if not exists company_workspace_incidents_workspace_id_id_idx on public.company_workspace_incidents(workspace_id,id);
create index if not exists company_workspace_incidents_recent_idx on public.company_workspace_incidents(workspace_id,updated_at desc);
create index if not exists company_workspace_incidents_status_idx on public.company_workspace_incidents(workspace_id,status,severity);

create table if not exists public.company_workspace_incident_events (
 id bigint generated always as identity primary key,
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 incident_id uuid not null,
 actor_id uuid references auth.users(id) on delete set null,
 event_type text not null check (length(event_type) between 2 and 60),
 note text not null default '' check (length(note) <= 2000),
 metadata jsonb not null default '{}'::jsonb check (pg_column_size(metadata) <= 4096),
 created_at timestamptz not null default now(),
 foreign key(workspace_id,incident_id) references public.company_workspace_incidents(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_incident_events_recent_idx on public.company_workspace_incident_events(workspace_id,incident_id,created_at);

create table if not exists public.company_workspace_incident_evidence (
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 incident_id uuid not null,
 evidence_id uuid not null,
 added_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 primary key(workspace_id,incident_id,evidence_id),
 foreign key(workspace_id,incident_id) references public.company_workspace_incidents(workspace_id,id) on delete cascade,
 foreign key(workspace_id,evidence_id) references public.company_workspace_evidence(workspace_id,id) on delete restrict
);
create index if not exists company_workspace_incident_evidence_incident_idx on public.company_workspace_incident_evidence(workspace_id,incident_id);

alter table public.company_workspace_incidents enable row level security;
alter table public.company_workspace_incident_events enable row level security;
alter table public.company_workspace_incident_evidence enable row level security;
revoke all on public.company_workspace_incidents,public.company_workspace_incident_events,public.company_workspace_incident_evidence from public,anon,authenticated;
revoke all on sequence public.company_workspace_incident_events_id_seq from public,anon,authenticated;

create or replace function public.get_company_workspace_incidents(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',i.id,'workspace_id',i.workspace_id,'case_key',i.case_key,'title',i.title,'category',i.category,
  'severity',i.severity,'status',i.status,'summary',i.summary,'impact',i.impact,'owner_id',i.owner_id,
  'owner_name',coalesce(p.display_name,p.username,'Unassigned'),'created_at',i.created_at,'updated_at',i.updated_at,'closed_at',i.closed_at,
  'events',(select coalesce(jsonb_agg(jsonb_build_object('id',ev.id,'event_type',ev.event_type,'note',ev.note,'actor',coalesce(ap.display_name,ap.username,'Former member'),'created_at',ev.created_at,'metadata',ev.metadata) order by ev.created_at),'[]'::jsonb) from public.company_workspace_incident_events ev left join public.profiles ap on ap.id=ev.actor_id where ev.workspace_id=i.workspace_id and ev.incident_id=i.id),
  'evidence',(select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'title',e.title,'evidence_type',e.evidence_type,'status',e.status) order by e.title),'[]'::jsonb) from public.company_workspace_incident_evidence ie join public.company_workspace_evidence e on e.workspace_id=ie.workspace_id and e.id=ie.evidence_id where ie.workspace_id=i.workspace_id and ie.incident_id=i.id)
 ) order by i.updated_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_incidents i left join public.profiles p on p.id=i.owner_id where i.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.create_company_workspace_incident(
 p_workspace_id uuid,p_title text,p_category text,p_severity text,p_summary text,p_impact text,p_owner_id uuid default null
)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_id uuid; v_owner uuid; v_case_key text;
 v_title text:=trim(coalesce(p_title,'')); v_summary text:=coalesce(p_summary,''); v_impact text:=coalesce(p_impact,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_title)<3 or length(v_title)>120 then raise exception 'Incident title must be 3–120 characters' using errcode='22023'; end if;
 if p_category not in ('phishing','malware','data-exposure','unauthorised-access','availability','third-party','policy-violation','other') then raise exception 'Invalid incident category' using errcode='22023'; end if;
 if p_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid incident severity' using errcode='22023'; end if;
 if length(v_summary)>2000 or length(v_impact)>2000 then raise exception 'Incident summary or impact is too long' using errcode='22023'; end if;
 v_owner:=coalesce(p_owner_id,v_user);
 if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_owner) then raise exception 'Incident owner must be a current workspace member' using errcode='22023'; end if;
 v_case_key:='CB-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 insert into public.company_workspace_incidents(workspace_id,case_key,title,category,severity,summary,impact,owner_id,created_by)
 values(p_workspace_id,v_case_key,v_title,p_category,p_severity,v_summary,v_impact,v_owner,v_user) returning id into v_id;
 insert into public.company_workspace_incident_events(workspace_id,incident_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,v_id,v_user,'incident.created','Incident case opened',jsonb_build_object('case_key',v_case_key,'severity',p_severity));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'incident.created','incident',v_id::text,jsonb_build_object('case_key',v_case_key,'title',v_title,'severity',p_severity));
 return jsonb_build_object('id',v_id,'case_key',v_case_key,'status','new');
end; $$;

create or replace function public.update_company_workspace_incident(
 p_workspace_id uuid,p_incident_id uuid,p_status text,p_severity text,p_impact text,p_owner_id uuid,p_note text
)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_old_status text; v_title text; v_owner uuid; v_note text:=coalesce(p_note,''); v_impact text:=coalesce(p_impact,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if p_status not in ('new','triage','contained','eradication','recovery','closed') then raise exception 'Invalid incident status' using errcode='22023'; end if;
 if p_severity not in ('p1','p2','p3','p4') then raise exception 'Invalid incident severity' using errcode='22023'; end if;
 if length(v_note)<3 or length(v_note)>2000 or length(v_impact)>2000 then raise exception 'Update note must be 3–2000 characters and impact must be at most 2000' using errcode='22023'; end if;
 if p_owner_id is not null and not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_owner_id) then raise exception 'Incident owner must be a current workspace member' using errcode='22023'; end if;
 select status,title into v_old_status,v_title
 from public.company_workspace_incidents
 where id=p_incident_id and workspace_id=p_workspace_id
 for update;
 if v_title is null then raise exception 'Incident not found in this workspace' using errcode='P0002'; end if;
 update public.company_workspace_incidents
 set status=p_status,severity=p_severity,impact=v_impact,owner_id=coalesce(p_owner_id,owner_id),
     closed_at=case when p_status='closed' then coalesce(closed_at,now()) else null end,updated_at=now()
 where id=p_incident_id and workspace_id=p_workspace_id;
 insert into public.company_workspace_incident_events(workspace_id,incident_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_incident_id,v_user,case when v_old_status=p_status then 'incident.updated' else 'incident.status_changed' end,v_note,jsonb_build_object('status',p_status,'severity',p_severity));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'incident.updated','incident',p_incident_id::text,jsonb_build_object('status',p_status,'severity',p_severity,'title',v_title));
 return true;
end; $$;

create or replace function public.link_company_workspace_incident_evidence(p_workspace_id uuid,p_incident_id uuid,p_evidence_id uuid,p_note text default '')
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_title text; v_evidence_title text; v_note text:=coalesce(p_note,''); v_inserted integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_note)>1000 then raise exception 'Evidence link note is too long' using errcode='22023'; end if;
 select title into v_title from public.company_workspace_incidents where id=p_incident_id and workspace_id=p_workspace_id;
 if v_title is null then raise exception 'Incident not found in this workspace' using errcode='P0002'; end if;
 select title into v_evidence_title from public.company_workspace_evidence where id=p_evidence_id and workspace_id=p_workspace_id;
 if v_evidence_title is null then raise exception 'Evidence not found in this workspace' using errcode='P0002'; end if;
 insert into public.company_workspace_incident_evidence(workspace_id,incident_id,evidence_id,added_by)
 values(p_workspace_id,p_incident_id,p_evidence_id,v_user) on conflict do nothing;
 get diagnostics v_inserted = row_count;
 if v_inserted=0 then return true; end if;
 insert into public.company_workspace_incident_events(workspace_id,incident_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_incident_id,v_user,'incident.evidence_linked',v_note,jsonb_build_object('evidence_id',p_evidence_id,'evidence_title',v_evidence_title));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'incident.evidence_linked','incident',p_incident_id::text,jsonb_build_object('evidence_id',p_evidence_id,'evidence_title',v_evidence_title));
 return true;
end; $$;

revoke all on function public.get_company_workspace_incidents(uuid) from public,anon;
revoke all on function public.create_company_workspace_incident(uuid,text,text,text,text,text,uuid) from public,anon;
revoke all on function public.update_company_workspace_incident(uuid,uuid,text,text,text,uuid,text) from public,anon;
revoke all on function public.link_company_workspace_incident_evidence(uuid,uuid,uuid,text) from public,anon;
grant execute on function public.get_company_workspace_incidents(uuid) to authenticated;
grant execute on function public.create_company_workspace_incident(uuid,text,text,text,text,text,uuid) to authenticated;
grant execute on function public.update_company_workspace_incident(uuid,uuid,text,text,text,uuid,text) to authenticated;
grant execute on function public.link_company_workspace_incident_evidence(uuid,uuid,uuid,text) to authenticated;
