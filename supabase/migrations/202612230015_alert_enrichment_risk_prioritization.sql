-- CyberBreach Phase 28.2: explainable SOC alert enrichment and risk prioritization.
-- Enrichment is analyst-invoked over existing workspace records; this does not ingest telemetry.

create table if not exists public.company_workspace_alert_enrichments (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 alert_id uuid not null,
 enrichment_version integer not null default 1 check(enrichment_version=1),
 risk_score integer not null check(risk_score between 0 and 100),
 risk_tier text not null check(risk_tier in ('critical','high','moderate','low')),
 confidence integer not null check(confidence between 0 and 100),
 base_severity text not null check(base_severity in ('p1','p2','p3','p4')),
 factor_breakdown jsonb not null check(jsonb_typeof(factor_breakdown)='object' and pg_column_size(factor_breakdown)<=8192),
 evidence_snapshot jsonb not null check(jsonb_typeof(evidence_snapshot)='object' and pg_column_size(evidence_snapshot)<=65536),
 recommendations jsonb not null check(jsonb_typeof(recommendations)='array' and pg_column_size(recommendations)<=4096),
 generated_by uuid not null references auth.users(id) on delete restrict,
 generated_at timestamptz not null default now(),
 foreign key(workspace_id,alert_id) references public.company_workspace_alerts(workspace_id,id) on delete cascade,
 unique(workspace_id,id)
);
create index if not exists company_workspace_alert_enrichments_latest_idx
 on public.company_workspace_alert_enrichments(workspace_id,alert_id,generated_at desc);
alter table public.company_workspace_alert_enrichments enable row level security;
revoke all on public.company_workspace_alert_enrichments from public,anon,authenticated;

