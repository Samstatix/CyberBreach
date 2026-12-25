-- CyberBreach Phase 27.3: detection rule to ATT&CK technique validation.
-- A mapping is not detection coverage until a rule has a recorded successful validation.

create table if not exists public.company_workspace_detection_rule_techniques (
 workspace_id uuid not null,
 rule_id uuid not null,
 technique_id text not null check(technique_id ~ '^T[0-9]{4}(\.[0-9]{3})?$'),
 mapping_confidence integer not null default 50 check(mapping_confidence between 0 and 100),
 rationale text not null check(length(trim(rationale)) between 8 and 2000),
 validation_status text not null default 'not_tested'
  check(validation_status in ('not_tested','passed','failed','needs_tuning')),
 validation_note text not null default '' check(length(validation_note)<=2000),
 last_tested_at timestamptz,
 validated_by uuid references auth.users(id) on delete set null,
 mapped_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 primary key(workspace_id,rule_id,technique_id),
 foreign key(workspace_id,rule_id)
  references public.company_workspace_detection_rules(workspace_id,id) on delete cascade,
 check((validation_status='not_tested' and last_tested_at is null)
  or (validation_status<>'not_tested' and last_tested_at is not null))
);
create index if not exists company_detection_rule_techniques_technique_idx
 on public.company_workspace_detection_rule_techniques(workspace_id,technique_id,validation_status);
alter table public.company_workspace_detection_rule_techniques enable row level security;
revoke all on public.company_workspace_detection_rule_techniques from public,anon,authenticated;

create or replace function public.map_company_detection_rule_to_technique(
 p_workspace_id uuid,p_rule_id uuid,p_technique_id text,p_mapping_confidence integer,p_rationale text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then
  raise exception 'Only workspace governance roles can map detection rules' using errcode='42501';end if;
 if p_technique_id is null or p_technique_id !~ '^T[0-9]{4}(\.[0-9]{3})?$'
  or p_mapping_confidence not between 0 and 100
  or length(trim(coalesce(p_rationale,''))) not between 8 and 2000 then
  raise exception 'Invalid technique mapping, confidence or rationale' using errcode='22023';end if;
 if not exists(select 1 from public.company_workspace_detection_rules
  where workspace_id=p_workspace_id and id=p_rule_id) then
  raise exception 'Detection rule not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_detection_rule_techniques(
  workspace_id,rule_id,technique_id,mapping_confidence,rationale,mapped_by
 ) values(p_workspace_id,p_rule_id,upper(p_technique_id),p_mapping_confidence,trim(p_rationale),v_user)
 on conflict(workspace_id,rule_id,technique_id) do update set
  mapping_confidence=excluded.mapping_confidence,rationale=excluded.rationale,
  mapped_by=v_user,updated_at=now();
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'detection_rule.technique_mapped','detection_rule',p_rule_id::text,
  jsonb_build_object('technique_id',upper(p_technique_id),'mapping_confidence',p_mapping_confidence));
 return true;
end;$$;

create or replace function public.record_company_detection_technique_validation(
 p_workspace_id uuid,p_rule_id uuid,p_technique_id text,p_status text,p_note text
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then
  raise exception 'Only workspace governance roles can validate detection mappings' using errcode='42501';end if;
 if p_technique_id is null or p_status is null or p_status not in ('passed','failed','needs_tuning') or length(coalesce(p_note,''))>2000 then
  raise exception 'Invalid validation status or note' using errcode='22023';end if;
 update public.company_workspace_detection_rule_techniques
 set validation_status=p_status,validation_note=coalesce(p_note,''),last_tested_at=now(),
  validated_by=v_user,updated_at=now()
 where workspace_id=p_workspace_id and rule_id=p_rule_id and technique_id=upper(p_technique_id);
 get diagnostics v_rows=row_count;
 if v_rows=0 then raise exception 'Technique mapping not found in this workspace' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'detection_rule.technique_validation_recorded','detection_rule',p_rule_id::text,
  jsonb_build_object('technique_id',upper(p_technique_id),'validation_status',p_status));
 return true;
end;$$;

