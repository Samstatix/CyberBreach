-- CyberBreach Phase 27.1: explainable, workspace-scoped threat correlations.
-- Correlations are investigative leads only; they never establish actor attribution.

create table if not exists public.company_workspace_threat_correlations (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 correlation_type text not null check(correlation_type in ('shared_indicator_across_campaigns','shared_hash_across_cases')),
 correlation_key text not null check(length(correlation_key) between 8 and 600),
 title text not null check(length(trim(title)) between 4 and 240),
 summary text not null check(length(trim(summary)) between 8 and 2000),
 confidence integer not null check(confidence between 0 and 100),
 evidence jsonb not null default '[]'::jsonb check(jsonb_typeof(evidence)='array'),
 status text not null default 'new' check(status in ('new','reviewed','dismissed')),
 is_current boolean not null default true,
 first_detected_at timestamptz not null default now(),
 last_detected_at timestamptz not null default now(),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(workspace_id,correlation_key),
 check((status='reviewed' and reviewed_by is not null and reviewed_at is not null)
    or status<>'reviewed')
);
create index if not exists company_threat_correlations_queue_idx
 on public.company_workspace_threat_correlations(workspace_id,status,last_detected_at desc);
create index if not exists company_threat_correlations_type_idx
 on public.company_workspace_threat_correlations(workspace_id,correlation_type,last_detected_at desc);

alter table public.company_workspace_threat_correlations enable row level security;
revoke all on public.company_workspace_threat_correlations from public,anon,authenticated;

create or replace function public.get_company_workspace_threat_correlations(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',c.id,'correlation_type',c.correlation_type,'correlation_key',c.correlation_key,
  'title',c.title,'summary',c.summary,'confidence',c.confidence,'evidence',c.evidence,
  'status',c.status,'first_detected_at',c.first_detected_at,'last_detected_at',c.last_detected_at,
  'reviewed_by',c.reviewed_by,'reviewed_at',c.reviewed_at,'updated_at',c.updated_at
 ) order by case c.status when 'new' then 0 when 'reviewed' then 1 else 2 end,
 c.confidence desc,c.last_detected_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_threat_correlations c
 where c.workspace_id=p_workspace_id;
 return v_result;
end;$$;