create or replace function public.enrich_company_workspace_alert(
 p_workspace_id uuid,p_alert_id uuid
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;v_alert public.company_workspace_alerts%rowtype;
 v_iocs jsonb:='[]'::jsonb;v_campaigns jsonb:='[]'::jsonb;v_techniques jsonb:='[]'::jsonb;
 v_detections jsonb:='[]'::jsonb;v_correlations jsonb:='[]'::jsonb;
 v_ioc_count integer:=0;v_campaign_count integer:=0;v_technique_count integer:=0;
 v_detection_count integer:=0;v_correlation_count integer:=0;
 v_ioc_risk integer:=0;v_ioc_confidence integer:=0;v_campaign_confidence integer:=0;v_correlation_confidence integer:=0;v_conf_sources integer:=0;v_base integer:=0;
 v_score integer:=0;v_confidence integer:=0;v_tier text;v_factors jsonb;v_recommendations jsonb;
 v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select * into v_alert from public.company_workspace_alerts
 where workspace_id=p_workspace_id and id=p_alert_id;
 if not found then raise exception 'Alert not found in this workspace' using errcode='P0002';end if;

 select count(*)::integer,coalesce(max(i.risk_score),0),
  coalesce(round(avg(i.confidence))::integer,0),
  coalesce(jsonb_agg(jsonb_build_object(
   'indicator_id',i.id,'type',i.indicator_type,'value',i.value,
   'confidence',i.confidence,'risk_score',i.risk_score,'source',i.source_name,
   'expires_at',i.expires_at
  ) order by i.risk_score desc,i.confidence desc),'[]'::jsonb)
 into v_ioc_count,v_ioc_risk,v_ioc_confidence,v_iocs
 from (
  select i.id,i.indicator_type,i.value,i.confidence,i.risk_score,i.source_name,i.expires_at
  from public.company_workspace_threat_matches m
  join public.company_workspace_threat_indicators i
   on i.workspace_id=m.workspace_id and i.id=m.indicator_id
  where m.workspace_id=p_workspace_id and m.alert_id=p_alert_id
   and i.enabled and (i.expires_at is null or i.expires_at>now())
  group by i.id,i.indicator_type,i.value,i.confidence,i.risk_score,i.source_name,i.expires_at
 ) i;

 select count(distinct c.id)::integer,
  coalesce(jsonb_agg(distinct jsonb_build_object(
   'campaign_id',c.id,'name',c.name,'status',c.status,
   'attribution_level',c.attribution_level,'confidence',c.confidence,
   'relationship',x.relationship,'link_confidence',x.confidence
  )),'[]'::jsonb)
 into v_campaign_count,v_campaigns
 from public.company_workspace_threat_matches m
 join public.company_workspace_threat_indicators i
  on i.workspace_id=m.workspace_id and i.id=m.indicator_id
 join public.company_workspace_threat_campaign_indicators x
  on x.workspace_id=i.workspace_id and x.indicator_id=i.id
 join public.company_workspace_threat_campaigns c
  on c.workspace_id=x.workspace_id and c.id=x.campaign_id
 where m.workspace_id=p_workspace_id and m.alert_id=p_alert_id
  and i.enabled and (i.expires_at is null or i.expires_at>now())
  and x.relationship<>'benign_context';

 select count(distinct t.technique_id)::integer,
  coalesce(jsonb_agg(distinct jsonb_build_object(
   'technique_id',t.technique_id,'name',t.technique_name,'tactic',t.tactic,
   'confidence',t.confidence,'campaign_id',c.id,'campaign_name',c.name
  )),'[]'::jsonb)
 into v_technique_count,v_techniques
 from public.company_workspace_threat_matches m
 join public.company_workspace_threat_indicators i
  on i.workspace_id=m.workspace_id and i.id=m.indicator_id
 join public.company_workspace_threat_campaign_indicators x
  on x.workspace_id=i.workspace_id and x.indicator_id=i.id
 join public.company_workspace_threat_campaigns c
  on c.workspace_id=x.workspace_id and c.id=x.campaign_id
 join public.company_workspace_threat_campaign_techniques t
  on t.workspace_id=c.workspace_id and t.campaign_id=c.id
 where m.workspace_id=p_workspace_id and m.alert_id=p_alert_id
  and i.enabled and (i.expires_at is null or i.expires_at>now())
  and x.relationship<>'benign_context';

 select count(distinct dm.id)::integer,
  coalesce(jsonb_agg(distinct jsonb_build_object(
   'match_id',dm.id,'rule_id',r.id,'rule_name',r.name,
   'severity',r.severity,'enabled',r.enabled,'matched_at',dm.matched_at
  )),'[]'::jsonb)
 into v_detection_count,v_detections
 from public.company_workspace_detection_matches dm
 join public.company_workspace_detection_rules r
  on r.workspace_id=dm.workspace_id and r.id=dm.rule_id
 where dm.workspace_id=p_workspace_id and dm.alert_id=p_alert_id and r.enabled;

 select count(*)::integer,coalesce(round(avg(c.confidence))::integer,0),
  coalesce(jsonb_agg(jsonb_build_object(
   'correlation_id',c.id,'type',c.correlation_type,'title',c.title,
   'confidence',c.confidence,'status',c.status
  )),'[]'::jsonb)
 into v_correlation_count,v_correlation_confidence,v_correlations
 from public.company_workspace_threat_correlations c
 where c.workspace_id=p_workspace_id and c.is_current
  and c.correlation_type='shared_indicator_across_campaigns' and c.status<>'dismissed'
  and exists(
   select 1 from public.company_workspace_threat_matches m
   where m.workspace_id=p_workspace_id and m.alert_id=p_alert_id
    and c.evidence->>'indicator_id'=m.indicator_id::text
  );

 v_base:=case v_alert.severity when 'p1' then 75 when 'p2' then 55 when 'p3' then 35 else 15 end;
 -- Transparent heuristic: severity baseline + capped, explainable evidence contributions.
 v_score:=least(100,greatest(0,
  v_base
  +round(v_ioc_risk*0.15)::integer
  +round(v_ioc_confidence*0.10)::integer
  +least(10,v_ioc_count*5)
  +least(10,v_campaign_count*5)
  +least(5,v_detection_count*2)
  +least(5,v_correlation_count*3)
 ));
 v_campaign_confidence:=case when v_campaign_count>0 then
  coalesce((select round(avg((campaign.value->>'link_confidence')::numeric))::integer from jsonb_array_elements(v_campaigns) as campaign(value)),0) else 0 end;
 v_conf_sources:=case when v_ioc_count>0 then 1 else 0 end
  +case when v_campaign_count>0 then 1 else 0 end
  +case when v_detection_count>0 then 1 else 0 end
  +case when v_correlation_count>0 then 1 else 0 end;
 v_confidence:=case when v_conf_sources=0 then 0 else least(100,round((
  case when v_ioc_count>0 then v_ioc_confidence else 0 end
  +case when v_campaign_count>0 then v_campaign_confidence else 0 end
  +case when v_detection_count>0 then 70 else 0 end
  +case when v_correlation_count>0 then v_correlation_confidence else 0 end
 )/v_conf_sources::numeric)::integer) end;
 v_tier:=case when v_score>=85 then 'critical' when v_score>=65 then 'high'
  when v_score>=40 then 'moderate' else 'low' end;
 v_factors:=jsonb_build_object(
  'base_severity_score',v_base,'ioc_max_risk_score',v_ioc_risk,
  'ioc_average_confidence',v_ioc_confidence,'matched_indicator_count',v_ioc_count,
  'associated_campaign_count',v_campaign_count,'mapped_technique_count',v_technique_count,
  'detection_match_count',v_detection_count,'related_correlation_count',v_correlation_count,'detection_confidence_proxy',70,
  'formula','severity baseline + 15% max IOC risk + 10% average IOC confidence + capped IOC/campaign/detection/correlation count bonuses; capped at 100',
  'confidence_method','Mean of available evidence-source confidence values; enabled detection-rule matches use a documented 70-point proxy.',
  'limitations','Heuristic triage score, not a probability, confirmed compromise, or attribution assessment.'
 );
 v_recommendations:=jsonb_build_array(
  case when v_ioc_count>0 then 'Validate matched indicators, their source provenance and expiry before acting.' else 'Collect additional event context and check for indicators of compromise.' end,
  case when v_campaign_count>0 then 'Review associated campaign evidence; do not infer actor attribution from indicator overlap alone.' else 'Review related threat intelligence and investigate whether campaign context exists.' end,
  case when v_technique_count>0 then 'Review mapped ATT&CK techniques and the corresponding detection coverage.' else 'Map confirmed adversary behaviours to ATT&CK techniques during investigation.' end,
  case when v_detection_count>0 then 'Inspect matched detection rules and supporting event evidence.' else 'Check relevant detection rules and determine whether telemetry coverage is sufficient.' end,
  case when v_tier in ('critical','high') then 'Prioritize analyst review and consider incident escalation under the organization response policy.' else 'Continue analyst triage and update severity when new evidence is confirmed.' end
 );
 insert into public.company_workspace_alert_enrichments(
  workspace_id,alert_id,risk_score,risk_tier,confidence,base_severity,
  factor_breakdown,evidence_snapshot,recommendations,generated_by
 ) values(p_workspace_id,p_alert_id,v_score,v_tier,v_confidence,v_alert.severity,
  v_factors,jsonb_build_object('indicators',v_iocs,'campaigns',v_campaigns,
   'techniques',v_techniques,'detection_matches',v_detections,'correlations',v_correlations),
  v_recommendations,v_user) returning id into v_id;

 insert into public.company_workspace_alert_events(workspace_id,alert_id,actor_id,event_type,note,metadata)
 values(p_workspace_id,p_alert_id,v_user,'alert.enriched',
  'Analyst-triggered intelligence enrichment and risk prioritization completed',
  jsonb_build_object('enrichment_id',v_id,'risk_score',v_score,'risk_tier',v_tier,
   'confidence',v_confidence,'ioc_count',v_ioc_count,'campaign_count',v_campaign_count,
   'detection_match_count',v_detection_count));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'alert.enriched','alert',p_alert_id::text,
  jsonb_build_object('enrichment_id',v_id,'risk_score',v_score,'risk_tier',v_tier,
   'confidence',v_confidence,'formula_version',1));
 return jsonb_build_object('id',v_id,'alert_id',p_alert_id,'risk_score',v_score,
  'risk_tier',v_tier,'confidence',v_confidence,'factor_breakdown',v_factors,
  'evidence_snapshot',jsonb_build_object('indicators',v_iocs,'campaigns',v_campaigns,
   'techniques',v_techniques,'detection_matches',v_detections,'correlations',v_correlations),
  'recommendations',v_recommendations,'generated_at',now());
