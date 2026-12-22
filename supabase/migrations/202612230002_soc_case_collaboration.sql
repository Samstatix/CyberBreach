-- Phase 19: analyst collaboration, threaded case comments and accountable handovers.
-- Direct table access is revoked. All reads/writes are mediated by authenticated tenant-scoped RPCs.

create table if not exists public.company_workspace_incident_comments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  incident_id uuid not null,
  parent_comment_id uuid,
  author_id uuid references auth.users(id) on delete set null,
  body text not null check (length(trim(body)) between 1 and 3000),
  created_at timestamptz not null default now(),
  unique (workspace_id, incident_id, id),
  foreign key (workspace_id, incident_id)
    references public.company_workspace_incidents(workspace_id, id) on delete cascade,
  foreign key (workspace_id, incident_id, parent_comment_id)
    references public.company_workspace_incident_comments(workspace_id, incident_id, id) on delete cascade
);

create index if not exists company_workspace_incident_comments_recent_idx
  on public.company_workspace_incident_comments(workspace_id, incident_id, created_at);

create table if not exists public.company_workspace_incident_handovers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  incident_id uuid not null,
  from_owner_id uuid references auth.users(id) on delete set null,
  to_owner_id uuid not null references auth.users(id) on delete restrict,
  handed_over_by uuid references auth.users(id) on delete set null,
  reason text not null check (length(trim(reason)) between 3 and 2000),
  created_at timestamptz not null default now(),
  foreign key (workspace_id, incident_id)
    references public.company_workspace_incidents(workspace_id, id) on delete cascade
);

create index if not exists company_workspace_incident_handovers_recent_idx
  on public.company_workspace_incident_handovers(workspace_id, incident_id, created_at desc);

alter table public.company_workspace_incident_comments enable row level security;
alter table public.company_workspace_incident_handovers enable row level security;
revoke all on public.company_workspace_incident_comments, public.company_workspace_incident_handovers from public, anon, authenticated;

create or replace function public.get_company_workspace_incident_collaboration(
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

  if not exists (
    select 1 from public.company_workspace_incidents
    where workspace_id = p_workspace_id and id = p_incident_id
  ) then
    raise exception 'Incident not found in this workspace' using errcode = 'P0002';
  end if;

  select jsonb_build_object(
    'comments', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id,
        'parent_comment_id', c.parent_comment_id,
        'body', c.body,
        'author_id', c.author_id,
        'author_name', coalesce(p.display_name, p.username, 'Former member'),
        'created_at', c.created_at
      ) order by c.created_at asc), '[]'::jsonb)
      from public.company_workspace_incident_comments c
      left join public.profiles p on p.id = c.author_id
      where c.workspace_id = p_workspace_id and c.incident_id = p_incident_id
    ),
    'handovers', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', h.id,
        'from_owner_id', h.from_owner_id,
        'from_owner_name', coalesce(fp.display_name, fp.username, 'Unassigned'),
        'to_owner_id', h.to_owner_id,
        'to_owner_name', coalesce(tp.display_name, tp.username, 'Former member'),
        'handed_over_by', h.handed_over_by,
        'handed_over_by_name', coalesce(ap.display_name, ap.username, 'Former member'),
        'reason', h.reason,
        'created_at', h.created_at
      ) order by h.created_at desc), '[]'::jsonb)
      from public.company_workspace_incident_handovers h
      left join public.profiles fp on fp.id = h.from_owner_id
      left join public.profiles tp on tp.id = h.to_owner_id
      left join public.profiles ap on ap.id = h.handed_over_by
      where h.workspace_id = p_workspace_id and h.incident_id = p_incident_id
    )
  ) into v_result;

  return v_result;
end;
$$;

