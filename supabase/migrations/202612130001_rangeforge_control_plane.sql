-- CyberBreach RangeForge control plane.
-- This migration adds persistent, account-owned lab sessions and a server-only
-- worker queue. It does NOT execute code or provision infrastructure by itself.
-- The global feature switch and every template remain disabled by default.

create table if not exists public.rangeforge_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  max_global_sessions integer not null default 0
    check (max_global_sessions between 0 and 500),
  max_sessions_per_user integer not null default 1
    check (max_sessions_per_user between 1 and 5),
  max_session_minutes integer not null default 60
    check (max_session_minutes between 1 and 60),
  provision_timeout_minutes integer not null default 10
    check (provision_timeout_minutes between 1 and 30),
  create_cooldown_seconds integer not null default 30
    check (create_cooldown_seconds between 0 and 3600),
  max_job_attempts integer not null default 5
    check (max_job_attempts between 1 and 10),
  updated_at timestamptz not null default now()
);

insert into public.rangeforge_settings (
  singleton, enabled, max_global_sessions, max_sessions_per_user,
  max_session_minutes, provision_timeout_minutes, create_cooldown_seconds,
  max_job_attempts
) values (true, false, 0, 1, 60, 10, 30, 5)
on conflict (singleton) do nothing;

create table if not exists public.rangeforge_templates (
  template_id text primary key
    check (template_id ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  display_name text not null
    check (length(trim(display_name)) between 3 and 100),
  description text not null default ''
    check (length(description) <= 500),
  max_session_minutes integer not null default 30
    check (max_session_minutes between 1 and 60),
  enabled boolean not null default false,
  created_at timestamptz not null default now()
);

-- This is a catalogue entry for future review, not a launchable lab.
insert into public.rangeforge_templates (
  template_id, display_name, description, max_session_minutes, enabled
) values (
  'linux-foundations-microvm',
  'Linux Foundations (MicroVM)',
  'Disabled until a separately deployed and independently reviewed microVM worker is approved.',
  30,
  false
)
on conflict (template_id) do nothing;

create table if not exists public.rangeforge_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  template_id text not null
    references public.rangeforge_templates(template_id) on delete restrict,
  state text not null default 'queued'
    check (state in ('queued','provisioning','ready','terminating','terminated','failed')),
  requested_minutes integer not null
    check (requested_minutes between 1 and 60),
  request_key text not null
    check (request_key ~ '^[A-Za-z0-9._:-]{16,128}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null,
  terminated_at timestamptz,
  failure_code text
    check (failure_code is null or failure_code in (
      'provisioning_failed','cleanup_failed','worker_unavailable',
      'resource_limit','lease_expired'
    )),
  unique (owner_id, request_key),
  check (
    (state = 'terminated' and terminated_at is not null)
    or (state <> 'terminated' and terminated_at is null)
  )
);

create index if not exists rangeforge_sessions_owner_recent_idx
  on public.rangeforge_sessions(owner_id, created_at desc);
create index if not exists rangeforge_sessions_active_idx
  on public.rangeforge_sessions(state, expires_at)
  where state <> 'terminated';

-- Opaque provider references are private worker metadata. They are never
-- included in learner-facing session payloads.
create table if not exists public.rangeforge_worker_bindings (
  session_id uuid primary key
    references public.rangeforge_sessions(id) on delete cascade,
  provider_name text not null
    check (length(trim(provider_name)) between 2 and 60),
  provider_session_ref text not null
    check (length(provider_session_ref) between 1 and 200),
  assigned_at timestamptz not null default now(),
  cleanup_verified_at timestamptz
);

create table if not exists public.rangeforge_workers (
  worker_id uuid primary key,
  worker_name text not null
    check (length(trim(worker_name)) between 3 and 80),
  provider_name text not null
    check (length(trim(provider_name)) between 2 and 60),
  ready boolean not null default false,
  last_heartbeat_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rangeforge_jobs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null
    references public.rangeforge_sessions(id) on delete cascade,
  job_type text not null check (job_type in ('provision','terminate')),
  state text not null default 'pending'
    check (state in ('pending','leased','completed','dead','cancelled')),
  attempt_count integer not null default 0
    check (attempt_count between 0 and 10),
  available_at timestamptz not null default now(),
  lease_token_digest bytea,
  lease_expires_at timestamptz,
  last_error_code text
    check (last_error_code is null or last_error_code in (
      'provisioning_failed','cleanup_failed','worker_unavailable',
      'resource_limit','lease_expired'
    )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (session_id, job_type),
  check (
    (state = 'leased' and lease_token_digest is not null and lease_expires_at is not null)
    or (state <> 'leased' and lease_token_digest is null and lease_expires_at is null)
  )
);

create index if not exists rangeforge_jobs_claim_idx
  on public.rangeforge_jobs(state, available_at, created_at);
create index if not exists rangeforge_jobs_session_idx
  on public.rangeforge_jobs(session_id, state);

create table if not exists public.rangeforge_session_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null
    references public.rangeforge_sessions(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  actor_type text not null check (actor_type in ('learner','worker','system')),
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in (
    'session_created','provision_claimed','provision_completed',
    'termination_requested','termination_claimed','cleanup_verified',
    'session_failed','session_terminated','lease_expired','worker_job_retried'
  )),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object' and pg_column_size(metadata) <= 2048),
  created_at timestamptz not null default now()
);

create index if not exists rangeforge_session_events_owner_recent_idx
  on public.rangeforge_session_events(owner_id, created_at desc);
create index if not exists rangeforge_session_events_session_idx
  on public.rangeforge_session_events(session_id, created_at);

alter table public.rangeforge_settings enable row level security;
alter table public.rangeforge_templates enable row level security;
alter table public.rangeforge_sessions enable row level security;
alter table public.rangeforge_worker_bindings enable row level security;
alter table public.rangeforge_workers enable row level security;
alter table public.rangeforge_jobs enable row level security;
alter table public.rangeforge_session_events enable row level security;

-- No browser role, including authenticated learners, can read or mutate the
-- control plane directly. All learner access is through owner-scoped RPCs.
revoke all on public.rangeforge_settings from public, anon, authenticated, service_role;
revoke all on public.rangeforge_templates from public, anon, authenticated, service_role;
revoke all on public.rangeforge_sessions from public, anon, authenticated, service_role;
revoke all on public.rangeforge_worker_bindings from public, anon, authenticated, service_role;
revoke all on public.rangeforge_workers from public, anon, authenticated, service_role;
revoke all on public.rangeforge_jobs from public, anon, authenticated, service_role;
revoke all on public.rangeforge_session_events from public, anon, authenticated, service_role;

create or replace function public.rangeforge_session_payload(
  p_session_id uuid,
  p_owner_id uuid,
  p_reused boolean default false
)
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
  select jsonb_build_object(
    'id', s.id,
    'template_id', s.template_id,
    'template_name', t.display_name,
    'state', s.state,
    'requested_minutes', s.requested_minutes,
    'created_at', s.created_at,
    'updated_at', s.updated_at,
    'expires_at', s.expires_at,
    'terminated_at', s.terminated_at,
    'failure_code', s.failure_code,
    'reused', p_reused
  )
  from public.rangeforge_sessions as s
  join public.rangeforge_templates as t on t.template_id = s.template_id
  where s.id = p_session_id and s.owner_id = p_owner_id;
$$;

revoke all on function public.rangeforge_session_payload(uuid, uuid, boolean)
  from public, anon, authenticated, service_role;

create or replace function public.rangeforge_worker_heartbeat(
  p_worker_id uuid,
  p_worker_name text,
  p_provider_name text,
  p_ready boolean
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $rangeforge_worker_heartbeat$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Worker service role required' using errcode = '42501';
  end if;
  if p_worker_id is null
     or p_worker_name is null
     or length(trim(p_worker_name)) not between 3 and 80
     or p_provider_name is null
     or length(trim(p_provider_name)) not between 2 and 60
     or p_ready is null then
    raise exception 'Invalid worker heartbeat payload' using errcode = '22023';
  end if;

  insert into public.rangeforge_workers (
    worker_id, worker_name, provider_name, ready, last_heartbeat_at, created_at, updated_at
  ) values (
    p_worker_id, trim(p_worker_name), trim(p_provider_name), p_ready, now(), now(), now()
  )
  on conflict (worker_id) do update
    set worker_name = excluded.worker_name,
        provider_name = excluded.provider_name,
        ready = excluded.ready,
        last_heartbeat_at = now(),
        updated_at = now();

  return jsonb_build_object(
    'worker_id', p_worker_id,
    'ready', p_ready,
    'last_heartbeat_at', now()
  );
end;
$rangeforge_worker_heartbeat$;

create or replace function public.rangeforge_get_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $rangeforge_status$
declare
  v_user_id uuid := auth.uid();
  v_settings public.rangeforge_settings%rowtype;
  v_templates jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_settings
  from public.rangeforge_settings
  where singleton = true;

  if not found then
    raise exception 'RangeForge policy is unavailable' using errcode = '55000';
  end if;

  -- Expose the catalogue and learner-safe limits, never provider references,
  -- global occupancy, worker secrets or private queue metadata.
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'template_id', t.template_id,
        'display_name', t.display_name,
        'description', t.description,
        'max_session_minutes', t.max_session_minutes,
        'enabled', t.enabled
      )
      order by t.display_name
    ),
    '[]'::jsonb
  )
  into v_templates
  from public.rangeforge_templates as t;

  return jsonb_build_object(
    'enabled', v_settings.enabled and v_settings.max_global_sessions > 0,
    'worker_ready', exists (
      select 1 from public.rangeforge_workers as w
      where w.ready and w.last_heartbeat_at > now() - interval '90 seconds'
    ),
    'max_session_minutes', v_settings.max_session_minutes,
    'max_sessions_per_user', v_settings.max_sessions_per_user,
    'templates', v_templates
  );
