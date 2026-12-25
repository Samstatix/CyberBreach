-- CyberBreach Phase 27.2: MITRE ATT&CK campaign technique coverage.
-- This is observed campaign-to-technique mapping, not a claim of detection coverage.

create or replace function public.get_company_workspace_attack_coverage(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members
 where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
  raise exception 'Insufficient workspace permissions' using errcode='42501';end if;

 with tactic_catalog(sort_order,tactic) as (
  values (1,'Reconnaissance'),(2,'Resource Development'),(3,'Initial Access'),
   (4,'Execution'),(5,'Persistence'),(6,'Privilege Escalation'),
   (7,'Defense Evasion'),(8,'Credential Access'),(9,'Discovery'),
   (10,'Lateral Movement'),(11,'Collection'),(12,'Command and Control'),
   (13,'Exfiltration'),(14,'Impact')
 ), normalized as (
  select t.technique_id,t.technique_name,t.confidence,t.evidence_note,
   c.id as campaign_id,c.name as campaign_name,c.status as campaign_status,
   case lower(trim(t.tactic))
    when 'reconnaissance' then 'Reconnaissance'
    when 'resource development' then 'Resource Development'
    when 'initial access' then 'Initial Access'
    when 'execution' then 'Execution'
    when 'persistence' then 'Persistence'
    when 'privilege escalation' then 'Privilege Escalation'
    when 'defense evasion' then 'Defense Evasion'
    when 'credential access' then 'Credential Access'
    when 'discovery' then 'Discovery'
    when 'lateral movement' then 'Lateral Movement'
    when 'collection' then 'Collection'
    when 'command and control' then 'Command and Control'
    when 'command & control' then 'Command and Control'
    when 'exfiltration' then 'Exfiltration'
    when 'impact' then 'Impact'
    else null end as tactic
  from public.company_workspace_threat_campaign_techniques t
  join public.company_workspace_threat_campaigns c
   on c.workspace_id=t.workspace_id and c.id=t.campaign_id
  where t.workspace_id=p_workspace_id
 ), tactic_summary as (
  select tc.sort_order,tc.tactic,count(distinct n.technique_id)::integer as technique_count,
   count(distinct n.campaign_id)::integer as campaign_count,
   coalesce(round(avg(n.confidence))::integer,0) as average_confidence
  from tactic_catalog tc left join normalized n on n.tactic=tc.tactic
  group by tc.sort_order,tc.tactic
 ), technique_summary as (
  select n.technique_id,
   coalesce(max(nullif(n.technique_name,'')),n.technique_id) as technique_name,
   max(n.tactic) as tactic,
   count(distinct n.campaign_id)::integer as campaign_count,
   round(avg(n.confidence))::integer as average_confidence,
   jsonb_agg(distinct jsonb_build_object(
    'campaign_id',n.campaign_id,'campaign_name',n.campaign_name,
    'campaign_status',n.campaign_status,'confidence',n.confidence,
    'evidence_note',n.evidence_note
   )) as campaigns
  from normalized n
  group by n.technique_id
 )
 select jsonb_build_object(
  'tactic_count',14,
  'mapped_tactic_count',(select count(*) from tactic_summary where technique_count>0),
  'technique_count',(select count(distinct technique_id) from normalized),
  'campaign_count',(select count(distinct campaign_id) from normalized),
  'tactics',coalesce((select jsonb_agg(jsonb_build_object(
   'tactic',tactic,'technique_count',technique_count,
   'campaign_count',campaign_count,'average_confidence',average_confidence
  ) order by sort_order) from tactic_summary),'[]'::jsonb),
  'techniques',coalesce((select jsonb_agg(jsonb_build_object(
   'technique_id',technique_id,'technique_name',technique_name,'tactic',tactic,
   'campaign_count',campaign_count,'average_confidence',average_confidence,
   'campaigns',campaigns
  ) order by tactic,technique_id) from technique_summary),'[]'::jsonb),
  'unmapped_tactic_records',(select count(*) from normalized where tactic is null)
 ) into v_result;
 return v_result;
end;$$;

revoke all on function public.get_company_workspace_attack_coverage(uuid) from public,anon;
grant execute on function public.get_company_workspace_attack_coverage(uuid) to authenticated;
