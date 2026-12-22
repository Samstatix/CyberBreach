-- CyberBreach Phase 21: analyst-governed threat intelligence fusion and ATT&CK context.
-- Extends existing tenant-scoped IOC records and sightings; no automatic actor attribution.

create table if not exists public.company_workspace_threat_assessments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  indicator_id uuid not null,
  actor_label text not null default '' check (length(actor_label) <= 160),
  campaign_label text not null default '' check (length(campaign_label) <= 160),
  technique_ids text[] not null default '{}',
  assessment_status text not null default 'unverified' check (assessment_status in ('unverified','under-review','verified','rejected')),
  attribution_confidence integer not null default 0 check (attribution_confidence between 0 and 100),
  rationale text not null default '' check (length(rationale) <= 3000),
  assessed_by uuid references auth.users(id) on delete set null,
  assessed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, indicator_id),
  foreign key (workspace_id, indicator_id) references public.company_workspace_threat_indicators(workspace_id,id) on delete cascade,
  check (cardinality(technique_ids) <= 20)
);

create index if not exists company_workspace_threat_assessments_status_idx
  on public.company_workspace_threat_assessments(workspace_id,assessment_status,updated_at desc);
alter table public.company_workspace_threat_assessments enable row level security;
revoke all on public.company_workspace_threat_assessments from public,anon,authenticated;

