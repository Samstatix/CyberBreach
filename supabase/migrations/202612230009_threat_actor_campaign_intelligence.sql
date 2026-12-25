-- CyberBreach Phase 26: workspace-scoped threat actor profiles and campaign intelligence.
-- Requires Phase 25 automated threat intelligence operations.

create table if not exists public.company_workspace_threat_actors (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 name text not null check(length(trim(name)) between 2 and 160),
 aliases text[] not null default '{}',
 actor_type text not null default 'unknown' check(actor_type in ('nation_state','cybercriminal','hacktivist','insider','unknown','other')),
 motivation text not null default '' check(length(motivation)<=1000),
 sophistication text not null default 'unknown' check(sophistication in ('low','moderate','high','advanced','unknown')),
 summary text not null default '' check(length(summary)<=4000),
 confidence integer not null default 0 check(confidence between 0 and 100),
 status text not null default 'monitoring' check(status in ('active','monitoring','archived')),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id),
 unique(workspace_id,name)
);
create index if not exists company_threat_actors_workspace_status_idx
 on public.company_workspace_threat_actors(workspace_id,status,updated_at desc);

create table if not exists public.company_workspace_threat_campaigns (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 actor_id uuid,
 name text not null check(length(trim(name)) between 3 and 180),
 summary text not null default '' check(length(summary)<=5000),
 assessment text not null default '' check(length(assessment)<=5000),
 status text not null default 'investigating' check(status in ('investigating','monitoring','closed')),
 attribution_level text not null default 'unassessed' check(attribution_level in ('unassessed','possible','moderate','strong')),
 attribution_rationale text not null default '' check(length(attribution_rationale)<=3000),
 confidence integer not null default 0 check(confidence between 0 and 100),
 first_seen_at timestamptz,
 last_seen_at timestamptz,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,id),
 foreign key(workspace_id,actor_id) references public.company_workspace_threat_actors(workspace_id,id)
);
create index if not exists company_threat_campaigns_workspace_status_idx
 on public.company_workspace_threat_campaigns(workspace_id,status,updated_at desc);
create index if not exists company_threat_campaigns_actor_idx
 on public.company_workspace_threat_campaigns(workspace_id,actor_id);

create table if not exists public.company_workspace_threat_campaign_indicators (
 workspace_id uuid not null,
 campaign_id uuid not null,
 indicator_id uuid not null,
 relationship text not null default 'associated' check(relationship in ('infrastructure','delivery','payload','callback','observed','associated','benign_context')),
 confidence integer not null default 50 check(confidence between 0 and 100),
 evidence_note text not null default '' check(length(evidence_note)<=2000),
 linked_by uuid not null references auth.users(id) on delete restrict,
 linked_at timestamptz not null default now(),
 primary key(workspace_id,campaign_id,indicator_id),
 foreign key(workspace_id,campaign_id) references public.company_workspace_threat_campaigns(workspace_id,id) on delete cascade,
 foreign key(workspace_id,indicator_id) references public.company_workspace_threat_indicators(workspace_id,id) on delete cascade
);
create index if not exists company_threat_campaign_indicators_indicator_idx
 on public.company_workspace_threat_campaign_indicators(workspace_id,indicator_id);

create table if not exists public.company_workspace_threat_campaign_techniques (
 workspace_id uuid not null,
 campaign_id uuid not null,
 technique_id text not null check(technique_id ~ '^T[0-9]{4}(\.[0-9]{3})?$'),
 tactic text not null default '' check(length(tactic)<=100),
 technique_name text not null default '' check(length(technique_name)<=200),
 confidence integer not null default 50 check(confidence between 0 and 100),
 evidence_note text not null default '' check(length(evidence_note)<=2000),
 linked_by uuid not null references auth.users(id) on delete restrict,
 linked_at timestamptz not null default now(),
 primary key(workspace_id,campaign_id,technique_id),
 foreign key(workspace_id,campaign_id) references public.company_workspace_threat_campaigns(workspace_id,id) on delete cascade
);

