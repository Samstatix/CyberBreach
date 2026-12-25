-- CyberBreach Phase 26.2: workspace-scoped investigation cases and evidence ledger.
-- Requires Phase 26 threat actors and campaign tables.

create table if not exists public.company_workspace_threat_cases (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 title text not null check(length(trim(title)) between 4 and 180),
 description text not null default '' check(length(description)<=6000),
 status text not null default 'open' check(status in ('open','triage','investigating','contained','resolved','closed')),
 severity text not null default 'medium' check(severity in ('critical','high','medium','low')),
 priority integer not null default 3 check(priority between 1 and 5),
 assigned_to uuid references auth.users(id) on delete set null,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 closed_at timestamptz,
 unique(workspace_id,id),
 check((status in ('resolved','closed') and closed_at is not null) or (status not in ('resolved','closed') and closed_at is null))
);
create index if not exists company_threat_cases_workspace_status_idx
 on public.company_workspace_threat_cases(workspace_id,status,severity,updated_at desc);
create index if not exists company_threat_cases_assignee_idx
 on public.company_workspace_threat_cases(workspace_id,assigned_to,status);

create table if not exists public.company_workspace_threat_case_campaigns (
 workspace_id uuid not null,
 case_id uuid not null,
 campaign_id uuid not null,
 relationship text not null default 'related' check(relationship in ('related','investigates','impacts','possibly_related','rules_out')),
 confidence integer not null default 50 check(confidence between 0 and 100),
 rationale text not null check(length(trim(rationale)) between 8 and 2000),
 linked_by uuid not null references auth.users(id) on delete restrict,
 linked_at timestamptz not null default now(),
 primary key(workspace_id,case_id,campaign_id),
 foreign key(workspace_id,case_id) references public.company_workspace_threat_cases(workspace_id,id) on delete cascade,
 foreign key(workspace_id,campaign_id) references public.company_workspace_threat_campaigns(workspace_id,id) on delete cascade
);
create index if not exists company_threat_case_campaigns_campaign_idx
 on public.company_workspace_threat_case_campaigns(workspace_id,campaign_id);

create table if not exists public.company_workspace_threat_case_evidence (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null,
 case_id uuid not null,
 evidence_type text not null check(evidence_type in ('url','report','log','screenshot_reference','file_reference','hash','note')),
 title text not null check(length(trim(title)) between 3 and 180),
 description text not null default '' check(length(description)<=4000),
 source_reference text not null default '' check(length(source_reference)<=2000),
 sha256 text check(sha256 is null or sha256 ~ '^[A-Fa-f0-9]{64}$'),
 reliability text not null default 'unverified' check(reliability in ('unverified','low','medium','high')),
 confidence integer not null default 0 check(confidence between 0 and 100),
 collected_at timestamptz,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 foreign key(workspace_id,case_id) references public.company_workspace_threat_cases(workspace_id,id) on delete cascade
);
create index if not exists company_threat_case_evidence_timeline_idx
 on public.company_workspace_threat_case_evidence(workspace_id,case_id,created_at desc);

alter table public.company_workspace_threat_cases enable row level security;
alter table public.company_workspace_threat_case_campaigns enable row level security;
alter table public.company_workspace_threat_case_evidence enable row level security;
revoke all on public.company_workspace_threat_cases,public.company_workspace_threat_case_campaigns,
 public.company_workspace_threat_case_evidence from public,anon,authenticated;

create or replace function public.get_company_workspace_threat_cases(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',c.id,'title',c.title,'description',c.description,'status',c.status,'severity',c.severity,
  'priority',c.priority,'assigned_to',c.assigned_to,'created_by',c.created_by,
  'created_at',c.created_at,'updated_at',c.updated_at,'closed_at',c.closed_at,
  'campaigns',coalesce((select jsonb_agg(jsonb_build_object(
   'campaign_id',x.campaign_id,'campaign_name',p.name,'relationship',x.relationship,
   'confidence',x.confidence,'rationale',x.rationale,'linked_at',x.linked_at
  ) order by x.linked_at desc) from public.company_workspace_threat_case_campaigns x
   join public.company_workspace_threat_campaigns p on p.workspace_id=x.workspace_id and p.id=x.campaign_id
   where x.workspace_id=c.workspace_id and x.case_id=c.id),'[]'::jsonb),
  'evidence',coalesce((select jsonb_agg(jsonb_build_object(
   'id',e.id,'evidence_type',e.evidence_type,'title',e.title,'description',e.description,
   'source_reference',e.source_reference,'sha256',e.sha256,'reliability',e.reliability,
   'confidence',e.confidence,'collected_at',e.collected_at,'created_at',e.created_at
  ) order by e.created_at desc) from public.company_workspace_threat_case_evidence e
   where e.workspace_id=c.workspace_id and e.case_id=c.id),'[]'::jsonb)
 ) order by c.updated_at desc),'[]'::jsonb) into v_result
 from public.company_workspace_threat_cases c where c.workspace_id=p_workspace_id;
 return v_result;
end;$$;

create or replace function public.create_company_workspace_threat_case(
 p_workspace_id uuid,p_title text,p_description text default '',p_severity text default 'medium',
 p_priority integer default 3,p_assigned_to uuid default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if length(trim(coalesce(p_title,''))) not between 4 and 180 or length(coalesce(p_description,''))>6000
  or p_severity not in ('critical','high','medium','low') or p_priority not between 1 and 5 then
  raise exception 'Invalid case details' using errcode='22023';end if;
 if p_assigned_to is not null and not exists(
  select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_assigned_to
 ) then raise exception 'Assignee must be a member of this workspace' using errcode='23503';end if;
 insert into public.company_workspace_threat_cases(workspace_id,title,description,severity,priority,assigned_to,created_by)
 values(p_workspace_id,trim(p_title),coalesce(p_description,''),p_severity,p_priority,p_assigned_to,v_user)
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_case.created','threat_case',v_id::text,
  jsonb_build_object('severity',p_severity,'priority',p_priority,'assigned_to',p_assigned_to));
 return v_id;