create or replace function public.get_company_workspace_threat_fusion_overview(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;

 select jsonb_build_object(
  'generated_at',now(),
  'metrics',jsonb_build_object(
   'active_indicators',(select count(*) from public.company_workspace_threat_indicators i where i.workspace_id=p_workspace_id and i.enabled and (i.expires_at is null or i.expires_at>now())),
   'expired_or_disabled',(select count(*) from public.company_workspace_threat_indicators i where i.workspace_id=p_workspace_id and (not i.enabled or (i.expires_at is not null and i.expires_at<=now()))),
   'total_sightings',(select count(*) from public.company_workspace_threat_matches m where m.workspace_id=p_workspace_id),
   'sightings_24h',(select count(*) from public.company_workspace_threat_matches m where m.workspace_id=p_workspace_id and m.matched_at>=now()-interval '24 hours'),
   'unassessed_indicators',(select count(*) from public.company_workspace_threat_indicators i left join public.company_workspace_threat_assessments a on a.workspace_id=i.workspace_id and a.indicator_id=i.id where i.workspace_id=p_workspace_id and i.enabled and (i.expires_at is null or i.expires_at>now()) and a.id is null),
   'verified_assessments',(select count(*) from public.company_workspace_threat_assessments a where a.workspace_id=p_workspace_id and a.assessment_status='verified')
  ),
  'indicator_types',(select coalesce(jsonb_agg(jsonb_build_object('indicator_type',x.indicator_type,'indicator_count',x.indicator_count) order by x.indicator_type),'[]'::jsonb) from (select indicator_type,count(*)::integer indicator_count from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and enabled and (expires_at is null or expires_at>now()) group by indicator_type) x),
  'recent_sightings',(select coalesce(jsonb_agg(jsonb_build_object(
   'id',m.id,'indicator_id',m.indicator_id,'indicator_type',i.indicator_type,'indicator_value',i.value,'source_name',i.source_name,
   'confidence',i.confidence,'risk_score',i.risk_score,'event_id',m.event_id,'alert_id',m.alert_id,'matched_value',m.matched_value,
   'matched_at',m.matched_at,'assessment_status',coalesce(a.assessment_status,'unverified'),'actor_label',coalesce(a.actor_label,''),
   'campaign_label',coalesce(a.campaign_label,''),'technique_ids',coalesce(a.technique_ids,'{}'::text[])
  ) order by m.matched_at desc),'[]'::jsonb)
  from (select * from public.company_workspace_threat_matches where workspace_id=p_workspace_id order by matched_at desc limit 30) m
  join public.company_workspace_threat_indicators i on i.workspace_id=m.workspace_id and i.id=m.indicator_id
  left join public.company_workspace_threat_assessments a on a.workspace_id=m.workspace_id and a.indicator_id=m.indicator_id),
  'assessments',(select coalesce(jsonb_agg(jsonb_build_object(
   'id',a.id,'indicator_id',i.id,'indicator_type',i.indicator_type,'indicator_value',i.value,'source_name',i.source_name,
   'confidence',i.confidence,'risk_score',i.risk_score,'actor_label',a.actor_label,'campaign_label',a.campaign_label,
   'technique_ids',a.technique_ids,'assessment_status',a.assessment_status,'attribution_confidence',a.attribution_confidence,
   'rationale',a.rationale,'assessed_by',a.assessed_by,'assessed_at',a.assessed_at,'updated_at',a.updated_at,
   'match_count',(select count(*) from public.company_workspace_threat_matches m where m.workspace_id=i.workspace_id and m.indicator_id=i.id)
  ) order by a.updated_at desc),'[]'::jsonb)
  from public.company_workspace_threat_assessments a join public.company_workspace_threat_indicators i
   on i.workspace_id=a.workspace_id and i.id=a.indicator_id where a.workspace_id=p_workspace_id)
 ) into v_result;
 return v_result;
end; $$;

create or replace function public.upsert_company_workspace_threat_assessment(
 p_workspace_id uuid,p_indicator_id uuid,p_actor_label text default '',p_campaign_label text default '',
 p_technique_ids text[] default '{}',p_assessment_status text default 'under-review',
 p_attribution_confidence integer default 0,p_rationale text default ''
)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid(); v_role text; v_actor text:=trim(coalesce(p_actor_label,'')); v_campaign text:=trim(coalesce(p_campaign_label,''));
 v_rationale text:=trim(coalesce(p_rationale,'')); v_techniques text[]; v_result public.company_workspace_threat_assessments%rowtype;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Only workspace analysts and governance roles can submit intelligence assessments' using errcode='42501'; end if;
 if not exists(select 1 from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and id=p_indicator_id) then raise exception 'Indicator not found in this workspace' using errcode='P0002'; end if;
 if length(v_actor)>160 or length(v_campaign)>160 or length(v_rationale)>3000 then raise exception 'Assessment fields exceed allowed length' using errcode='22023'; end if;
 if p_assessment_status not in ('unverified','under-review','verified','rejected') then raise exception 'Invalid assessment status' using errcode='22023'; end if;
 if p_attribution_confidence is null or p_attribution_confidence not between 0 and 100 then raise exception 'Attribution confidence must be between 0 and 100' using errcode='22023'; end if;
 if coalesce(cardinality(p_technique_ids),0)>20 then raise exception 'A maximum of 20 ATT&CK technique IDs is allowed' using errcode='22023'; end if;
 select coalesce(array_agg(distinct upper(trim(t))),'{}'::text[]) into v_techniques
 from unnest(coalesce(p_technique_ids,'{}'::text[])) t where trim(t)<>'';
 if exists(select 1 from unnest(v_techniques) t where t !~ '^T[0-9]{4}(\.[0-9]{3})?$') then
  raise exception 'ATT&CK technique IDs must use the format T0000 or T0000.000' using errcode='22023';
 end if;
 if p_assessment_status='verified' and length(v_rationale)<10 then raise exception 'A verified assessment requires a rationale of at least 10 characters' using errcode='22023'; end if;
 if p_assessment_status='unverified' then v_actor:='';v_campaign:='';v_techniques:='{}'::text[];v_rationale:='';p_attribution_confidence:=0; end if;

 insert into public.company_workspace_threat_assessments(workspace_id,indicator_id,actor_label,campaign_label,technique_ids,assessment_status,attribution_confidence,rationale,assessed_by,assessed_at)
 values(p_workspace_id,p_indicator_id,v_actor,v_campaign,v_techniques,p_assessment_status,p_attribution_confidence,v_rationale,v_user,now())
 on conflict(workspace_id,indicator_id) do update set actor_label=excluded.actor_label,campaign_label=excluded.campaign_label,
 technique_ids=excluded.technique_ids,assessment_status=excluded.assessment_status,attribution_confidence=excluded.attribution_confidence,
 rationale=excluded.rationale,assessed_by=excluded.assessed_by,assessed_at=now(),updated_at=now()
 returning * into v_result;

 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_intel.assessment_saved','threat_assessment',v_result.id::text,
 jsonb_build_object('indicator_id',p_indicator_id,'assessment_status',p_assessment_status,'attribution_confidence',p_attribution_confidence,'technique_count',cardinality(v_techniques)));
 return jsonb_build_object('id',v_result.id,'indicator_id',v_result.indicator_id,'assessment_status',v_result.assessment_status,'attribution_confidence',v_result.attribution_confidence,'updated_at',v_result.updated_at);
end; $$;

revoke all on function public.get_company_workspace_threat_fusion_overview(uuid) from public,anon;
revoke all on function public.upsert_company_workspace_threat_assessment(uuid,uuid,text,text,text[],text,integer,text) from public,anon;
grant execute on function public.get_company_workspace_threat_fusion_overview(uuid) to authenticated;
grant execute on function public.upsert_company_workspace_threat_assessment(uuid,uuid,text,text,text[],text,integer,text) to authenticated;