create or replace function public.add_company_workspace_incident_comment(
  p_workspace_id uuid,
  p_incident_id uuid,
  p_body text,
  p_parent_comment_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_body text := trim(coalesce(p_body, ''));
  v_comment_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select role into v_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = v_user;

  if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
    raise exception 'Insufficient workspace permissions' using errcode = '42501';
  end if;
  if length(v_body) < 1 or length(v_body) > 3000 then
    raise exception 'Comment must contain 1–3000 characters' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.company_workspace_incidents
    where workspace_id = p_workspace_id and id = p_incident_id
  ) then
    raise exception 'Incident not found in this workspace' using errcode = 'P0002';
  end if;
  if p_parent_comment_id is not null and not exists (
    select 1 from public.company_workspace_incident_comments
    where workspace_id = p_workspace_id
      and incident_id = p_incident_id
      and id = p_parent_comment_id
  ) then
    raise exception 'Parent comment must belong to this incident and workspace' using errcode = '22023';
  end if;

  insert into public.company_workspace_incident_comments(
    workspace_id, incident_id, parent_comment_id, author_id, body
  ) values (
    p_workspace_id, p_incident_id, p_parent_comment_id, v_user, v_body
  ) returning id into v_comment_id;

  insert into public.company_workspace_incident_events(
    workspace_id, incident_id, actor_id, event_type, note, metadata
  ) values (
    p_workspace_id, p_incident_id, v_user, 'incident.comment_added',
    left(v_body, 500),
    jsonb_build_object('comment_id', v_comment_id, 'parent_comment_id', p_parent_comment_id)
  );

  insert into public.company_workspace_audit_log(
    workspace_id, actor_id, action, target_type, target_id, metadata
  ) values (
    p_workspace_id, v_user, 'incident.comment_added', 'incident', p_incident_id::text,
    jsonb_build_object('comment_id', v_comment_id, 'parent_comment_id', p_parent_comment_id)
  );

  return jsonb_build_object('id', v_comment_id, 'created_at', now());
end;
$$;

create or replace function public.handover_company_workspace_incident(
  p_workspace_id uuid,
  p_incident_id uuid,
  p_to_owner_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_reason text := trim(coalesce(p_reason, ''));
  v_from_owner_id uuid;
  v_to_role text;
  v_title text;
  v_case_key text;
  v_handover_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select role into v_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = v_user;

  if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then
    raise exception 'Insufficient workspace permissions' using errcode = '42501';
  end if;
  if p_to_owner_id is null then
    raise exception 'Choose an analyst to receive this case' using errcode = '22023';
  end if;
  if length(v_reason) < 3 or length(v_reason) > 2000 then
    raise exception 'Handover reason must contain 3–2000 characters' using errcode = '22023';
  end if;

  select role into v_to_role
  from public.company_workspace_members
  where workspace_id = p_workspace_id and user_id = p_to_owner_id;

  if v_to_role is null or v_to_role not in ('owner','admin','security_lead','analyst') then
    raise exception 'Recipient must be an active workspace owner, admin, security lead or analyst' using errcode = '22023';
  end if;

  select owner_id, title, case_key
  into v_from_owner_id, v_title, v_case_key
  from public.company_workspace_incidents
  where workspace_id = p_workspace_id and id = p_incident_id
  for update;

  if v_title is null then
    raise exception 'Incident not found in this workspace' using errcode = 'P0002';
  end if;
  if v_from_owner_id = p_to_owner_id then
    raise exception 'This analyst already owns the case' using errcode = '22023';
  end if;

  update public.company_workspace_incidents
  set owner_id = p_to_owner_id, updated_at = now()
  where workspace_id = p_workspace_id and id = p_incident_id;

  insert into public.company_workspace_incident_handovers(
    workspace_id, incident_id, from_owner_id, to_owner_id, handed_over_by, reason
  ) values (
    p_workspace_id, p_incident_id, v_from_owner_id, p_to_owner_id, v_user, v_reason
  ) returning id into v_handover_id;

  insert into public.company_workspace_incident_events(
    workspace_id, incident_id, actor_id, event_type, note, metadata
  ) values (
    p_workspace_id, p_incident_id, v_user, 'incident.handed_over',
    v_reason,
    jsonb_build_object(
      'handover_id', v_handover_id,
      'from_owner_id', v_from_owner_id,
      'to_owner_id', p_to_owner_id
    )
  );

  insert into public.company_workspace_audit_log(
    workspace_id, actor_id, action, target_type, target_id, metadata
  ) values (
    p_workspace_id, v_user, 'incident.handed_over', 'incident', p_incident_id::text,
    jsonb_build_object(
      'case_key', v_case_key,
      'from_owner_id', v_from_owner_id,
      'to_owner_id', p_to_owner_id,
      'handover_id', v_handover_id
    )
  );

  return jsonb_build_object('id', v_handover_id, 'owner_id', p_to_owner_id, 'case_key', v_case_key);
end;
$$;

revoke all on function public.get_company_workspace_incident_collaboration(uuid,uuid) from public, anon;
revoke all on function public.add_company_workspace_incident_comment(uuid,uuid,text,uuid) from public, anon;
revoke all on function public.handover_company_workspace_incident(uuid,uuid,uuid,text) from public, anon;
grant execute on function public.get_company_workspace_incident_collaboration(uuid,uuid) to authenticated;
grant execute on function public.add_company_workspace_incident_comment(uuid,uuid,text,uuid) to authenticated;
grant execute on function public.handover_company_workspace_incident(uuid,uuid,uuid,text) to authenticated;