end;
$rangeforge_status$;

create or replace function public.rangeforge_create_session(
  p_template_id text,
  p_requested_minutes integer,
  p_request_key text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_settings public.rangeforge_settings%rowtype;
  v_template public.rangeforge_templates%rowtype;
  v_existing public.rangeforge_sessions%rowtype;
  v_session public.rangeforge_sessions%rowtype;
  v_user_active integer;
  v_global_active integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_template_id is null
     or p_template_id !~ '^[a-z0-9][a-z0-9-]{1,79}$'
     or p_requested_minutes is null
     or p_requested_minutes not between 1 and 60
     or p_request_key is null
     or p_request_key !~ '^[A-Za-z0-9._:-]{16,128}$' then
    raise exception 'Invalid lab session request' using errcode = '22023';
  end if;

  -- Serialise quota checks and inserts so concurrent launches cannot oversubscribe.
  select * into v_settings
  from public.rangeforge_settings
  where singleton = true
  for update;

  if not found then
    raise exception 'RangeForge policy is unavailable' using errcode = '55000';
  end if;

  -- Safe retries return the original record and never enqueue a duplicate worker job.
  select * into v_existing
  from public.rangeforge_sessions
  where owner_id = v_user_id and request_key = p_request_key;

  if found then
    if v_existing.template_id <> p_template_id
       or v_existing.requested_minutes <> p_requested_minutes then
      raise exception 'Idempotency key was reused for a different request' using errcode = '22023';
    end if;
    return public.rangeforge_session_payload(v_existing.id, v_user_id, true);
  end if;

  if not v_settings.enabled or v_settings.max_global_sessions < 1 then
    raise exception 'RangeForge sessions are not enabled' using errcode = '55000';
  end if;

  if not exists (
    select 1 from public.rangeforge_workers as w
    where w.ready and w.last_heartbeat_at > now() - interval '90 seconds'
  ) then
    raise exception 'No healthy RangeForge worker is available' using errcode = '55000';
  end if;

  select * into v_template
  from public.rangeforge_templates
  where template_id = p_template_id and enabled = true;

  if not found then
    raise exception 'Requested lab template is not enabled' using errcode = '55000';
  end if;

  if p_requested_minutes > least(v_settings.max_session_minutes, v_template.max_session_minutes) then
    raise exception 'Requested session duration exceeds the configured limit' using errcode = '22023';
  end if;

  if v_settings.create_cooldown_seconds > 0 and exists (
    select 1 from public.rangeforge_sessions
    where owner_id = v_user_id
      and created_at > now() - make_interval(secs => v_settings.create_cooldown_seconds)
  ) then
    raise exception 'Please wait before requesting another lab session' using errcode = '54000';
  end if;

  -- Failed/terminating sessions retain quota until cleanup has been verified.
  select count(*) into v_user_active
  from public.rangeforge_sessions
  where owner_id = v_user_id and state <> 'terminated';

  if v_user_active >= v_settings.max_sessions_per_user then
    raise exception 'You have reached your active lab session limit' using errcode = '54000';
  end if;

  select count(*) into v_global_active
  from public.rangeforge_sessions
  where state <> 'terminated';

  if v_global_active >= v_settings.max_global_sessions then
    raise exception 'Lab capacity is temporarily full' using errcode = '54000';
  end if;

  insert into public.rangeforge_sessions (
    owner_id, template_id, state, requested_minutes, request_key, expires_at
  ) values (
    v_user_id,
    p_template_id,
    'queued',
    p_requested_minutes,
    p_request_key,
    now() + make_interval(mins => v_settings.provision_timeout_minutes)
  )
  returning * into v_session;

  insert into public.rangeforge_jobs (session_id, job_type)
  values (v_session.id, 'provision');

  insert into public.rangeforge_session_events (
    session_id, owner_id, actor_type, actor_id, event_type, metadata
  ) values (
    v_session.id, v_user_id, 'learner', v_user_id, 'session_created',
    jsonb_build_object('template_id', p_template_id, 'requested_minutes', p_requested_minutes)
  );

  return public.rangeforge_session_payload(v_session.id, v_user_id, false);
end;
$$;

create or replace function public.rangeforge_list_sessions(p_limit integer default 25)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_limit is null or p_limit not between 1 and 50 then
    raise exception 'Invalid session list limit' using errcode = '22023';
  end if;

  select coalesce(
    jsonb_agg(public.rangeforge_session_payload(s.id, v_user_id, false) order by s.created_at desc),
    '[]'::jsonb
  )
  into v_result
  from (
    select id, created_at
    from public.rangeforge_sessions
    where owner_id = v_user_id
    order by created_at desc
    limit p_limit
  ) as s;

  return v_result;
end;
$$;

create or replace function public.rangeforge_get_session(p_session_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_session_id is null then
    raise exception 'Session ID is required' using errcode = '22023';
  end if;

  v_result := public.rangeforge_session_payload(p_session_id, v_user_id, false);
  if v_result is null then
    raise exception 'Session not found' using errcode = 'P0002';
  end if;
  return v_result;
end;
$$;

create or replace function public.rangeforge_terminate_session(p_session_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_session public.rangeforge_sessions%rowtype;
  v_provision_job public.rangeforge_jobs%rowtype;
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_session_id is null then
    raise exception 'Session ID is required' using errcode = '22023';
  end if;

  select * into v_session
  from public.rangeforge_sessions
  where id = p_session_id and owner_id = v_user_id
  for update;

  if not found then
    raise exception 'Session not found' using errcode = 'P0002';
  end if;

  if v_session.state = 'terminated' then
    return public.rangeforge_session_payload(v_session.id, v_user_id, false);
  end if;

  if v_session.state = 'queued' then
    select * into v_provision_job
    from public.rangeforge_jobs
    where session_id = v_session.id and job_type = 'provision'
    for update;

    if not found or v_provision_job.state in ('pending','cancelled') then
      update public.rangeforge_jobs
      set state = 'cancelled', updated_at = now(),
          lease_token_digest = null, lease_expires_at = null
      where session_id = v_session.id and job_type = 'provision'
        and state = 'pending';

      update public.rangeforge_sessions
      set state = 'terminated', terminated_at = now(), updated_at = now()
      where id = v_session.id
      returning * into v_session;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, actor_id, event_type, metadata
      ) values (
        v_session.id, v_user_id, 'learner', v_user_id, 'session_terminated',
        jsonb_build_object('reason', 'cancelled_before_worker_claim')
      );

      return public.rangeforge_session_payload(v_session.id, v_user_id, false);
    end if;
  end if;

  update public.rangeforge_sessions
  set state = 'terminating', updated_at = now()
  where id = v_session.id and state <> 'terminating'
  returning * into v_session;

  if not found then
    select * into v_session from public.rangeforge_sessions where id = p_session_id;
  else
    insert into public.rangeforge_session_events (
      session_id, owner_id, actor_type, actor_id, event_type, metadata
    ) values (
      v_session.id, v_user_id, 'learner', v_user_id, 'termination_requested', '{}'::jsonb
    );
  end if;

  insert into public.rangeforge_jobs (session_id, job_type)
  values (v_session.id, 'terminate')
  on conflict (session_id, job_type) do update
    set state = 'pending', attempt_count = 0, available_at = now(),
        lease_token_digest = null, lease_expires_at = null,
        last_error_code = null, completed_at = null, updated_at = now()
    where public.rangeforge_jobs.state in ('dead','cancelled');

  v_result := public.rangeforge_session_payload(v_session.id, v_user_id, false);
  return jsonb_set(v_result, '{termination_requested}', 'true'::jsonb, true);
end;
$$;

-- Server-only worker claim. The plaintext lease token is returned once to the
-- worker; only its SHA-256 digest is stored. SKIP LOCKED permits parallel workers.
-- session_id is the provider idempotency key and must be used for create/reconcile.

create or replace function public.rangeforge_claim_jobs(
  p_limit integer default 5,
  p_lease_seconds integer default 120
)
returns table (
  job_id uuid,
  session_id uuid,
  job_type text,
  lease_token text,
  attempt_count integer,
  template_id text,
  requested_minutes integer,
  provider_session_ref text
)
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_job public.rangeforge_jobs%rowtype;
  v_session public.rangeforge_sessions%rowtype;
  v_settings public.rangeforge_settings%rowtype;
  v_token text;
  v_provider_ref text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Worker service role required' using errcode = '42501';
  end if;
  if p_limit is null or p_limit not between 1 and 10
     or p_lease_seconds is null or p_lease_seconds not between 30 and 300 then
    raise exception 'Invalid worker claim limits' using errcode = '22023';
  end if;

  select * into v_settings from public.rangeforge_settings where singleton = true;
  if not found then
    raise exception 'RangeForge policy is unavailable' using errcode = '55000';
  end if;

  -- Lock order is always session -> job. This matches learner termination,
  -- expiry processing and worker completion, avoiding lock-order deadlocks.
  -- When the operator disables RangeForge, safely cancel only queued jobs
  -- that no worker has claimed. In-flight work is reconciled through cleanup.
  for v_session in
    select s.*
    from public.rangeforge_sessions as s
    where s.state = 'queued'
      and (
        not v_settings.enabled
        or v_settings.max_global_sessions < 1
        or not exists (
          select 1 from public.rangeforge_templates as t
          where t.template_id = s.template_id and t.enabled
        )
      )
      and exists (
        select 1 from public.rangeforge_jobs as j
        where j.session_id = s.id
          and j.job_type = 'provision'
          and j.state = 'pending'
      )
    order by s.created_at
    for update of s skip locked
    limit 100
  loop
      update public.rangeforge_jobs as queued_job
      set state = 'cancelled',
          lease_token_digest = null,
          lease_expires_at = null,
          updated_at = now()
      where queued_job.session_id = v_session.id
        and queued_job.job_type = 'provision'
        and queued_job.state = 'pending';

      update public.rangeforge_sessions
      set state = 'terminated',
          terminated_at = now(),
          updated_at = now()
      where id = v_session.id;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'system', 'session_terminated',
        jsonb_build_object('reason', 'rangeforge_disabled_before_worker_claim')
      );
  end loop;

  if not exists (
    select 1 from public.rangeforge_workers as w
    where w.ready and w.last_heartbeat_at > now() - interval '90 seconds'
  ) then
    return;
  end if;

  for v_session in
    select s.*
    from public.rangeforge_sessions as s
    where exists (
      select 1
      from public.rangeforge_jobs as j
      join public.rangeforge_templates as t on t.template_id = s.template_id
      where j.session_id = s.id
        and (
          (j.state = 'pending' and j.available_at <= now())
          or (j.state = 'leased' and j.lease_expires_at <= now())
        )
        and (
          (j.job_type = 'provision'
            and v_settings.enabled
            and v_settings.max_global_sessions > 0
            and t.enabled
            and s.state in ('queued','provisioning'))
          or
          (j.job_type = 'terminate' and s.state in ('terminating','failed'))
        )
        and not exists (
          select 1
          from public.rangeforge_jobs as active
          where active.session_id = j.session_id
            and active.id <> j.id
            and active.state = 'leased'
            and active.lease_expires_at > now()
        )
    )
    order by s.created_at
    for update of s skip locked
    limit p_limit
  loop
    -- The session row is already locked before the job row.
    select j.* into v_job
    from public.rangeforge_jobs as j
    join public.rangeforge_templates as t on t.template_id = v_session.template_id
    where j.session_id = v_session.id
      and (
        (j.state = 'pending' and j.available_at <= now())
        or (j.state = 'leased' and j.lease_expires_at <= now())
      )
      and (
        (j.job_type = 'provision'
          and v_settings.enabled
          and v_settings.max_global_sessions > 0
          and t.enabled
          and v_session.state in ('queued','provisioning'))
        or
        (j.job_type = 'terminate' and v_session.state in ('terminating','failed'))
      )
      and not exists (
        select 1
        from public.rangeforge_jobs as active
        where active.session_id = j.session_id
          and active.id <> j.id
          and active.state = 'leased'
          and active.lease_expires_at > now()
      )
    order by j.available_at, j.created_at
    for update of j skip locked
    limit 1;

    if not found then
      continue;
    end if;

    if v_job.attempt_count >= v_settings.max_job_attempts then
      update public.rangeforge_jobs
      set state = 'dead',
          lease_token_digest = null,
          lease_expires_at = null,
          last_error_code = coalesce(
            last_error_code,
            case when v_job.job_type = 'terminate'
              then 'cleanup_failed' else 'worker_unavailable' end
          ),
          updated_at = now()
      where id = v_job.id;

      if v_job.job_type = 'provision' then
        -- A worker may have created a resource and crashed before recording
        -- its provider reference. Reconcile by the stable session ID rather
        -- than declaring the session safely terminated.
        update public.rangeforge_sessions
        set state = 'terminating',
            failure_code = 'provisioning_failed',
            updated_at = now()
        where id = v_session.id;

        insert into public.rangeforge_jobs (session_id, job_type)
        values (v_session.id, 'terminate')
        on conflict (session_id, job_type) do update
          set state = 'pending',
              attempt_count = 0,
              available_at = now(),
              lease_token_digest = null,
              lease_expires_at = null,
              last_error_code = null,
              completed_at = null,
              updated_at = now()
          where public.rangeforge_jobs.state in ('dead','cancelled');

        insert into public.rangeforge_session_events (
          session_id, owner_id, actor_type, event_type, metadata
        ) values (
          v_session.id, v_session.owner_id, 'system', 'worker_job_retried',
          jsonb_build_object(
            'job_type', 'provision',
            'reason', 'retry_limit_reached_cleanup_reconciliation_enqueued'
          )
        );
      else
        update public.rangeforge_sessions
        set state = 'failed',
            failure_code = 'cleanup_failed',
            updated_at = now()
        where id = v_session.id and state <> 'terminated';

        insert into public.rangeforge_session_events (
          session_id, owner_id, actor_type, event_type, metadata
        ) values (
          v_session.id, v_session.owner_id, 'system', 'session_failed',
          jsonb_build_object('reason', 'cleanup_retry_limit_reached')
        );
      end if;
      continue;
    end if;

    v_token := encode(extensions.gen_random_bytes(32), 'hex');

    update public.rangeforge_jobs as target
    set state = 'leased',
        attempt_count = target.attempt_count + 1,
        lease_token_digest = extensions.digest(v_token, 'sha256'),
        lease_expires_at = now() + make_interval(secs => p_lease_seconds),
        updated_at = now()
    where id = v_job.id
    returning * into v_job;

    if v_job.job_type = 'provision' and v_session.state = 'queued' then
      update public.rangeforge_sessions
      set state = 'provisioning', updated_at = now()
      where id = v_session.id;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'worker', 'provision_claimed',
        jsonb_build_object(
          'attempt', v_job.attempt_count,
          'provider_idempotency_key', v_session.id::text
        )
      );
    elsif v_job.job_type = 'terminate' and v_session.state = 'failed' then
      update public.rangeforge_sessions
      set state = 'terminating', updated_at = now()
      where id = v_session.id;
    end if;

    select b.provider_session_ref into v_provider_ref
    from public.rangeforge_worker_bindings as b
    where b.session_id = v_session.id;

    -- session_id is the stable provider idempotency/reconciliation key.
    -- A provider adapter must ensure retries do not create duplicate resources
    -- and must search by this key before reporting cleanup as verified.
    return query
    select v_job.id, v_session.id, v_job.job_type, v_token,
           v_job.attempt_count, v_session.template_id,
           v_session.requested_minutes, v_provider_ref;
  end loop;