create table if not exists public.company_workspace_threat_campaign_events (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null,
 campaign_id uuid not null,
 indicator_id uuid,
 occurred_at timestamptz not null,
 event_type text not null default 'observation' check(event_type in ('observation','report','infrastructure','malware','technique','assessment','other')),
 title text not null check(length(trim(title)) between 3 and 180),
 detail text not null default '' check(length(detail)<=3000),
 source_reference text not null default '' check(length(source_reference)<=500),
 confidence integer not null default 50 check(confidence between 0 and 100),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 foreign key(workspace_id,campaign_id) references public.company_workspace_threat_campaigns(workspace_id,id) on delete cascade,
 foreign key(workspace_id,indicator_id) references public.company_workspace_threat_indicators(workspace_id,id)
);
create index if not exists company_threat_campaign_events_timeline_idx
 on public.company_workspace_threat_campaign_events(workspace_id,campaign_id,occurred_at desc);

alter table public.company_workspace_threat_actors enable row level security;
alter table public.company_workspace_threat_campaigns enable row level security;
alter table public.company_workspace_threat_campaign_indicators enable row level security;
alter table public.company_workspace_threat_campaign_techniques enable row level security;
alter table public.company_workspace_threat_campaign_events enable row level security;
revoke all on public.company_workspace_threat_actors,public.company_workspace_threat_campaigns,
 public.company_workspace_threat_campaign_indicators,public.company_workspace_threat_campaign_techniques,
 public.company_workspace_threat_campaign_events from public,anon,authenticated;

create or replace function public.get_company_workspace_threat_actor_campaigns(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select jsonb_build_object(
  'actors',coalesce((select jsonb_agg(jsonb_build_object(
   'id',a.id,'name',a.name,'aliases',a.aliases,'actor_type',a.actor_type,'motivation',a.motivation,
   'sophistication',a.sophistication,'summary',a.summary,'confidence',a.confidence,'status',a.status,
   'created_at',a.created_at,'updated_at',a.updated_at,
   'campaign_count',(select count(*) from public.company_workspace_threat_campaigns c where c.workspace_id=a.workspace_id and c.actor_id=a.id)
  ) order by a.updated_at desc) from public.company_workspace_threat_actors a where a.workspace_id=p_workspace_id),'[]'::jsonb),
  'campaigns',coalesce((select jsonb_agg(jsonb_build_object(
   'id',c.id,'name',c.name,'summary',c.summary,'assessment',c.assessment,'status',c.status,
   'attribution_level',c.attribution_level,'attribution_rationale',c.attribution_rationale,
   'confidence',c.confidence,'first_seen_at',c.first_seen_at,'last_seen_at',c.last_seen_at,
   'actor_id',c.actor_id,'actor_name',(select a.name from public.company_workspace_threat_actors a where a.workspace_id=c.workspace_id and a.id=c.actor_id),
   'indicator_count',(select count(*) from public.company_workspace_threat_campaign_indicators x where x.workspace_id=c.workspace_id and x.campaign_id=c.id),
   'technique_count',(select count(*) from public.company_workspace_threat_campaign_techniques x where x.workspace_id=c.workspace_id and x.campaign_id=c.id),
   'event_count',(select count(*) from public.company_workspace_threat_campaign_events x where x.workspace_id=c.workspace_id and x.campaign_id=c.id),
   'indicators',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'indicator_type',i.indicator_type,'value',i.value,'confidence',x.confidence,'relationship',x.relationship,'evidence_note',x.evidence_note) order by x.linked_at desc)
    from public.company_workspace_threat_campaign_indicators x join public.company_workspace_threat_indicators i on i.workspace_id=x.workspace_id and i.id=x.indicator_id
    where x.workspace_id=c.workspace_id and x.campaign_id=c.id),'[]'::jsonb),
   'techniques',coalesce((select jsonb_agg(jsonb_build_object('technique_id',t.technique_id,'tactic',t.tactic,'technique_name',t.technique_name,'confidence',t.confidence,'evidence_note',t.evidence_note) order by t.technique_id)
    from public.company_workspace_threat_campaign_techniques t where t.workspace_id=c.workspace_id and t.campaign_id=c.id),'[]'::jsonb),
   'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'occurred_at',e.occurred_at,'event_type',e.event_type,'title',e.title,'detail',e.detail,'source_reference',e.source_reference,'confidence',e.confidence,'indicator_id',e.indicator_id) order by e.occurred_at desc)
    from public.company_workspace_threat_campaign_events e where e.workspace_id=c.workspace_id and e.campaign_id=c.id),'[]'::jsonb)
  ) order by c.updated_at desc) from public.company_workspace_threat_campaigns c where c.workspace_id=p_workspace_id),'[]'::jsonb)
 ) into v_result;
 return v_result;
