-- Run as the Supabase database owner after migration 202612130001_rangeforge_control_plane.sql.
-- Structural checks only; pair with rangeforge_control_plane_runtime.sql and a real staging review.

do $$
declare
  v_table text;
  v_function text;
  v_oid regprocedure;
  v_config text[];
  v_definition text;
  v_session_lock integer;
  v_job_lock integer;
  v_enabled boolean;
  v_capacity integer;
begin
  if to_regprocedure('extensions.gen_random_bytes(integer)') is null
     or to_regprocedure('extensions.digest(bytea,text)') is null then
    raise exception 'RangeForge requires pgcrypto in the extensions schema';
  end if;

  foreach v_table in array array[
    'rangeforge_settings',
    'rangeforge_templates',
    'rangeforge_sessions',
    'rangeforge_worker_bindings',
    'rangeforge_workers',
    'rangeforge_jobs',
    'rangeforge_session_events'
  ] loop
    if not exists (
      select 1
      from pg_class
      where oid = to_regclass('public.' || v_table)
        and relkind = 'r'
        and relrowsecurity
    ) then
      raise exception 'RangeForge table public.% must exist with RLS enabled', v_table;
    end if;

    if has_table_privilege('anon', 'public.' || v_table, 'SELECT')
       or has_table_privilege('anon', 'public.' || v_table, 'INSERT')
       or has_table_privilege('anon', 'public.' || v_table, 'UPDATE')
       or has_table_privilege('anon', 'public.' || v_table, 'DELETE')
       or has_table_privilege('authenticated', 'public.' || v_table, 'SELECT')
       or has_table_privilege('authenticated', 'public.' || v_table, 'INSERT')
       or has_table_privilege('authenticated', 'public.' || v_table, 'UPDATE')
       or has_table_privilege('authenticated', 'public.' || v_table, 'DELETE')
       or has_table_privilege('service_role', 'public.' || v_table, 'SELECT')
       or has_table_privilege('service_role', 'public.' || v_table, 'INSERT')
       or has_table_privilege('service_role', 'public.' || v_table, 'UPDATE')
       or has_table_privilege('service_role', 'public.' || v_table, 'DELETE') then
      raise exception 'Browser/service roles must not access RangeForge table public.% directly', v_table;
    end if;
  end loop;

  select enabled, max_global_sessions
  into v_enabled, v_capacity
  from public.rangeforge_settings
  where singleton = true;

  if not found or v_enabled or v_capacity <> 0 then
    raise exception 'RangeForge must remain disabled with zero capacity by default';
  end if;

  if exists (select 1 from public.rangeforge_templates where enabled) then
    raise exception 'No RangeForge template may be enabled by default';
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
      and tablename = 'rangeforge_sessions'
      and indexdef ilike '%unique%owner_id, request_key%'
  ) then
    raise exception 'Session idempotency uniqueness is missing';
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
      and tablename = 'rangeforge_jobs'
      and indexdef ilike '%unique%session_id, job_type%'
  ) then
    raise exception 'One-job-per-type uniqueness is missing';
  end if;

  foreach v_function in array array[
    'public.rangeforge_session_payload(uuid,uuid,boolean)',
    'public.rangeforge_worker_heartbeat(uuid,text,text,boolean)',
    'public.rangeforge_get_status()',
    'public.rangeforge_create_session(text,integer,text)',
    'public.rangeforge_list_sessions(integer)',
    'public.rangeforge_get_session(uuid)',
    'public.rangeforge_terminate_session(uuid)',
    'public.rangeforge_claim_jobs(integer,integer)',
    'public.rangeforge_renew_job_lease(uuid,text,integer)',
    'public.rangeforge_complete_job(uuid,text,boolean,text,text,boolean,text)',
    'public.rangeforge_expire_sessions(integer)'
  ] loop
    v_oid := to_regprocedure(v_function);
    if v_oid is null then
      raise exception 'Required RangeForge RPC is missing: %', v_function;
    end if;

    select prosecdef, proconfig
    into strict v_enabled, v_config
    from pg_proc
    where oid = v_oid;

    if not v_enabled then
      raise exception 'RangeForge function must be SECURITY DEFINER: %', v_function;
    end if;

    if v_config is null
       or position(
         'search_path=pg_catalog, public, extensions, pg_temp'
         in array_to_string(v_config, ';')
       ) = 0 then
      raise exception 'RangeForge function has an unsafe or missing search_path: %', v_function;
    end if;
  end loop;

  -- Worker heartbeat is service-role-only.
  if has_function_privilege('anon', 'public.rangeforge_worker_heartbeat(uuid,text,text,boolean)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_worker_heartbeat(uuid,text,text,boolean)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.rangeforge_worker_heartbeat(uuid,text,text,boolean)', 'EXECUTE') then
    raise exception 'Worker heartbeat RPC must be service-role-only';
  end if;

  -- Learner-facing RPCs are authenticated-only.
  if has_function_privilege('anon', 'public.rangeforge_get_status()', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.rangeforge_get_status()', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_create_session(text,integer,text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.rangeforge_create_session(text,integer,text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_list_sessions(integer)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.rangeforge_list_sessions(integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_get_session(uuid)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.rangeforge_get_session(uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_terminate_session(uuid)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.rangeforge_terminate_session(uuid)', 'EXECUTE') then
    raise exception 'Learner RPC grants are not authenticated-only';
  end if;

  -- Worker operations are service-role-only; no browser role can claim or complete jobs.
  if has_function_privilege('anon', 'public.rangeforge_claim_jobs(integer,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_claim_jobs(integer,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.rangeforge_claim_jobs(integer,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_renew_job_lease(uuid,text,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_renew_job_lease(uuid,text,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.rangeforge_renew_job_lease(uuid,text,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_complete_job(uuid,text,boolean,text,text,boolean,text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_complete_job(uuid,text,boolean,text,text,boolean,text)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.rangeforge_complete_job(uuid,text,boolean,text,text,boolean,text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.rangeforge_expire_sessions(integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_expire_sessions(integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.rangeforge_expire_sessions(integer)', 'EXECUTE') then
    raise exception 'Worker RPC grants are not service-role-only';
  end if;

  if has_function_privilege('anon', 'public.rangeforge_session_payload(uuid,uuid,boolean)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rangeforge_session_payload(uuid,uuid,boolean)', 'EXECUTE')
     or has_function_privilege('service_role', 'public.rangeforge_session_payload(uuid,uuid,boolean)', 'EXECUTE') then
    raise exception 'Internal session payload helper must not be executable by API roles';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_worker_heartbeat(uuid,text,text,boolean)'::regprocedure));
  if position('auth.role()' in v_definition) = 0
     or position('service_role' in v_definition) = 0
     or position('last_heartbeat_at' in v_definition) = 0 then
    raise exception 'Worker heartbeat must be authenticated and timestamped';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_get_status()'::regprocedure));
  if position('worker_ready' in v_definition) = 0
     or position('last_heartbeat_at' in v_definition) = 0 then
    raise exception 'Learner status must expose only fresh worker readiness';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_create_session(text,integer,text)'::regprocedure));
  if position('rangeforge_workers' in v_definition) = 0
     or position('interval ''90 seconds''' in v_definition) = 0 then
    raise exception 'Learner session creation must require a fresh trusted worker heartbeat';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_claim_jobs(integer,integer)'::regprocedure));
  if position('rangeforge_workers' in v_definition) = 0
     or position('interval ''90 seconds''' in v_definition) = 0
     or position('auth.role()' in v_definition) = 0
     or position('service_role' in v_definition) = 0
     or position('v_settings.enabled' in v_definition) = 0
     or position('provider idempotency' in v_definition) = 0 then
    raise exception 'Worker claim must enforce service identity, disabled-state gate and stable provider key';
  end if;

  v_session_lock := position('for update of s skip locked' in v_definition);
  v_job_lock := position('for update of j skip locked' in v_definition);
  if v_session_lock = 0 or v_job_lock = 0 or v_session_lock >= v_job_lock then
    raise exception 'Worker claim must lock session rows before job rows';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_renew_job_lease(uuid,text,integer)'::regprocedure));
  if position('lease_token_digest' in v_definition) = 0
     or position('extensions.digest(p_lease_token' in v_definition) = 0
     or position('lease_expires_at <= now()' in v_definition) = 0 then
    raise exception 'Worker heartbeat must validate the current, unexpired hashed lease';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_complete_job(uuid,text,boolean,text,text,boolean,text)'::regprocedure));
  if position('cleanup_verified_at = now()' in v_definition) = 0
     or position('elsif v_job.job_type = ''terminate'' and p_cleanup_verified' in v_definition) = 0
     or position('cleanup_reconciliation_enqueued' in v_definition) = 0
     or position('lease_token_digest <> extensions.digest(p_lease_token' in v_definition) = 0 then
    raise exception 'Worker completion must verify cleanup, reconcile partial provisioning and validate lease tokens';
  end if;

  -- The first lock is the session row; the next lock is the associated job row.
  v_session_lock := position('for update' in v_definition);
  v_job_lock := v_session_lock
    + position('for update' in substring(v_definition from v_session_lock + 1));
  if v_session_lock = 0 or v_job_lock <= v_session_lock then
    raise exception 'Worker completion must lock session rows before job rows';
  end if;

  v_definition := lower(pg_get_functiondef('public.rangeforge_expire_sessions(integer)'::regprocedure));
  if position('for update skip locked' in v_definition) = 0
     or position('lease_expired' in v_definition) = 0
     or position('insert into public.rangeforge_jobs' in v_definition) = 0
     or position('terminate' in v_definition) = 0 then
    raise exception 'Expiry processing must use skip-locked batches and enqueue termination';
  end if;
end;
$$;

select 'RangeForge structural security checks passed. Runtime and provider tests are still required.' as result;