end;$$;

create or replace function public.get_company_workspace_alert_enrichment(
 p_workspace_id uuid,p_alert_id uuid
) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if not exists(select 1 from public.company_workspace_alerts
  where workspace_id=p_workspace_id and id=p_alert_id) then
  raise exception 'Alert not found in this workspace' using errcode='P0002';end if;
 select jsonb_build_object(
  'id',e.id,'alert_id',e.alert_id,'risk_score',e.risk_score,'risk_tier',e.risk_tier,
  'confidence',e.confidence,'base_severity',e.base_severity,
  'factor_breakdown',e.factor_breakdown,'evidence_snapshot',e.evidence_snapshot,
  'recommendations',e.recommendations,'generated_at',e.generated_at,
  'generated_by',e.generated_by
 ) into v_result from public.company_workspace_alert_enrichments e
 where e.workspace_id=p_workspace_id and e.alert_id=p_alert_id
 order by e.generated_at desc limit 1;
 return coalesce(v_result,'{}'::jsonb);
end;$$;

revoke all on function public.enrich_company_workspace_alert(uuid,uuid) from public,anon;
revoke all on function public.get_company_workspace_alert_enrichment(uuid,uuid) from public,anon;
grant execute on function public.enrich_company_workspace_alert(uuid,uuid) to authenticated;
grant execute on function public.get_company_workspace_alert_enrichment(uuid,uuid) to authenticated;
