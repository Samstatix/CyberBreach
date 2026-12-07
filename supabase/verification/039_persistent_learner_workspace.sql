-- Phase 122 verification — persistent learner workspace security boundary.
do $$
begin
  if not exists (
    select 1 from pg_class
    where oid = 'public.learner_workspace_records'::regclass
      and relrowsecurity
  ) then
    raise exception 'learner_workspace_records must have RLS enabled';
  end if;

  if not exists (
    select 1
    from pg_policy
    where polrelid = 'public.learner_workspace_records'::regclass
      and polcmd = 'r'
      and pg_get_expr(polqual, polrelid) like '%auth.uid()%'
  ) then
    raise exception 'Learner workspace must have an owner-scoped SELECT policy';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.learner_workspace_records'::regclass
      and contype = 'f'
      and confdeltype = 'c'
  ) then
    raise exception 'Learner workspace rows must cascade on account deletion';
  end if;

  if has_table_privilege('anon', 'public.learner_workspace_records', 'select')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'select')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'insert')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'update')
     or has_table_privilege('authenticated', 'public.learner_workspace_records', 'delete') then
    raise exception 'Browser roles must not access learner workspace table directly';
  end if;

  if has_function_privilege('anon', 'public.get_my_learner_workspace(text)', 'execute')
     or has_function_privilege('anon', 'public.save_my_learner_workspace(text,jsonb,bigint)', 'execute') then
    raise exception 'Anonymous role must not execute learner workspace RPCs';
  end if;

  if not has_function_privilege('authenticated', 'public.get_my_learner_workspace(text)', 'execute')
     or not has_function_privilege('authenticated', 'public.save_my_learner_workspace(text,jsonb,bigint)', 'execute') then
    raise exception 'Authenticated role must be able to execute learner workspace RPCs';
  end if;
end;
$$;

do $
declare
  v_payload jsonb;
  v_rejected boolean := false;
begin
  v_payload := public.validate_learner_workspace_payload(
    'team_operations',
    '[{"taskId":"set-response-priority","selectedOption":"scope-first"}]'::jsonb
  );
  if v_payload -> 0 ->> 'correct' <> 'true' then
    raise exception 'Team task correctness must be derived by the database';
  end if;

  v_payload := public.validate_learner_workspace_payload(
    'investigation_reviews',
    '["ev-auth-01"]'::jsonb
  );
  if v_payload -> 0 ->> 'reviewed' <> 'true' then
    raise exception 'Legacy evidence review records must migrate as reviewed';
  end if;

  begin
    perform public.validate_learner_workspace_payload(
      'final_campaign',
      '[{"stageId":"preserve-and-correlate","selectedOption":"preserve-correlate"}]'::jsonb
    );
  exception when sqlstate '22023' then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Capstone must reject a skipped stage';
  end if;

  v_rejected := false;
  begin
    perform public.validate_learner_workspace_payload(
      'story_decisions',
      '[{"decisionId":"signal-response","choiceId":"made-up","decidedAt":"2026-12-07T10:00:00Z"}]'::jsonb
    );
  exception when sqlstate '22023' then
    v_rejected := true;
  end;
  if not v_rejected then
    raise exception 'Story workspace must reject unknown choices';
  end if;
end;
$;

select
  polname,
  polcmd,
  pg_get_expr(polqual, polrelid) as using_expression,
  pg_get_expr(polwithcheck, polrelid) as check_expression
from pg_policy
where polrelid = 'public.learner_workspace_records'::regclass;

select
  proname,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('get_my_learner_workspace', 'save_my_learner_workspace');