create or replace function public.get_company_workspace_detection_coverage(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;

 with observed as (
  select t.technique_id,max(t.technique_name) as technique_name,max(t.tactic) as tactic,
   count(distinct t.campaign_id)::integer as campaign_count,
   jsonb_agg(distinct jsonb_build_object('campaign_id',c.id,'campaign_name',c.name,
    'confidence',t.confidence,'evidence_note',t.evidence_note)) as campaigns
  from public.company_workspace_threat_campaign_techniques t
  join public.company_workspace_threat_campaigns c
   on c.workspace_id=t.workspace_id and c.id=t.campaign_id
  where t.workspace_id=p_workspace_id
  group by t.technique_id
 ), mapped as (
  select m.technique_id,count(*)::integer as rule_count,
   count(*) filter(where r.enabled)::integer as enabled_rule_count,
   count(*) filter(where r.enabled and m.validation_status='passed')::integer as validated_rule_count,
   count(*) filter(where r.enabled and m.validation_status='failed')::integer as failed_rule_count,
   count(*) filter(where r.enabled and m.validation_status='needs_tuning')::integer as tuning_rule_count,
   coalesce(round(avg(m.mapping_confidence))::integer,0) as mapping_confidence,
   jsonb_agg(jsonb_build_object('rule_id',r.id,'rule_name',r.name,'enabled',r.enabled,
    'severity',r.severity,'match_count',(select count(*) from public.company_workspace_detection_matches x
     where x.workspace_id=r.workspace_id and x.rule_id=r.id),
    'validation_status',m.validation_status,'validation_note',m.validation_note,
    'last_tested_at',m.last_tested_at,'mapping_confidence',m.mapping_confidence,
    'rationale',m.rationale)) as rules
  from public.company_workspace_detection_rule_techniques m
  join public.company_workspace_detection_rules r
   on r.workspace_id=m.workspace_id and r.id=m.rule_id
  where m.workspace_id=p_workspace_id
  group by m.technique_id
 ), all_techniques as (
  select coalesce(o.technique_id,m.technique_id) as technique_id,
   o.technique_name,o.tactic,coalesce(o.campaign_count,0) as campaign_count,
   o.campaigns,coalesce(m.rule_count,0) as rule_count,
   coalesce(m.enabled_rule_count,0) as enabled_rule_count,
   coalesce(m.validated_rule_count,0) as validated_rule_count,
   coalesce(m.failed_rule_count,0) as failed_rule_count,
   coalesce(m.tuning_rule_count,0) as tuning_rule_count,
   coalesce(m.mapping_confidence,0) as mapping_confidence,
   coalesce(m.rules,'[]'::jsonb) as rules,
   case when coalesce(m.validated_rule_count,0)>0 then 'validated'
    when coalesce(m.failed_rule_count,0)>0 then 'validation_failed'
    when coalesce(m.tuning_rule_count,0)>0 then 'needs_tuning'
    when coalesce(m.enabled_rule_count,0)>0 then 'mapped_unvalidated'
    when coalesce(m.rule_count,0)>0 then 'disabled_only'
    else 'unmapped' end as coverage_status
  from observed o full outer join mapped m on m.technique_id=o.technique_id
 )
 select jsonb_build_object(
  'techniques_total',(select count(*) from all_techniques),
  'validated',(select count(*) from all_techniques where coverage_status='validated'),
  'mapped_unvalidated',(select count(*) from all_techniques where coverage_status='mapped_unvalidated'),
  'validation_failed',(select count(*) from all_techniques where coverage_status='validation_failed'),
  'needs_tuning',(select count(*) from all_techniques where coverage_status='needs_tuning'),
  'unmapped',(select count(*) from all_techniques where coverage_status='unmapped'),
  'disabled_only',(select count(*) from all_techniques where coverage_status='disabled_only'),
  'techniques',coalesce((select jsonb_agg(jsonb_build_object(
   'technique_id',technique_id,'technique_name',technique_name,'tactic',tactic,
   'campaign_count',campaign_count,'campaigns',campaigns,'rule_count',rule_count,
   'enabled_rule_count',enabled_rule_count,'validated_rule_count',validated_rule_count,
   'failed_rule_count',failed_rule_count,'tuning_rule_count',tuning_rule_count,
   'mapping_confidence',mapping_confidence,'coverage_status',coverage_status,'rules',rules
  ) order by tactic,technique_id) from all_techniques),'[]'::jsonb)
 ) into v_result;
 return v_result;
end;$$;

revoke all on function public.map_company_detection_rule_to_technique(uuid,uuid,text,integer,text) from public,anon;
revoke all on function public.record_company_detection_technique_validation(uuid,uuid,text,text,text) from public,anon;
revoke all on function public.get_company_workspace_detection_coverage(uuid) from public,anon;
grant execute on function public.map_company_detection_rule_to_technique(uuid,uuid,text,integer,text) to authenticated;
grant execute on function public.record_company_detection_technique_validation(uuid,uuid,text,text,text) to authenticated;
grant execute on function public.get_company_workspace_detection_coverage(uuid) to authenticated;
