-- Phase 20: workspace-scoped incident SLAs and SOC command-centre metrics.
-- Default targets are operational starting points; workspace security leads can tune them.

create table if not exists public.company_workspace_sla_policies (
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  severity text not null check (severity in ('p1','p2','p3','p4')),
  response_minutes integer not null check (response_minutes between 1 and 10080),
  resolution_minutes integer not null check (resolution_minutes between 1 and 43200),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, severity),
  check (resolution_minutes >= response_minutes)
);

alter table public.company_workspace_sla_policies enable row level security;
revoke all on public.company_workspace_sla_policies from public, anon, authenticated;

create or replace function public.get_company_workspace_sla_overview(p_workspace_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_result jsonb;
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

  insert into public.company_workspace_sla_policies(workspace_id,severity,response_minutes,resolution_minutes)
  values
    (p_workspace_id,'p1',15,240),
    (p_workspace_id,'p2',60,480),
    (p_workspace_id,'p3',240,2880),
    (p_workspace_id,'p4',480,5760)
  on conflict (workspace_id,severity) do nothing;

  with queue as (
    select
      'incident'::text as item_type,
      i.id,
      i.case_key as item_key,
      i.title,
      i.severity,
      i.status,
      i.created_at,
      i.updated_at,
      i.closed_at,
      (i.status <> 'new') as acknowledged
    from public.company_workspace_incidents i
    where i.workspace_id = p_workspace_id
    union all
    select
      'alert'::text,
      a.id,
      a.alert_key,
      a.title,
      a.severity,
      a.status,
      a.created_at,
      a.updated_at,
      a.resolved_at,
      (a.status <> 'new')
    from public.company_workspace_alerts a
    where a.workspace_id = p_workspace_id
  ), scored as (
    select
      q.*,
      p.response_minutes,
      p.resolution_minutes,
      q.created_at + make_interval(mins => p.response_minutes) as response_due_at,
      q.created_at + make_interval(mins => p.resolution_minutes) as resolution_due_at,
      (q.status in ('closed','resolved','false-positive')) as terminal
    from queue q
    join public.company_workspace_sla_policies p
      on p.workspace_id = p_workspace_id and p.severity = q.severity
  )
  select jsonb_build_object(
    'generated_at', now(),
    'policies', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'severity', severity,
        'response_minutes', response_minutes,
        'resolution_minutes', resolution_minutes
      ) order by severity), '[]'::jsonb)
      from public.company_workspace_sla_policies
      where workspace_id = p_workspace_id
    ),
    'metrics', jsonb_build_object(
      'open_items', count(*) filter (where not terminal),
      'response_breached', count(*) filter (where not terminal and not acknowledged and now() > response_due_at),
      'resolution_breached', count(*) filter (where not terminal and now() > resolution_due_at),
      'due_within_hour', count(*) filter (where not terminal and (
        (not acknowledged and response_due_at between now() and now() + interval '1 hour')
        or resolution_due_at between now() and now() + interval '1 hour'
      )),
      'unacknowledged', count(*) filter (where not terminal and not acknowledged)
    ),
    'items', coalesce(jsonb_agg(jsonb_build_object(
      'item_type', item_type,
      'id', id,
      'item_key', item_key,
      'title', title,
      'severity', severity,
      'status', status,
      'created_at', created_at,
      'acknowledged', acknowledged,
      'response_due_at', response_due_at,
      'resolution_due_at', resolution_due_at,
      'response_breached', (not terminal and not acknowledged and now() > response_due_at),
      'resolution_breached', (not terminal and now() > resolution_due_at),
      'terminal', terminal
    ) order by case severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end, created_at asc)
    filter (where not terminal), '[]'::jsonb)
  ) into v_result
  from scored;

  return coalesce(v_result, jsonb_build_object(
    'generated_at', now(),
    'policies', '[]'::jsonb,
    'metrics', jsonb_build_object('open_items',0,'response_breached',0,'resolution_breached',0,'due_within_hour',0,'unacknowledged',0),
    'items', '[]'::jsonb
  ));
end;
$$;

create or replace function public.set_company_workspace_sla_policy(
  p_workspace_id uuid,
  p_severity text,
  p_response_minutes integer,
  p_resolution_minutes integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select role into v_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = v_user;

  if v_role is null or v_role not in ('owner','admin','security_lead') then
    raise exception 'Only workspace owners, admins and security leads can change SLA targets' using errcode = '42501';
  end if;
  if p_severity is null or p_severity not in ('p1','p2','p3','p4') then
    raise exception 'Invalid severity' using errcode = '22023';
  end if;
  if p_response_minutes is null or p_response_minutes not between 1 and 10080
     or p_resolution_minutes is null or p_resolution_minutes not between 1 and 43200
     or p_resolution_minutes < p_response_minutes then
    raise exception 'SLA targets must be within the allowed range and resolution must not precede response' using errcode = '22023';
  end if;

  insert into public.company_workspace_sla_policies(
    workspace_id,severity,response_minutes,resolution_minutes,updated_by,updated_at
  ) values (
    p_workspace_id,p_severity,p_response_minutes,p_resolution_minutes,v_user,now()
  )
  on conflict (workspace_id,severity) do update
  set response_minutes = excluded.response_minutes,
      resolution_minutes = excluded.resolution_minutes,
      updated_by = excluded.updated_by,
      updated_at = now();

  insert into public.company_workspace_audit_log(
    workspace_id,actor_id,action,target_type,target_id,metadata
  ) values (
    p_workspace_id,v_user,'sla.policy_updated','sla_policy',p_severity,
    jsonb_build_object('response_minutes',p_response_minutes,'resolution_minutes',p_resolution_minutes)
  );

  return jsonb_build_object(
    'severity',p_severity,
    'response_minutes',p_response_minutes,
    'resolution_minutes',p_resolution_minutes
  );
end;
$$;

revoke all on function public.get_company_workspace_sla_overview(uuid) from public, anon;
revoke all on function public.set_company_workspace_sla_policy(uuid,text,integer,integer) from public, anon;
grant execute on function public.get_company_workspace_sla_overview(uuid) to authenticated;
grant execute on function public.set_company_workspace_sla_policy(uuid,text,integer,integer) to authenticated;