end;
$$;



create or replace function public.rangeforge_renew_job_lease(
  p_job_id uuid,
  p_lease_token text,
  p_lease_seconds integer default 120
)
returns timestamptz
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_job public.rangeforge_jobs%rowtype;
  v_session_id uuid;
  v_new_expiry timestamptz;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Worker service role required' using errcode = '42501';
  end if;
  if p_job_id is null or p_lease_token is null
     or p_lease_token !~ '^[0-9a-f]{64}$'
     or p_lease_seconds is null or p_lease_seconds not between 30 and 300 then
    raise exception 'Invalid worker lease renewal payload' using errcode = '22023';
  end if;

  -- Read the parent ID without locking, then acquire locks in session -> job order.
  select session_id into v_session_id
  from public.rangeforge_jobs
  where id = p_job_id;

  if v_session_id is null then
    raise exception 'Worker job not found' using errcode = 'P0002';
  end if;

  perform 1
  from public.rangeforge_sessions
  where id = v_session_id
  for update;

  select * into v_job
  from public.rangeforge_jobs
  where id = p_job_id
  for update;

  if not found
     or v_job.session_id <> v_session_id
     or v_job.state <> 'leased'
     or v_job.lease_expires_at <= now()
     or v_job.lease_token_digest <> extensions.digest(p_lease_token, 'sha256') then
    raise exception 'Worker lease is invalid or expired' using errcode = '42501';
  end if;

  v_new_expiry := now() + make_interval(secs => p_lease_seconds);
  update public.rangeforge_jobs
  set lease_expires_at = v_new_expiry,
      updated_at = now()
  where id = p_job_id;

  return v_new_expiry;