end;$$;

create or replace function public.create_company_workspace_threat_actor(
 p_workspace_id uuid,p_name text,p_actor_type text default 'unknown',p_aliases text[] default '{}',
 p_motivation text default '',p_sophistication text default 'unknown',p_summary text default '',p_confidence integer default 0
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if length(trim(coalesce(p_name,''))) not between 2 and 160 or p_actor_type not in ('nation_state','cybercriminal','hacktivist','insider','unknown','other')
  or p_sophistication not in ('low','moderate','high','advanced','unknown') or p_confidence not between 0 and 100
  or coalesce(cardinality(p_aliases),0)>20 or length(coalesce(p_motivation,''))>1000 or length(coalesce(p_summary,''))>4000 then
  raise exception 'Invalid threat actor profile fields' using errcode='22023';end if;
 insert into public.company_workspace_threat_actors(workspace_id,name,actor_type,aliases,motivation,sophistication,summary,confidence,created_by)
 values(p_workspace_id,trim(p_name),p_actor_type,coalesce(p_aliases,'{}'),coalesce(p_motivation,''),p_sophistication,coalesce(p_summary,''),p_confidence,v_user)
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_actor.created','threat_actor',v_id::text,jsonb_build_object('name',trim(p_name),'actor_type',p_actor_type));
 return v_id;
end;$$;

create or replace function public.create_company_workspace_threat_campaign(
 p_workspace_id uuid,p_name text,p_summary text default '',p_assessment text default '',
 p_actor_id uuid default null,p_attribution_level text default 'unassessed',
 p_attribution_rationale text default '',p_confidence integer default 0,
 p_first_seen_at timestamptz default null,p_last_seen_at timestamptz default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if length(trim(coalesce(p_name,''))) not between 3 and 180 or length(coalesce(p_summary,''))>5000
  or length(coalesce(p_assessment,''))>5000 or p_attribution_level not in ('unassessed','possible','moderate','strong')
  or length(coalesce(p_attribution_rationale,''))>3000 or p_confidence not between 0 and 100
  or (p_attribution_level<>'unassessed' and (length(trim(coalesce(p_attribution_rationale,'')))<20 or p_confidence=0))
  or (p_first_seen_at is not null and p_last_seen_at is not null and p_last_seen_at<p_first_seen_at) then
  raise exception 'Invalid threat campaign fields' using errcode='22023';end if;
 if p_actor_id is not null and not exists(select 1 from public.company_workspace_threat_actors where workspace_id=p_workspace_id and id=p_actor_id) then
  raise exception 'Threat actor must belong to the selected workspace' using errcode='23503';end if;
 insert into public.company_workspace_threat_campaigns(workspace_id,name,summary,assessment,actor_id,attribution_level,attribution_rationale,confidence,first_seen_at,last_seen_at,created_by)
 values(p_workspace_id,trim(p_name),coalesce(p_summary,''),coalesce(p_assessment,''),p_actor_id,p_attribution_level,coalesce(p_attribution_rationale,''),p_confidence,p_first_seen_at,p_last_seen_at,v_user)
 returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_campaign.created','threat_campaign',v_id::text,jsonb_build_object('name',trim(p_name),'actor_id',p_actor_id,'attribution_level',p_attribution_level));
 return v_id;
end;$$;

create or replace function public.link_company_workspace_threat_campaign_indicator(
 p_workspace_id uuid,p_campaign_id uuid,p_indicator_id uuid,p_relationship text default 'associated',
 p_confidence integer default 50,p_evidence_note text default ''
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_relationship not in ('infrastructure','delivery','payload','callback','observed','associated','benign_context')
  or p_confidence not between 0 and 100 or length(trim(coalesce(p_evidence_note,'')))<8 or length(coalesce(p_evidence_note,''))>2000 then raise exception 'Campaign indicator links require an evidence note of at least 8 characters' using errcode='22023';end if;
 insert into public.company_workspace_threat_campaign_indicators(workspace_id,campaign_id,indicator_id,relationship,confidence,evidence_note,linked_by)
 values(p_workspace_id,p_campaign_id,p_indicator_id,p_relationship,p_confidence,coalesce(p_evidence_note,''),v_user)
 on conflict(workspace_id,campaign_id,indicator_id) do update set relationship=excluded.relationship,confidence=excluded.confidence,evidence_note=excluded.evidence_note,linked_by=v_user,linked_at=now();
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_campaign.indicator_linked','threat_campaign_indicator',p_campaign_id::text||':'||p_indicator_id::text,
  jsonb_build_object('campaign_id',p_campaign_id,'indicator_id',p_indicator_id,'relationship',p_relationship,'confidence',p_confidence));
 update public.company_workspace_threat_campaigns set updated_at=now() where workspace_id=p_workspace_id and id=p_campaign_id;
 return true;
end;$$;

create or replace function public.link_company_workspace_threat_campaign_technique(
 p_workspace_id uuid,p_campaign_id uuid,p_technique_id text,p_tactic text default '',
 p_technique_name text default '',p_confidence integer default 50,p_evidence_note text default ''
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_technique_id !~ '^T[0-9]{4}(\.[0-9]{3})?$' or length(coalesce(p_tactic,''))>100
  or length(coalesce(p_technique_name,''))>200 or p_confidence not between 0 and 100 or length(trim(coalesce(p_evidence_note,'')))<8 or length(coalesce(p_evidence_note,''))>2000 then
  raise exception 'Invalid ATT&CK technique relationship' using errcode='22023';end if;
 insert into public.company_workspace_threat_campaign_techniques(workspace_id,campaign_id,technique_id,tactic,technique_name,confidence,evidence_note,linked_by)
 values(p_workspace_id,p_campaign_id,p_technique_id,coalesce(p_tactic,''),coalesce(p_technique_name,''),p_confidence,coalesce(p_evidence_note,''),v_user)
 on conflict(workspace_id,campaign_id,technique_id) do update set tactic=excluded.tactic,technique_name=excluded.technique_name,confidence=excluded.confidence,evidence_note=excluded.evidence_note,linked_by=v_user,linked_at=now();
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_campaign.technique_linked','threat_campaign_technique',p_campaign_id::text||':'||p_technique_id,
  jsonb_build_object('campaign_id',p_campaign_id,'technique_id',p_technique_id,'tactic',p_tactic,'confidence',p_confidence));
 update public.company_workspace_threat_campaigns set updated_at=now() where workspace_id=p_workspace_id and id=p_campaign_id;
 return true;
end;$$;

create or replace function public.add_company_workspace_threat_campaign_event(
 p_workspace_id uuid,p_campaign_id uuid,p_occurred_at timestamptz,p_event_type text,
 p_title text,p_detail text default '',p_source_reference text default '',
 p_confidence integer default 50,p_indicator_id uuid default null
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_event_type not in ('observation','report','infrastructure','malware','technique','assessment','other')
  or length(trim(coalesce(p_title,''))) not between 3 and 180 or length(coalesce(p_detail,''))>3000
  or length(coalesce(p_source_reference,''))>500 or p_confidence not between 0 and 100 then
  raise exception 'Invalid campaign timeline event' using errcode='22023';end if;
 insert into public.company_workspace_threat_campaign_events(workspace_id,campaign_id,indicator_id,occurred_at,event_type,title,detail,source_reference,confidence,created_by)
 values(p_workspace_id,p_campaign_id,p_indicator_id,p_occurred_at,p_event_type,trim(p_title),coalesce(p_detail,''),coalesce(p_source_reference,''),p_confidence,v_user)
 returning id into v_id;
 update public.company_workspace_threat_campaigns set updated_at=now(),
  first_seen_at=case when first_seen_at is null or p_occurred_at<first_seen_at then p_occurred_at else first_seen_at end,
  last_seen_at=case when last_seen_at is null or p_occurred_at>last_seen_at then p_occurred_at else last_seen_at end
 where workspace_id=p_workspace_id and id=p_campaign_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_campaign.event_added','threat_campaign',p_campaign_id::text,jsonb_build_object('event_id',v_id,'event_type',p_event_type,'confidence',p_confidence));
 return v_id;
end;$$;


create or replace function public.update_company_workspace_threat_campaign(
 p_workspace_id uuid,p_campaign_id uuid,p_status text,p_attribution_level text,
 p_attribution_rationale text,p_confidence integer
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_status not in ('investigating','monitoring','closed') or p_attribution_level not in ('unassessed','possible','moderate','strong')
  or length(coalesce(p_attribution_rationale,''))>3000 or p_confidence not between 0 and 100
  or (p_attribution_level<>'unassessed' and (length(trim(coalesce(p_attribution_rationale,'')))<20 or p_confidence=0)) then
  raise exception 'Invalid campaign status or attribution assessment' using errcode='22023';end if;
 update public.company_workspace_threat_campaigns
 set status=p_status,attribution_level=p_attribution_level,attribution_rationale=coalesce(p_attribution_rationale,''),
  confidence=p_confidence,updated_at=now()
 where workspace_id=p_workspace_id and id=p_campaign_id;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Campaign not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_campaign.updated','threat_campaign',p_campaign_id::text,
  jsonb_build_object('status',p_status,'attribution_level',p_attribution_level,'confidence',p_confidence));
 return true;
end;$$;

revoke all on function public.get_company_workspace_threat_actor_campaigns(uuid) from public,anon;
revoke all on function public.create_company_workspace_threat_actor(uuid,text,text,text[],text,text,text,integer) from public,anon;
revoke all on function public.create_company_workspace_threat_campaign(uuid,text,text,text,uuid,text,text,integer,timestamptz,timestamptz) from public,anon;
revoke all on function public.link_company_workspace_threat_campaign_indicator(uuid,uuid,uuid,text,integer,text) from public,anon;
revoke all on function public.link_company_workspace_threat_campaign_technique(uuid,uuid,text,text,text,integer,text) from public,anon;
revoke all on function public.add_company_workspace_threat_campaign_event(uuid,uuid,timestamptz,text,text,text,text,integer,uuid) from public,anon;
revoke all on function public.update_company_workspace_threat_campaign(uuid,uuid,text,text,text,integer) from public,anon;
grant execute on function public.get_company_workspace_threat_actor_campaigns(uuid) to authenticated;
grant execute on function public.create_company_workspace_threat_actor(uuid,text,text,text[],text,text,text,integer) to authenticated;
grant execute on function public.create_company_workspace_threat_campaign(uuid,text,text,text,uuid,text,text,integer,timestamptz,timestamptz) to authenticated;
grant execute on function public.link_company_workspace_threat_campaign_indicator(uuid,uuid,uuid,text,integer,text) to authenticated;
grant execute on function public.link_company_workspace_threat_campaign_technique(uuid,uuid,text,text,text,integer,text) to authenticated;
grant execute on function public.add_company_workspace_threat_campaign_event(uuid,uuid,timestamptz,text,text,text,text,integer,uuid) to authenticated;
grant execute on function public.update_company_workspace_threat_campaign(uuid,uuid,text,text,text,integer) to authenticated;
