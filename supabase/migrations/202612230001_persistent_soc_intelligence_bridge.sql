-- Phase 18: persist a validated SOC Intelligence training bundle in a company workspace case.
-- Browser access is mediated exclusively by authenticated, tenant-scoped SECURITY DEFINER RPCs.

create table if not exists public.company_workspace_incident_intelligence (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  incident_id uuid not null,
  source_case_id text not null check (length(source_case_id) between 3 and 80),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 65536),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id, incident_id),
  unique (workspace_id, source_case_id),
  foreign key (workspace_id, incident_id)
    references public.company_workspace_incidents(workspace_id, id) on delete cascade
);

create index if not exists company_workspace_incident_intelligence_recent_idx
  on public.company_workspace_incident_intelligence(workspace_id, created_at desc);

alter table public.company_workspace_incident_intelligence enable row level security;
revoke all on public.company_workspace_incident_intelligence from public, anon, authenticated;

create or replace function public.create_company_workspace_incident_from_intelligence(
  p_workspace_id uuid,
  p_title text,
  p_category text,
  p_severity text,
  p_summary text,
  p_impact text,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_title text := trim(coalesce(p_title, ''));
  v_summary text := coalesce(p_summary, '');
  v_impact text := coalesce(p_impact, '');
  v_source_case_id text;
  v_cluster_id text;
  v_alert_count integer;
  v_incident_id uuid;
  v_case_key text;
  v_existing record;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select role into v_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = v_user;

  if v_role is null or v_role not in ('owner', 'admin', 'security_lead', 'analyst') then
    raise exception 'Insufficient workspace permissions' using errcode = '42501';
  end if;

  if length(v_title) < 3 or length(v_title) > 120 then
    raise exception 'Incident title must be 3–120 characters' using errcode = '22023';
  end if;
  if p_category is null or p_category not in ('phishing','malware','data-exposure','unauthorised-access','availability','third-party','policy-violation','other') then
    raise exception 'Invalid incident category' using errcode = '22023';
  end if;
  if p_severity is null or p_severity not in ('p1','p2','p3','p4') then
    raise exception 'Invalid incident severity' using errcode = '22023';
  end if;
  if length(v_summary) > 2000 or length(v_impact) > 2000 then
    raise exception 'Incident summary or impact is too long' using errcode = '22023';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) is distinct from 'object' or pg_column_size(p_payload) > 65536 then
    raise exception 'Intelligence payload must be a JSON object no larger than 64 KiB' using errcode = '22023';
  end if;
  if p_payload->>'practiceOnly' is distinct from 'true' or p_payload->>'schemaVersion' is distinct from '1' then
    raise exception 'Only supported practice intelligence bundles can be imported' using errcode = '22023';
  end if;

  v_source_case_id := p_payload->>'caseId';
  v_cluster_id := p_payload->>'clusterId';
  if v_source_case_id is null or length(v_source_case_id) not between 3 and 80 then
    raise exception 'A valid source case ID is required' using errcode = '22023';
  end if;
  if v_cluster_id is null or length(v_cluster_id) not between 3 and 160 then
    raise exception 'A valid correlation cluster ID is required' using errcode = '22023';
  end if;
  if jsonb_typeof(p_payload->'alertIds') is distinct from 'array'
     or (case when jsonb_typeof(p_payload->'alertIds') = 'array' then jsonb_array_length(p_payload->'alertIds') else 0 end) < 2
     or (case when jsonb_typeof(p_payload->'alertIds') = 'array' then jsonb_array_length(p_payload->'alertIds') else 0 end) > 500 then
    raise exception 'The bundle must contain between 2 and 500 alert references' using errcode = '22023';
  end if;
  if jsonb_typeof(p_payload->'graph') is distinct from 'object'
     or jsonb_typeof(p_payload->'evidenceRequests') is distinct from 'array'
     or (case when jsonb_typeof(p_payload->'evidenceRequests') = 'array' then jsonb_array_length(p_payload->'evidenceRequests') else 0 end) > 50 then
    raise exception 'The intelligence graph or evidence request list is invalid' using errcode = '22023';
  end if;
  if length(coalesce(p_payload->>'analystAssessment','')) < 20
     or length(coalesce(p_payload->>'alternativeExplanations','')) < 10 then
    raise exception 'Analyst assessment and alternative explanations are required' using errcode = '22023';
  end if;

  -- Idempotency: repeated imports of the same training case into one workspace
  -- return the existing case rather than creating duplicate incidents.
  select i.id, i.case_key into v_existing
  from public.company_workspace_incident_intelligence intel
  join public.company_workspace_incidents i
    on i.workspace_id = intel.workspace_id and i.id = intel.incident_id
  where intel.workspace_id = p_workspace_id and intel.source_case_id = v_source_case_id;

  if found then
    return jsonb_build_object(
      'id', v_existing.id,
      'case_key', v_existing.case_key,
      'created', false,
      'message', 'This training case has already been imported into this workspace.'
    );
  end if;

  v_alert_count := jsonb_array_length(p_payload->'alertIds');
  v_case_key := 'CB-' || to_char(now(),'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));

  insert into public.company_workspace_incidents(
    workspace_id, case_key, title, category, severity, summary, impact, owner_id, created_by
  ) values (
    p_workspace_id, v_case_key, v_title, p_category, p_severity, v_summary, v_impact, v_user, v_user
  ) returning id into v_incident_id;

  insert into public.company_workspace_incident_intelligence(
    workspace_id, incident_id, source_case_id, payload, created_by
  ) values (
    p_workspace_id, v_incident_id, v_source_case_id, p_payload, v_user
  );

  insert into public.company_workspace_incident_events(
    workspace_id, incident_id, actor_id, event_type, note, metadata
  ) values (
    p_workspace_id, v_incident_id, v_user, 'incident.intelligence_imported',
    'Validated SOC Intelligence practice bundle imported.',
    jsonb_build_object(
      'source', 'phase17_soc_intelligence',
      'source_case_id', v_source_case_id,
      'cluster_id', v_cluster_id,
      'alert_count', v_alert_count,
      'schema_version', 1
    )
  );

  insert into public.company_workspace_audit_log(
    workspace_id, actor_id, action, target_type, target_id, metadata
  ) values (
    p_workspace_id, v_user, 'incident.intelligence_imported', 'incident', v_incident_id::text,
    jsonb_build_object(
      'case_key', v_case_key,
      'source_case_id', v_source_case_id,
      'cluster_id', v_cluster_id,
      'alert_count', v_alert_count
    )
  );

  return jsonb_build_object(
    'id', v_incident_id,
    'case_key', v_case_key,
    'created', true,
    'message', 'Persistent incident created with its SOC Intelligence bundle.'
  );
end;
$$;

create or replace function public.get_company_workspace_incident_intelligence(
  p_workspace_id uuid,
  p_incident_id uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_payload jsonb;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select role into v_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = v_user;

  if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then
    raise exception 'Insufficient workspace permissions' using errcode = '42501';
  end if;

  select payload into v_payload
  from public.company_workspace_incident_intelligence
  where workspace_id = p_workspace_id and incident_id = p_incident_id;

  if v_payload is null then
    return null;
  end if;
  return v_payload;
end;
$$;

revoke all on function public.create_company_workspace_incident_from_intelligence(uuid,text,text,text,text,text,jsonb) from public, anon;
revoke all on function public.get_company_workspace_incident_intelligence(uuid,uuid) from public, anon;
grant execute on function public.create_company_workspace_incident_from_intelligence(uuid,text,text,text,text,text,jsonb) to authenticated;
grant execute on function public.get_company_workspace_incident_intelligence(uuid,uuid) to authenticated;