end;
$$;

create or replace function public.rangeforge_complete_job(
  p_job_id uuid,
  p_lease_token text,
  p_succeeded boolean,
  p_provider_name text default null,
  p_provider_session_ref text default null,
  p_cleanup_verified boolean default false,
  p_error_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_job public.rangeforge_jobs%rowtype;
  v_session public.rangeforge_sessions%rowtype;
  v_settings public.rangeforge_settings%rowtype;
  v_error_code text;
  v_retry boolean;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Worker service role required' using errcode = '42501';
  end if;
  if p_job_id is null or p_lease_token is null
     or p_lease_token !~ '^[0-9a-f]{64}$'
     or p_succeeded is null then
    raise exception 'Invalid worker completion payload' using errcode = '22023';
  end if;
  if p_provider_session_ref is not null
     and (length(p_provider_session_ref) not between 1 and 200
       or p_provider_session_ref ~ '[[:cntrl:]]') then
    raise exception 'Invalid provider session reference' using errcode = '22023';
  end if;
  if p_provider_name is not null
     and length(trim(p_provider_name)) not between 2 and 60 then
    raise exception 'Invalid provider name' using errcode = '22023';
  end if;

  -- Lock order is session -> job everywhere in the control plane.
  select * into v_job
  from public.rangeforge_jobs
  where id = p_job_id;

  if not found then
    raise exception 'Worker job not found' using errcode = 'P0002';
  end if;

  select * into v_session
  from public.rangeforge_sessions
  where id = v_job.session_id
  for update;

  if not found then
    raise exception 'Worker session not found' using errcode = 'P0002';
  end if;

  select * into v_job
  from public.rangeforge_jobs
  where id = p_job_id
  for update;

  if not found
     or v_job.session_id <> v_session.id
     or v_job.state <> 'leased'
     or v_job.lease_expires_at <= now()
     or v_job.lease_token_digest <> extensions.digest(p_lease_token, 'sha256') then
    raise exception 'Worker lease is invalid or expired' using errcode = '42501';
  end if;

  select * into v_settings from public.rangeforge_settings where singleton = true;
  if not found then
    raise exception 'RangeForge policy is unavailable' using errcode = '55000';
  end if;

  v_error_code := case
    when p_error_code in ('provisioning_failed','cleanup_failed','worker_unavailable','resource_limit','lease_expired')
      then p_error_code
    when v_job.job_type = 'terminate' then 'cleanup_failed'
    else 'worker_unavailable'
  end;

  if v_job.job_type = 'provision' and p_succeeded then
    if p_provider_name is null or p_provider_session_ref is null then
      raise exception 'Successful provisioning requires an opaque provider reference' using errcode = '22023';
    end if;

    insert into public.rangeforge_worker_bindings (
      session_id, provider_name, provider_session_ref, assigned_at, cleanup_verified_at
    ) values (
      v_session.id, p_provider_name, p_provider_session_ref, now(), null
    )
    on conflict (session_id) do update
      set provider_name = excluded.provider_name,
          provider_session_ref = excluded.provider_session_ref,
          assigned_at = now(),
          cleanup_verified_at = null;

    update public.rangeforge_jobs
    set state = 'completed',
        lease_token_digest = null,
        lease_expires_at = null,
        completed_at = now(),
        updated_at = now()
    where id = v_job.id;

    if v_session.state in ('terminating','failed') then
      update public.rangeforge_sessions
      set state = 'terminating',
          failure_code = coalesce(failure_code, 'lease_expired'),
          updated_at = now()
      where id = v_session.id;

      insert into public.rangeforge_jobs (session_id, job_type)
      values (v_session.id, 'terminate')
      on conflict (session_id, job_type) do update
        set state = 'pending',
            attempt_count = 0,
            available_at = now(),
            lease_token_digest = null,
            lease_expires_at = null,
            last_error_code = null,
            completed_at = null,
            updated_at = now()
        where public.rangeforge_jobs.state in ('dead','cancelled');
    else
      update public.rangeforge_sessions
      set state = 'ready',
          expires_at = now() + make_interval(mins => requested_minutes),
          failure_code = null,
          updated_at = now()
      where id = v_session.id;
    end if;

    insert into public.rangeforge_session_events (
      session_id, owner_id, actor_type, event_type, metadata
    ) values (
      v_session.id, v_session.owner_id, 'worker', 'provision_completed',
      jsonb_build_object('termination_pending', v_session.state in ('terminating','failed'))
    );

  elsif v_job.job_type = 'terminate' and p_cleanup_verified then
    -- A provider must verify absence by the stable session ID, even when the
    -- original create call crashed before a provider reference was recorded.
    update public.rangeforge_worker_bindings
    set cleanup_verified_at = now()
    where session_id = v_session.id;

    update public.rangeforge_sessions
    set state = 'terminated',
        terminated_at = now(),
        failure_code = case
          when failure_code = 'provisioning_failed' then 'provisioning_failed'
          else null
        end,
        updated_at = now()
    where id = v_session.id;

    update public.rangeforge_jobs
    set state = 'completed',
        lease_token_digest = null,
        lease_expires_at = null,
        completed_at = now(),
        updated_at = now()
    where id = v_job.id;

    insert into public.rangeforge_session_events (
      session_id, owner_id, actor_type, event_type, metadata
    ) values (
      v_session.id, v_session.owner_id, 'worker', 'cleanup_verified',
      jsonb_build_object('job_type', 'terminate')
    );
    insert into public.rangeforge_session_events (
      session_id, owner_id, actor_type, event_type, metadata
    ) values (
      v_session.id, v_session.owner_id, 'worker', 'session_terminated', '{}'::jsonb
    );

  elsif v_job.job_type = 'provision' and not p_succeeded and not p_cleanup_verified then
    -- Never retry provisioning while a prior attempt may have left a resource.
    -- Reconcile/clean by stable session ID before any future launch is allowed.
    if p_provider_session_ref is not null then
      insert into public.rangeforge_worker_bindings (
        session_id, provider_name, provider_session_ref, assigned_at
      ) values (
        v_session.id, coalesce(p_provider_name, 'unclassified-provider'),
        p_provider_session_ref, now()
      )
      on conflict (session_id) do update
        set provider_name = excluded.provider_name,
            provider_session_ref = excluded.provider_session_ref,
            assigned_at = now(),
            cleanup_verified_at = null;
    end if;

    update public.rangeforge_jobs
    set state = 'completed',
        lease_token_digest = null,
        lease_expires_at = null,
        completed_at = now(),
        last_error_code = v_error_code,
        updated_at = now()
    where id = v_job.id;

    update public.rangeforge_sessions
    set state = 'terminating',
        failure_code = 'provisioning_failed',
        updated_at = now()
    where id = v_session.id;

    insert into public.rangeforge_jobs (session_id, job_type)
    values (v_session.id, 'terminate')
    on conflict (session_id, job_type) do update
      set state = 'pending',
          attempt_count = 0,
          available_at = now(),
          lease_token_digest = null,
          lease_expires_at = null,
          last_error_code = null,
          completed_at = null,
          updated_at = now()
      where public.rangeforge_jobs.state in ('dead','cancelled');

    insert into public.rangeforge_session_events (
      session_id, owner_id, actor_type, event_type, metadata
    ) values (
      v_session.id, v_session.owner_id, 'worker', 'worker_job_retried',
      jsonb_build_object(
        'job_type', 'provision',
        'reason', 'cleanup_reconciliation_enqueued',
        'provider_reference_recorded', p_provider_session_ref is not null
      )
    );

  elsif v_job.job_type = 'provision' and not p_succeeded and p_cleanup_verified then
    -- Retrying is safe only after the provider confirms that no resource remains.
    if v_session.state in ('terminating','failed')
       or v_job.attempt_count >= v_settings.max_job_attempts then
      update public.rangeforge_sessions
      set state = 'terminated',
          terminated_at = now(),
          failure_code = 'provisioning_failed',
          updated_at = now()
      where id = v_session.id;

      update public.rangeforge_jobs
      set state = 'completed',
          lease_token_digest = null,
          lease_expires_at = null,
          completed_at = now(),
          last_error_code = v_error_code,
          updated_at = now()
      where id = v_job.id;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'worker', 'session_terminated',
        jsonb_build_object('reason', 'provision_failed_and_cleanup_verified')
      );
    else
      update public.rangeforge_sessions
      set state = 'queued',
          updated_at = now()
      where id = v_session.id;

      update public.rangeforge_jobs
      set state = 'pending',
          available_at = now() + make_interval(
            secs => least(900, 15 * power(2, greatest(v_job.attempt_count - 1, 0))::integer)
          ),
          lease_token_digest = null,
          lease_expires_at = null,
          last_error_code = v_error_code,
          updated_at = now()
      where id = v_job.id;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'worker', 'worker_job_retried',
        jsonb_build_object('job_type', 'provision', 'attempt', v_job.attempt_count)
      );
    end if;

  else
    -- A failed termination or unverified cleanup never releases session capacity.
    v_retry := v_job.attempt_count < v_settings.max_job_attempts;

    if v_retry then
      update public.rangeforge_jobs
      set state = 'pending',
          available_at = now() + make_interval(
            secs => least(900, 15 * power(2, greatest(v_job.attempt_count - 1, 0))::integer)
          ),
          lease_token_digest = null,
          lease_expires_at = null,
          last_error_code = v_error_code,
          updated_at = now()
      where id = v_job.id;

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'worker', 'worker_job_retried',
        jsonb_build_object('job_type', v_job.job_type, 'attempt', v_job.attempt_count)
      );

    else
      update public.rangeforge_jobs
      set state = 'dead',
          lease_token_digest = null,
          lease_expires_at = null,
          last_error_code = v_error_code,
          updated_at = now()
      where id = v_job.id;

      update public.rangeforge_sessions
      set state = 'failed',
          failure_code = case when v_job.job_type = 'terminate'
            then 'cleanup_failed' else 'worker_unavailable' end,
          updated_at = now()
      where id = v_session.id and state <> 'terminated';

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'worker', 'session_failed',
        jsonb_build_object('job_type', v_job.job_type, 'reason', 'retry_limit_reached')
      );
    end if;
  end if;

  return public.rangeforge_session_payload(v_session.id, v_session.owner_id, false);
