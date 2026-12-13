-- Runtime smoke tests for the RangeForge database control plane.
-- Run only in a disposable database after the migration and structural verification.

begin;

insert into auth.users (id) values
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222');

do $$
declare
  v_user uuid := '11111111-1111-4111-8111-111111111111';
  v_other_user uuid := '22222222-2222-4222-8222-222222222222';
  v_worker uuid := '33333333-3333-4333-8333-333333333333';
  v_payload jsonb;
  v_session_id uuid;
  v_ready_session_id uuid;
  v_partial_session_id uuid;
  v_stale_session_id uuid;
  v_disabled_session_id uuid;
  v_template_disabled_session_id uuid;
  v_expiring_session_id uuid;
  v_job record;
  v_old_token text;
  v_new_token text;
  v_expiry timestamptz;
  v_state text;
  v_job_state text;
  v_count integer;
begin
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);

  -- Learners can inspect safe availability metadata without receiving provider internals.
  v_payload := public.rangeforge_get_status();
  if coalesce((v_payload->>'enabled')::boolean, true)
     or coalesce((v_payload->>'worker_ready')::boolean, true)
     or jsonb_array_length(v_payload->'templates') <> 1
     or coalesce((v_payload->'templates'->0->>'enabled')::boolean, true) then
    raise exception 'Default RangeForge status unexpectedly exposes an enabled launch target';
  end if;

  -- Default deny: the launch RPC must reject all requests while disabled.
  begin
    perform public.rangeforge_create_session(
      'linux-foundations-microvm', 10, 'runtime-test-request-0001'
    );
    raise exception 'Expected RangeForge to be disabled by default';
  exception when sqlstate '55000' then
    null;
  end;

  if exists (select 1 from public.rangeforge_sessions) then
    raise exception 'Disabled launch unexpectedly created a session';
  end if;

  update public.rangeforge_settings
  set enabled = true,
      max_global_sessions = 10,
      max_sessions_per_user = 2,
      max_session_minutes = 30,
      provision_timeout_minutes = 10,
      create_cooldown_seconds = 0,
      max_job_attempts = 5,
      updated_at = now()
  where singleton = true;

  update public.rangeforge_templates
  set enabled = true
  where template_id = 'linux-foundations-microvm';

  -- Even an enabled policy must fail closed until a trusted worker reports readiness.
  begin
    perform public.rangeforge_create_session(
      'linux-foundations-microvm', 10, 'runtime-test-no-worker-0001'
    );
    raise exception 'Expected launch to be blocked without a healthy worker';
  exception when sqlstate '55000' then
    null;
  end;

  if exists (select 1 from public.rangeforge_sessions) then
    raise exception 'Worker-unavailable launch unexpectedly created a session';
  end if;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  perform public.rangeforge_worker_heartbeat(
    v_worker, 'ci-rangeforge-worker', 'test-provider', true
  );
  perform set_config('request.jwt.claim.role', 'authenticated', true);

  v_payload := public.rangeforge_get_status();
  if coalesce((v_payload->>'worker_ready')::boolean, false) is not true then
    raise exception 'Fresh worker heartbeat was not reflected in learner status';
  end if;

  -- Idempotent learner request: retry returns the same session and one job.
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0001'
  );
  v_session_id := (v_payload->>'id')::uuid;

  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0001'
  );
  if (v_payload->>'id')::uuid <> v_session_id
     or coalesce((v_payload->>'reused')::boolean, false) is not true then
    raise exception 'Idempotent create did not return the original session';
  end if;

  select count(*) into v_count
  from public.rangeforge_sessions
  where owner_id = v_user and request_key = 'runtime-test-request-0001';
  if v_count <> 1 then
    raise exception 'Idempotency key created duplicate sessions';
  end if;

  select count(*) into v_count
  from public.rangeforge_jobs
  where session_id = v_session_id and job_type = 'provision';
  if v_count <> 1 then
    raise exception 'Idempotency key created duplicate provisioning jobs';
  end if;

  begin
    perform public.rangeforge_create_session(
      'linux-foundations-microvm', 11, 'runtime-test-request-0001'
    );
    raise exception 'Expected mismatched idempotency payload to be rejected';
  exception when sqlstate '22023' then
    null;
  end;

  -- A different authenticated identity cannot inspect the owner's session.
  perform set_config('request.jwt.claim.sub', v_other_user::text, true);
  begin
    perform public.rangeforge_get_session(v_session_id);
    raise exception 'Cross-account session lookup unexpectedly succeeded';
  exception when sqlstate 'P0002' then
    null;
  end;
  perform set_config('request.jwt.claim.sub', v_user::text, true);

  -- A queued session can be cancelled without ever creating an infrastructure job.
  v_payload := public.rangeforge_terminate_session(v_session_id);
  select state into v_state from public.rangeforge_sessions where id = v_session_id;
  select state into v_job_state from public.rangeforge_jobs
  where session_id = v_session_id and job_type = 'provision';
  if v_state <> 'terminated' or v_job_state <> 'cancelled' then
    raise exception 'Queued cancellation did not terminate cleanly';
  end if;

  -- Provision, renew the lease, become ready, then terminate and verify cleanup.
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0002'
  );
  v_ready_session_id := (v_payload->>'id')::uuid;

  -- A stale worker heartbeat blocks claims and new launches; recovery restores them.
  perform set_config('request.jwt.claim.role', 'service_role', true);
  update public.rangeforge_workers
  set last_heartbeat_at = now() - interval '2 minutes'
  where worker_id = v_worker;
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if found then
    raise exception 'Stale worker unexpectedly claimed a job';
  end if;

  perform set_config('request.jwt.claim.role', 'authenticated', true);
  v_payload := public.rangeforge_get_status();
  if coalesce((v_payload->>'worker_ready')::boolean, true) then
    raise exception 'Expired worker heartbeat still appeared healthy';
  end if;

  begin
    perform public.rangeforge_create_session(
      'linux-foundations-microvm', 10, 'runtime-test-stale-worker-0001'
    );
    raise exception 'Expected launch to be blocked after worker heartbeat expiry';
  exception when sqlstate '55000' then
    null;
  end;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  perform public.rangeforge_worker_heartbeat(
    v_worker, 'ci-rangeforge-worker', 'test-provider', true
  );
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'provision' or length(v_job.lease_token) <> 64 then
    raise exception 'Worker did not receive a valid provisioning lease';
  end if;

  v_expiry := public.rangeforge_renew_job_lease(v_job.job_id, v_job.lease_token, 120);
  if v_expiry <= now() then
    raise exception 'Worker heartbeat did not extend the lease';
  end if;

  v_payload := public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, true,
    'test-provider', 'provider-session-0002', false, null
  );
  if v_payload->>'state' <> 'ready' then
    raise exception 'Successful provisioning did not produce a ready session';
  end if;

  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_terminate_session(v_ready_session_id);
  if v_payload->>'state' <> 'terminating' then
    raise exception 'Ready session did not enter terminating state';
  end if;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'terminate'
     or v_job.provider_session_ref <> 'provider-session-0002' then
    raise exception 'Termination worker did not receive the provider reference';
  end if;

  v_payload := public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, true,
    null, null, true, null
  );
  if v_payload->>'state' <> 'terminated' then
    raise exception 'Verified cleanup did not terminate the session';
  end if;

  -- A partial provisioning failure must enqueue reconciliation, not another create.
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0003'
  );
  v_partial_session_id := (v_payload->>'id')::uuid;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'provision' then
    raise exception 'Expected a provisioning job for partial-failure test';
  end if;

  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, false,
    'test-provider', 'orphaned-provider-resource', false, 'provisioning_failed'
  );

  select state into v_state from public.rangeforge_sessions where id = v_partial_session_id;
  select state into v_job_state from public.rangeforge_jobs
  where session_id = v_partial_session_id and job_type = 'terminate';
  if v_state <> 'terminating' or v_job_state <> 'pending' then
    raise exception 'Partial provisioning failure did not enqueue cleanup reconciliation';
  end if;

  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'terminate'
     or v_job.provider_session_ref <> 'orphaned-provider-resource' then
    raise exception 'Cleanup reconciliation did not receive the orphan reference';
  end if;

  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, false,
    null, null, false, 'cleanup_failed'
  );

  select state into v_state from public.rangeforge_sessions where id = v_partial_session_id;
  select state into v_job_state from public.rangeforge_jobs
  where session_id = v_partial_session_id and job_type = 'terminate';
  if v_state <> 'terminating' or v_job_state <> 'pending' then
    raise exception 'Unverified cleanup incorrectly released capacity';
  end if;

  update public.rangeforge_jobs
  set available_at = now()
  where session_id = v_partial_session_id and job_type = 'terminate';

  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'terminate' then
    raise exception 'Cleanup retry was not claimable';
  end if;

  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, false,
    null, null, true, 'cleanup_failed'
  );

  select state into v_state from public.rangeforge_sessions where id = v_partial_session_id;
  if v_state <> 'terminated' then
    raise exception 'Provider-confirmed absence did not release the session';
  end if;

  -- An expired worker lease rejects the old token; a new claim receives a new token.
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0004'
  );
  v_stale_session_id := (v_payload->>'id')::uuid;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'provision' then
    raise exception 'Expected provisioning lease for stale-token test';
  end if;
  v_old_token := v_job.lease_token;

  update public.rangeforge_jobs
  set lease_expires_at = now() - interval '1 second'
  where id = v_job.job_id;

  begin
    perform public.rangeforge_complete_job(
      v_job.job_id, v_old_token, true,
      'test-provider', 'stale-worker-resource', false, null
    );
    raise exception 'Expired worker token unexpectedly completed a job';
  exception when sqlstate '42501' then
    null;
  end;

  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'provision' then
    raise exception 'Expired job was not safely reclaimed';
  end if;
  v_new_token := v_job.lease_token;
  if v_new_token = v_old_token then
    raise exception 'Reclaimed job reused its previous lease token';
  end if;

  v_payload := public.rangeforge_complete_job(
    v_job.job_id, v_new_token, true,
    'test-provider', 'provider-session-0004', false, null
  );
  if v_payload->>'state' <> 'ready' then
    raise exception 'Reclaimed worker could not complete provisioning';
  end if;

  -- Disabling the platform cancels unclaimed launches but still permits cleanup.
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0005'
  );
  v_disabled_session_id := (v_payload->>'id')::uuid;

  update public.rangeforge_settings
  set enabled = false, max_global_sessions = 0, updated_at = now()
  where singleton = true;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  perform * from public.rangeforge_claim_jobs(10, 120);

  select state into v_state from public.rangeforge_sessions where id = v_disabled_session_id;
  select state into v_job_state from public.rangeforge_jobs
  where session_id = v_disabled_session_id and job_type = 'provision';
  if v_state <> 'terminated' or v_job_state <> 'cancelled' then
    raise exception 'Disabled platform did not cancel an unclaimed launch';
  end if;

  -- Existing ready sessions remain cleanable even after the global kill switch is off.
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  perform public.rangeforge_terminate_session(v_stale_session_id);

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'terminate' then
    raise exception 'Global disable incorrectly blocked cleanup';
  end if;
  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, true,
    null, null, true, null
  );

  -- Disabling one template cancels only its queued, unclaimed launches.
  update public.rangeforge_settings
  set enabled = true, max_global_sessions = 10, updated_at = now()
  where singleton = true;
  update public.rangeforge_templates set enabled = true
  where template_id = 'linux-foundations-microvm';

  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0006'
  );
  v_template_disabled_session_id := (v_payload->>'id')::uuid;

  update public.rangeforge_templates set enabled = false
  where template_id = 'linux-foundations-microvm';

  perform set_config('request.jwt.claim.role', 'service_role', true);
  perform * from public.rangeforge_claim_jobs(10, 120);

  select state into v_state from public.rangeforge_sessions
  where id = v_template_disabled_session_id;
  if v_state <> 'terminated' then
    raise exception 'Disabled template did not cancel its queued launch';
  end if;

  -- A scheduled expiry moves ready sessions to termination; cleanup remains mandatory.
  update public.rangeforge_templates set enabled = true
  where template_id = 'linux-foundations-microvm';
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_user::text, true);
  v_payload := public.rangeforge_create_session(
    'linux-foundations-microvm', 10, 'runtime-test-request-0007'
  );
  v_expiring_session_id := (v_payload->>'id')::uuid;

  perform set_config('request.jwt.claim.role', 'service_role', true);
  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'provision' then
    raise exception 'Expected provisioning job for expiry test';
  end if;
  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, true,
    'test-provider', 'provider-session-0007', false, null
  );

  update public.rangeforge_sessions
  set expires_at = now() - interval '1 second'
  where id = v_expiring_session_id;

  perform public.rangeforge_expire_sessions(10);
  select state into v_state from public.rangeforge_sessions
  where id = v_expiring_session_id;
  if v_state <> 'terminating' then
    raise exception 'Expired ready session did not enter termination';
  end if;

  select * into v_job from public.rangeforge_claim_jobs(1, 120);
  if not found or v_job.job_type <> 'terminate' then
    raise exception 'Expired session cleanup job was not claimable';
  end if;
  perform public.rangeforge_complete_job(
    v_job.job_id, v_job.lease_token, true,
    null, null, true, null
  );

  select state into v_state from public.rangeforge_sessions
  where id = v_expiring_session_id;
  if v_state <> 'terminated' then
    raise exception 'Expired session was not terminated after verified cleanup';
  end if;
end;
$$;

rollback;

select 'RangeForge runtime control-plane tests passed.' as result;