create or replace function public.refresh_company_workspace_threat_correlations(p_workspace_id uuid)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;

 update public.company_workspace_threat_correlations set is_current=false,updated_at=now()
 where workspace_id=p_workspace_id;

 with shared_campaign_indicators as (
  select i.id as indicator_id,i.indicator_type,i.value,i.confidence as indicator_confidence,
   count(distinct x.campaign_id)::integer as campaign_count,
   round((i.confidence+avg(x.confidence))/2.0)::integer as score,
   jsonb_agg(distinct jsonb_build_object(
    'campaign_id',c.id,'campaign_name',c.name,'campaign_status',c.status,
    'relationship',x.relationship,'link_confidence',x.confidence
   )) as campaign_evidence
  from public.company_workspace_threat_campaign_indicators x
  join public.company_workspace_threat_indicators i
   on i.workspace_id=x.workspace_id and i.id=x.indicator_id
  join public.company_workspace_threat_campaigns c
   on c.workspace_id=x.workspace_id and c.id=x.campaign_id
  where x.workspace_id=p_workspace_id and i.enabled
   and (i.expires_at is null or i.expires_at>now())
   and x.relationship<>'benign_context'
  group by i.id,i.indicator_type,i.value,i.confidence
  having count(distinct x.campaign_id)>=2
 ), shared_case_hashes as (
  select lower(e.sha256) as hash_value,count(distinct e.case_id)::integer as case_count,
   round(avg(e.confidence))::integer as score,
   jsonb_agg(distinct jsonb_build_object(
    'case_id',c.id,'case_title',c.title,'case_status',c.status,
    'evidence_id',e.id,'evidence_title',e.title,'reliability',e.reliability,
    'evidence_confidence',e.confidence
   )) as case_evidence
  from public.company_workspace_threat_case_evidence e
  join public.company_workspace_threat_cases c
   on c.workspace_id=e.workspace_id and c.id=e.case_id
  where e.workspace_id=p_workspace_id and e.sha256 is not null
  group by lower(e.sha256)
  having count(distinct e.case_id)>=2
 ), candidates as (
  select 'shared_indicator:'||s.indicator_id::text as correlation_key,
   'shared_indicator_across_campaigns'::text as correlation_type,
   'Indicator appears in multiple campaigns: '||s.indicator_type||' '||s.value as title,
   'The same enabled, unexpired indicator is linked to '||s.campaign_count||
    ' campaigns. This is a relationship lead, not proof that the campaigns share an operator.' as summary,
   greatest(0,least(100,s.score)) as confidence,
   jsonb_build_object('indicator_id',s.indicator_id,'indicator_type',s.indicator_type,
    'indicator_value',s.value,'indicator_confidence',s.indicator_confidence,
    'campaign_count',s.campaign_count,'campaigns',s.campaign_evidence,
    'scoring_method','rounded mean of indicator confidence and campaign-link confidence') as evidence
  from shared_campaign_indicators s
  union all
  select 'shared_hash:'||s.hash_value,'shared_hash_across_cases',
   'Same SHA-256 recorded in multiple cases',
   'The same SHA-256 digest is recorded in '||s.case_count||
    ' investigation cases. Verify collection context and provenance before treating the files as identical evidence.',
   greatest(0,least(100,s.score)),
   jsonb_build_object('sha256',s.hash_value,'case_count',s.case_count,'cases',s.case_evidence,
    'scoring_method','rounded mean of evidence confidence values')
  from shared_case_hashes s
 )
 insert into public.company_workspace_threat_correlations(
  workspace_id,correlation_type,correlation_key,title,summary,confidence,evidence,
  first_detected_at,last_detected_at,updated_at
 )
 select p_workspace_id,c.correlation_type,c.correlation_key,c.title,c.summary,c.confidence,c.evidence,
  now(),now(),now() from candidates c
 on conflict(workspace_id,correlation_key) do update set
  correlation_type=excluded.correlation_type,title=excluded.title,summary=excluded.summary,
  confidence=excluded.confidence,evidence=excluded.evidence,
  last_detected_at=now(),is_current=true,updated_at=now();
 get diagnostics v_rows=row_count;

 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_correlation.refreshed','threat_correlation',p_workspace_id::text,
  jsonb_build_object('upserted_findings',v_rows,
   'methods',jsonb_build_array('shared_indicator_across_campaigns','shared_hash_across_cases')));
 return v_rows;
end;$$;

create or replace function public.review_company_workspace_threat_correlation(
 p_workspace_id uuid,p_correlation_id uuid,p_status text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_status not in ('reviewed','dismissed','new') then
  raise exception 'Invalid correlation review status' using errcode='22023';end if;
 update public.company_workspace_threat_correlations
 set status=p_status,
  reviewed_by=case when p_status='reviewed' then v_user else null end,
  reviewed_at=case when p_status='reviewed' then now() else null end,
  updated_at=now()
 where workspace_id=p_workspace_id and id=p_correlation_id;
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Correlation not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'threat_correlation.status_changed','threat_correlation',p_correlation_id::text,
  jsonb_build_object('status',p_status));
 return true;
end;$$;

revoke all on function public.get_company_workspace_threat_correlations(uuid) from public,anon;
revoke all on function public.refresh_company_workspace_threat_correlations(uuid) from public,anon;
revoke all on function public.review_company_workspace_threat_correlation(uuid,uuid,text) from public,anon;
grant execute on function public.get_company_workspace_threat_correlations(uuid) to authenticated;
grant execute on function public.refresh_company_workspace_threat_correlations(uuid) to authenticated;
grant execute on function public.review_company_workspace_threat_correlation(uuid,uuid,text) to authenticated;