end;
$$;

create or replace function public.rangeforge_expire_sessions(p_limit integer default 100)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, pg_temp
as $$
declare
  v_session public.rangeforge_sessions%rowtype;
  v_provision_job public.rangeforge_jobs%rowtype;
  v_processed integer := 0;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Worker service role required' using errcode = '42501';
  end if;
  if p_limit is null or p_limit not between 1 and 500 then
    raise exception 'Invalid expiry batch size' using errcode = '22023';
  end if;

  for v_session in
    select * from public.rangeforge_sessions
    where state in ('queued','provisioning','ready')
      and expires_at <= now()
    order by expires_at
    for update skip locked
    limit p_limit
  loop
    if v_session.state = 'queued' then
      select * into v_provision_job
      from public.rangeforge_jobs
      where session_id = v_session.id and job_type = 'provision'
      for update;

      if not found or v_provision_job.state in ('pending','cancelled') then
        update public.rangeforge_jobs
        set state = 'cancelled', lease_token_digest = null,
            lease_expires_at = null, updated_at = now()
        where session_id = v_session.id and job_type = 'provision'
          and state = 'pending';

        update public.rangeforge_sessions
        set state = 'terminated', terminated_at = now(),
            failure_code = 'lease_expired', updated_at = now()
        where id = v_session.id;

        insert into public.rangeforge_session_events (
          session_id, owner_id, actor_type, event_type, metadata
        ) values (
          v_session.id, v_session.owner_id, 'system', 'session_terminated',
          jsonb_build_object('reason', 'provision_timeout_before_worker_claim')
        );
      else
        update public.rangeforge_sessions
        set state = 'terminating', failure_code = 'lease_expired', updated_at = now()
        where id = v_session.id;

        insert into public.rangeforge_jobs (session_id, job_type)
        values (v_session.id, 'terminate')
        on conflict (session_id, job_type) do update
          set state = 'pending', attempt_count = 0, available_at = now(),
              lease_token_digest = null, lease_expires_at = null,
              last_error_code = null, completed_at = null, updated_at = now()
          where public.rangeforge_jobs.state in ('dead','cancelled');

        insert into public.rangeforge_session_events (
          session_id, owner_id, actor_type, event_type, metadata
        ) values (
          v_session.id, v_session.owner_id, 'system', 'lease_expired',
          jsonb_build_object('state', 'queued_worker_already_claimed')
        );
      end if;
    else
      update public.rangeforge_sessions
      set state = 'terminating', failure_code = 'lease_expired', updated_at = now()
      where id = v_session.id;

      insert into public.rangeforge_jobs (session_id, job_type)
      values (v_session.id, 'terminate')
      on conflict (session_id, job_type) do update
        set state = 'pending', attempt_count = 0, available_at = now(),
            lease_token_digest = null, lease_expires_at = null,
            last_error_code = null, completed_at = null, updated_at = now()
        where public.rangeforge_jobs.state in ('dead','cancelled');

      insert into public.rangeforge_session_events (
        session_id, owner_id, actor_type, event_type, metadata
      ) values (
        v_session.id, v_session.owner_id, 'system', 'lease_expired',
        jsonb_build_object('state', v_session.state)
      );
    end if;

    v_processed := v_processed + 1;
  end loop;

  return v_processed;
