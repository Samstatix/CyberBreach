-- PostgreSQL 16 release-contract checks for the content-at-scale migration.
-- Run after 202612150001_phase108_beginner_ctf_batch.sql and
-- 202612160001_content_at_scale_foundation.sql.

do $$
declare
  v_category_id uuid;
  v_lab_id uuid;
  v_user_id uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_result jsonb;
  v_walkthrough text;
  v_count integer;
begin
  select count(*) into v_count from public.challenge_categories;
  if v_count <> 10 then
    raise exception 'Expected ten CTF disciplines, found %', v_count;
  end if;

  insert into public.content_source_catalog (
    source_id, source_name, source_url, ingestion_mode, license_status,
    license_expression, attribution_text, reviewed_at
  ) values (
    'ci-test-source', 'CI test source', 'https://example.test/source',
    'derived_metadata', 'verified', 'MIT',
    'CI-only test attribution', current_date
  );

  select id into v_category_id
  from public.challenge_categories
  where slug = 'network-protocol-analysis';

  insert into public.challenges (
    category_id, slug, title, summary, description_md, difficulty, points,
    estimated_minutes, status, content_blueprint_id, content_variant_id,
    canonical_content_hash, source_id, rights_evidence, rights_status, validation_status,
    content_payload
  ) values (
    v_category_id, 'ci-content-gate-challenge', 'CI Content Gate Challenge',
    'Verifies rights and quality gates.', 'CI-only description.',
    'medium', 100, 25, 'draft', 'ci-blueprint', 'variant-001',
    repeat('a', 64), 'ci-test-source', '{}'::jsonb, 'pending', 'pending',
    jsonb_build_object(
      'objective', 'Test a release gate.',
      'scenario', 'Synthetic CI scenario.',
      'artifact', 'Synthetic artifact.',
      'task', 'Identify the expected result.',
      'hints', jsonb_build_array('Hint one', 'Hint two', 'Hint three'),
      'safety', 'Synthetic evidence only.'
    )
  );

  begin
    update public.challenges
    set status = 'published'
    where slug = 'ci-content-gate-challenge';
    raise exception 'Challenge release gate unexpectedly allowed pending rights';
  exception when check_violation then
    null;
  end;

  update public.challenges
  set rights_status = 'cleared', validation_status = 'passed'
  where slug = 'ci-content-gate-challenge';

  begin
    update public.challenges
    set status = 'published'
    where slug = 'ci-content-gate-challenge';
    raise exception 'Challenge release gate unexpectedly allowed missing rights evidence';
  exception when check_violation then
    null;
  end;

  update public.challenges
  set rights_evidence = jsonb_build_object(
    'license_url', 'https://example.test/license',
    'reviewed_at', current_date::text,
    'reviewer', 'ci-reviewer',
    'scope', 'CI synthetic source file'
  )
  where slug = 'ci-content-gate-challenge';

  update public.challenges
  set status = 'published'
  where slug = 'ci-content-gate-challenge';

  if not exists (
    select 1 from public.challenges
    where slug = 'ci-content-gate-challenge' and status = 'published'
  ) then
    raise exception 'Challenge did not publish after rights and validation passed';
  end if;

  insert into public.lab_experience_catalog (
    slug, title, discipline, difficulty, summary, estimated_minutes,
    xp_reward, content_blueprint_id, content_variant_id, canonical_content_hash,
    source_id, rights_evidence, rights_status, validation_status, status, content_payload
  ) values (
    'ci-content-gate-lab', 'CI Content Gate Lab', 'network-protocol-analysis',
    'easy', 'Verifies the standalone lab release contract.', 20, 100,
    'ci-lab-blueprint', 'variant-001', repeat('b', 64),
    'ci-test-source', '{}'::jsonb, 'pending', 'pending', 'candidate',
    jsonb_build_object(
      'objectives', jsonb_build_array('Inspect a synthetic packet record.'),
      'environment', jsonb_build_object('type', 'static-evidence'),
      'steps', jsonb_build_array(jsonb_build_object('id', 'step-1', 'task', 'Inspect the record.')),
      'evidence', jsonb_build_array('synthetic-packet-summary.txt'),
      'rubric', jsonb_build_object('correctFinding', 100),
      'resetPlan', 'Reset by restoring the immutable evidence fixture.',
      'safety', 'Offline synthetic evidence; no network traffic is generated.'
    )
  )
  returning id into v_lab_id;

  begin
    update public.lab_experience_catalog
    set status = 'published'
    where id = v_lab_id;
    raise exception 'Lab release gate unexpectedly allowed pending rights';
  exception when check_violation then
    null;
  end;

  update public.lab_experience_catalog
  set rights_status = 'cleared', validation_status = 'passed'
  where id = v_lab_id;

  begin
    update public.lab_experience_catalog
    set status = 'published'
    where id = v_lab_id;
    raise exception 'Lab release gate unexpectedly allowed missing rights evidence';
  exception when check_violation then
    null;
  end;

  update public.lab_experience_catalog
  set rights_evidence = jsonb_build_object(
    'license_url', 'https://example.test/license',
    'reviewed_at', current_date::text,
    'reviewer', 'ci-reviewer',
    'scope', 'CI synthetic source file'
  )
  where id = v_lab_id;

  update public.lab_experience_catalog
  set status = 'published'
  where id = v_lab_id;

  if not exists (
    select 1 from public.lab_experience_catalog
    where id = v_lab_id and status = 'published'
  ) then
    raise exception 'Lab did not publish after rights and validation passed';
  end if;

  insert into public.lab_experience_secrets (lab_id, answer_hash)
  values (v_lab_id, encode(extensions.digest('CB{lab-proof}', 'sha256'), 'hex'));

  insert into public.lab_experience_solutions (
    lab_id, walkthrough_md, defensive_notes_md, reflection_question
  ) values (
    v_lab_id, 'Verified CI walkthrough.', 'Verified CI defensive notes.',
    'Which evidence item established the conclusion?'
  );

  insert into auth.users (id) values (v_user_id);
  perform set_config('request.jwt.claim.sub', v_user_id::text, true);

  v_result := public.complete_lab_experience(v_lab_id, 'CB{wrong}');
  if v_result ->> 'correct' <> 'false' then
    raise exception 'Incorrect lab answer was accepted';
  end if;

  begin
    select walkthrough_md into v_walkthrough
    from public.get_lab_experience_solution(v_lab_id);
    raise exception 'Lab walkthrough was exposed before completion';
  exception when insufficient_privilege then
    null;
  end;

  v_result := public.complete_lab_experience(v_lab_id, 'CB{lab-proof}');
  if v_result ->> 'correct' <> 'true'
     or v_result ->> 'already_completed' <> 'false'
     or (v_result ->> 'xp_awarded')::integer <> 100 then
    raise exception 'Correct lab completion did not award the expected first-solve XP: %', v_result;
  end if;

  v_result := public.complete_lab_experience(v_lab_id, 'CB{lab-proof}');
  if v_result ->> 'correct' <> 'true'
     or v_result ->> 'already_completed' <> 'true'
     or (v_result ->> 'xp_awarded')::integer <> 0 then
    raise exception 'Lab completion is not idempotent: %', v_result;
  end if;

  select walkthrough_md into v_walkthrough
  from public.get_lab_experience_solution(v_lab_id);
  if v_walkthrough <> 'Verified CI walkthrough.' then
    raise exception 'Verified lab walkthrough was not returned after completion';
  end if;

  select count(*) into v_count
  from public.xp_ledger
  where user_id = v_user_id and event_type = 'lab_experience' and reference_id = v_lab_id;
  if v_count <> 1 then
    raise exception 'Expected exactly one XP ledger row, found %', v_count;
  end if;

  if has_table_privilege('authenticated', 'public.lab_experience_secrets', 'SELECT')
     or has_table_privilege('authenticated', 'public.lab_experience_solutions', 'SELECT') then
    raise exception 'Authenticated browser role can directly read private lab content';
  end if;

  if not has_table_privilege('authenticated', 'public.lab_experience_catalog', 'SELECT')
     or not has_table_privilege('authenticated', 'public.content_source_catalog', 'SELECT') then
    raise exception 'Published lab/source catalogue read grants are missing';
  end if;
end;
$$;