end;$$;

create or replace function public.update_company_workspace_threat_case(
 p_workspace_id uuid,p_case_id uuid,p_status text,p_severity text,p_priority integer,p_assigned_to uuid default null
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_status not in ('open','triage','investigating','contained','resolved','closed')
  or p_severity not in ('critical','high','medium','low') or p_priority not between 1 and 5 then
  raise exception 'Invalid case status, severity or priority' using errcode='22023';end if;
 if p_assigned_to is not null and not exists(
  select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_assigned_to
 ) then raise exception 'Assignee must be a member of this workspace' using errcode='23503';end if;
 update public.company_workspace_threat_cases set status=p_status,severity=p_severity,priority=p_priority,
  assigned_to=p_assigned_to,updated_at=now(),
  closed_at=case when p_status in ('resolved','closed') then coalesce(closed_at,now()) else null end
 where workspace_id=p_workspace_id and id=p_case_id;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Case not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_case.updated','threat_case',p_case_id::text,
  jsonb_build_object('status',p_status,'severity',p_severity,'priority',p_priority,'assigned_to',p_assigned_to));
 return true;
end;$$;

create or replace function public.link_company_workspace_threat_case_campaign(
 p_workspace_id uuid,p_case_id uuid,p_campaign_id uuid,p_relationship text default 'related',
 p_confidence integer default 50,p_rationale text default ''
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_relationship not in ('related','investigates','impacts','possibly_related','rules_out')
  or p_confidence not between 0 and 100 or length(trim(coalesce(p_rationale,''))) not between 8 and 2000 then
  raise exception 'Case-campaign links require a valid relationship, confidence and rationale' using errcode='22023';end if;
 insert into public.company_workspace_threat_case_campaigns(workspace_id,case_id,campaign_id,relationship,confidence,rationale,linked_by)
 values(p_workspace_id,p_case_id,p_campaign_id,p_relationship,p_confidence,trim(p_rationale),v_user)
 on conflict(workspace_id,case_id,campaign_id) do update set relationship=excluded.relationship,
  confidence=excluded.confidence,rationale=excluded.rationale,linked_by=v_user,linked_at=now();
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_case.campaign_linked','threat_case',p_case_id::text,
  jsonb_build_object('campaign_id',p_campaign_id,'relationship',p_relationship,'confidence',p_confidence));
 update public.company_workspace_threat_cases set updated_at=now() where workspace_id=p_workspace_id and id=p_case_id;
 return true;
end;$$;

create or replace function public.add_company_workspace_threat_case_evidence(
 p_workspace_id uuid,p_case_id uuid,p_evidence_type text,p_title text,p_description text default '',
 p_source_reference text default '',p_sha256 text default null,p_reliability text default 'unverified',
 p_confidence integer default 0,p_collected_at timestamptz default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_evidence_type not in ('url','report','log','screenshot_reference','file_reference','hash','note')
  or length(trim(coalesce(p_title,''))) not between 3 and 180 or length(coalesce(p_description,''))>4000
  or length(coalesce(p_source_reference,''))>2000
  or (p_sha256 is not null and p_sha256 !~ '^[A-Fa-f0-9]{64}$')
  or p_reliability not in ('unverified','low','medium','high') or p_confidence not between 0 and 100 then
  raise exception 'Invalid evidence metadata' using errcode='22023';end if;
 insert into public.company_workspace_threat_case_evidence(workspace_id,case_id,evidence_type,title,description,
  source_reference,sha256,reliability,confidence,collected_at,created_by)
 values(p_workspace_id,p_case_id,p_evidence_type,trim(p_title),coalesce(p_description,''),coalesce(p_source_reference,''),
  p_sha256,p_reliability,p_confidence,p_collected_at,v_user)
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_case.evidence_added','threat_case',p_case_id::text,
  jsonb_build_object('evidence_id',v_id,'evidence_type',p_evidence_type,'reliability',p_reliability,'confidence',p_confidence));
 update public.company_workspace_threat_cases set updated_at=now() where workspace_id=p_workspace_id and id=p_case_id;
 return v_id;
end;$$;

revoke all on function public.get_company_workspace_threat_cases(uuid) from public,anon;
revoke all on function public.create_company_workspace_threat_case(uuid,text,text,text,integer,uuid) from public,anon;
revoke all on function public.update_company_workspace_threat_case(uuid,uuid,text,text,integer,uuid) from public,anon;
revoke all on function public.link_company_workspace_threat_case_campaign(uuid,uuid,uuid,text,integer,text) from public,anon;
revoke all on function public.add_company_workspace_threat_case_evidence(uuid,uuid,text,text,text,text,text,text,integer,timestamptz) from public,anon;
grant execute on function public.get_company_workspace_threat_cases(uuid) to authenticated;
grant execute on function public.create_company_workspace_threat_case(uuid,text,text,text,integer,uuid) to authenticated;
grant execute on function public.update_company_workspace_threat_case(uuid,uuid,text,text,integer,uuid) to authenticated;
grant execute on function public.link_company_workspace_threat_case_campaign(uuid,uuid,uuid,text,integer,text) to authenticated;
grant execute on function public.add_company_workspace_threat_case_evidence(uuid,uuid,text,text,text,text,text,text,integer,timestamptz) to authenticated;