end;
$$;

revoke all on function public.rangeforge_worker_heartbeat(uuid, text, text, boolean) from public, anon, authenticated;
revoke all on function public.rangeforge_get_status() from public, anon;
revoke all on function public.rangeforge_create_session(text, integer, text) from public, anon;
revoke all on function public.rangeforge_list_sessions(integer) from public, anon;
revoke all on function public.rangeforge_get_session(uuid) from public, anon;
revoke all on function public.rangeforge_terminate_session(uuid) from public, anon;
revoke all on function public.rangeforge_claim_jobs(integer, integer) from public, anon, authenticated;
revoke all on function public.rangeforge_complete_job(uuid, text, boolean, text, text, boolean, text)
  from public, anon, authenticated;
revoke all on function public.rangeforge_expire_sessions(integer) from public, anon, authenticated;
revoke all on function public.rangeforge_renew_job_lease(uuid, text, integer) from public, anon, authenticated;

grant execute on function public.rangeforge_worker_heartbeat(uuid, text, text, boolean) to service_role;
grant execute on function public.rangeforge_get_status() to authenticated;
grant execute on function public.rangeforge_create_session(text, integer, text) to authenticated;
grant execute on function public.rangeforge_list_sessions(integer) to authenticated;
grant execute on function public.rangeforge_get_session(uuid) to authenticated;
grant execute on function public.rangeforge_terminate_session(uuid) to authenticated;
grant execute on function public.rangeforge_claim_jobs(integer, integer) to service_role;
grant execute on function public.rangeforge_complete_job(uuid, text, boolean, text, text, boolean, text)
  to service_role;
grant execute on function public.rangeforge_expire_sessions(integer) to service_role;
grant execute on function public.rangeforge_renew_job_lease(uuid, text, integer) to service_role;

comment on table public.rangeforge_sessions is
  'Account-owned RangeForge session metadata. No VM, container, shell or process is provisioned by this table.';
comment on table public.rangeforge_jobs is
  'Server-only outbox for provisioning and termination jobs; workers claim jobs with short-lived hashed leases.';
comment on table public.rangeforge_worker_bindings is
  'Private opaque provider references. Never return this table or its values to learner clients.';
comment on table public.rangeforge_settings is
  'Operator-controlled limits. RangeForge is disabled with zero capacity by default.';
comment on function public.rangeforge_renew_job_lease(uuid, text, integer) is
  'Server-only worker heartbeat. Extends only the current unexpired lease token.';
comment on function public.rangeforge_complete_job(uuid, text, boolean, text, text, boolean, text) is
  'Server-only job completion. A session is terminated only after explicit worker cleanup verification.';
