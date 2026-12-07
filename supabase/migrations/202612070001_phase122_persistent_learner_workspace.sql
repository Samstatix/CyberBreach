-- Phase 122 — Persistent, account-owned learner workspace.
-- Personal learning journals are stored separately from CTF scoring and XP.
-- Browser clients can access records only through authenticated, user-scoped RPCs.

create table if not exists public.learner_workspace_records (
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_key text not null check (workspace_key in (
    'story_decisions',
    'investigation_reviews',
    'team_operations',
    'final_campaign'
  )),
  payload jsonb not null default '[]'::jsonb
    check (jsonb_typeof(payload) = 'array')
    check (octet_length(payload::text) <= 32768),
  revision bigint not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, workspace_key)
);

create index if not exists learner_workspace_records_updated_idx
  on public.learner_workspace_records (user_id, updated_at desc);

alter table public.learner_workspace_records enable row level security;

drop policy if exists "learner_workspace_records_read_own"
  on public.learner_workspace_records;
create policy "learner_workspace_records_read_own"
  on public.learner_workspace_records
  for select to authenticated
  using (user_id = auth.uid());

-- No direct table access: all reads and writes use the narrow, validated RPCs.
revoke all on public.learner_workspace_records from public, anon, authenticated;

create or replace function public.validate_learner_workspace_payload(
  p_workspace_key text,
  p_payload jsonb
)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  v_item jsonb;
  v_result jsonb := '[]'::jsonb;
  v_seen text[] := array[]::text[];
  v_id text;
  v_option text;
  v_updated_at timestamptz;
  v_correct boolean;
  v_stage_index integer;
  v_last_stage_index integer := 0;
  v_previous_correct boolean := true;
  v_reviewed boolean;
begin
  if p_workspace_key is null or p_workspace_key not in (
    'story_decisions', 'investigation_reviews', 'team_operations', 'final_campaign'
  ) then
    raise exception 'Unsupported learner workspace' using errcode = '22023';
  end if;

  if p_payload is null or jsonb_typeof(p_payload) <> 'array' then
    raise exception 'Learner workspace payload must be a JSON array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_payload) > 10 then
    raise exception 'Learner workspace payload contains too many records' using errcode = '22023';
  end if;

  if octet_length(p_payload::text) > 32768 then
    raise exception 'Learner workspace payload is too large' using errcode = '22023';
  end if;

  for v_item in
    select value from jsonb_array_elements(p_payload) as item(value)
  loop
    if p_workspace_key = 'story_decisions' then
      if jsonb_typeof(v_item) <> 'object' then
        raise exception 'Story decision record must be an object' using errcode = '22023';
      end if;
      v_id := v_item ->> 'decisionId';
      v_option := v_item ->> 'choiceId';
      if v_id is null or v_option is null or not (
        (v_id = 'signal-response' and v_option in ('protect', 'question', 'explore')) or
        (v_id = 'evidence-priority' and v_option in ('preserve', 'verify', 'connect')) or
        (v_id = 'cloudfall-approach' and v_option in ('cautious', 'open', 'collaborative'))
      ) then
        raise exception 'Unknown story decision or choice' using errcode = '22023';
      end if;
      if v_id = any(v_seen) then
        raise exception 'Duplicate story decision record' using errcode = '22023';
      end if;
      v_seen := array_append(v_seen, v_id);
      begin
        v_updated_at := (v_item ->> 'decidedAt')::timestamptz;
      exception when others then
        raise exception 'Story decision timestamp is invalid' using errcode = '22023';
      end;
      if v_updated_at is null then
        raise exception 'Story decision timestamp is required' using errcode = '22023';
      end if;
      v_result := v_result || jsonb_build_array(jsonb_build_object(
        'decisionId', v_id,
        'choiceId', v_option,
        'decidedAt', v_updated_at
      ));

    elsif p_workspace_key = 'investigation_reviews' then
      if jsonb_typeof(v_item) = 'string' then
        -- Accept the Phase 120–121 local format during first-device migration.
        v_id := v_item #>> '{}';
        v_reviewed := true;
        v_updated_at := now();
      elsif jsonb_typeof(v_item) = 'object' then
        v_id := v_item ->> 'evidenceId';
        v_reviewed := coalesce((v_item ->> 'reviewed')::boolean, false);
        begin
          v_updated_at := coalesce((v_item ->> 'updatedAt')::timestamptz, now());
        exception when others then
          raise exception 'Evidence review timestamp is invalid' using errcode = '22023';
        end;
      else
        raise exception 'Evidence review record is invalid' using errcode = '22023';
      end if;
      if v_id is null or v_id not in ('ev-auth-01', 'ev-net-02', 'ev-endpoint-03', 'ev-change-04', 'ev-witness-05', 'ev-config-06') then
        raise exception 'Unknown evidence identifier' using errcode = '22023';
      end if;
      if v_id = any(v_seen) then
        raise exception 'Duplicate evidence review record' using errcode = '22023';
      end if;
      v_seen := array_append(v_seen, v_id);
      v_result := v_result || jsonb_build_array(jsonb_build_object(
        'evidenceId', v_id,
        'reviewed', v_reviewed,
        'updatedAt', v_updated_at
      ));

    elsif p_workspace_key = 'team_operations' then
      if jsonb_typeof(v_item) <> 'object' then
        raise exception 'Team operation record must be an object' using errcode = '22023';
      end if;
      v_id := v_item ->> 'taskId';
      v_option := v_item ->> 'selectedOption';
      v_correct := case
        when v_id = 'set-response-priority' and v_option = 'scope-first' then true
        when v_id = 'set-response-priority' and v_option in ('shut-everything', 'ignore-alerts') then false
        when v_id = 'correlate-signals' and v_option = 'correlate' then true
        when v_id = 'correlate-signals' and v_option in ('declare-compromise', 'delete-noise') then false
        when v_id = 'preserve-records' and v_option = 'preserve-provenance' then true
        when v_id = 'preserve-records' and v_option in ('edit-originals', 'share-everywhere') then false
        else null
      end;
      if v_correct is null then
        raise exception 'Unknown team task or option' using errcode = '22023';
      end if;
      if v_id = any(v_seen) then
        raise exception 'Duplicate team task record' using errcode = '22023';
      end if;
      v_seen := array_append(v_seen, v_id);
      begin
        v_updated_at := coalesce((v_item ->> 'updatedAt')::timestamptz, now());
      exception when others then
        raise exception 'Team task timestamp is invalid' using errcode = '22023';
      end;
      v_result := v_result || jsonb_build_array(jsonb_build_object(
        'taskId', v_id,
        'selectedOption', v_option,
        'correct', v_correct,
        'updatedAt', v_updated_at
      ));

    elsif p_workspace_key = 'final_campaign' then
      if jsonb_typeof(v_item) <> 'object' then
        raise exception 'Capstone record must be an object' using errcode = '22023';
      end if;
      v_id := v_item ->> 'stageId';
      v_option := v_item ->> 'selectedOption';
      v_stage_index := case
        when v_id = 'scope-and-triage' and v_option in ('confirmed-breach', 'scoped-investigation', 'close-alert') then 1
        when v_id = 'preserve-and-correlate' and v_option in ('preserve-correlate', 'edit-records', 'single-source') then 2
        when v_id = 'contain-and-recover' and v_option in ('scope-containment', 'disable-everything', 'no-action') then 3
        when v_id = 'report-and-lessons' and v_option in ('balanced-report', 'claim-certainty', 'omit-gaps') then 4
        else null
      end;
      if v_stage_index is null then
        raise exception 'Unknown capstone stage or option' using errcode = '22023';
      end if;
      if v_stage_index <> v_last_stage_index + 1 or not v_previous_correct then
        raise exception 'Capstone stages must be saved in order after a verified response' using errcode = '22023';
      end if;
      v_correct := case
        when v_id = 'scope-and-triage' then v_option = 'scoped-investigation'
        when v_id = 'preserve-and-correlate' then v_option = 'preserve-correlate'
        when v_id = 'contain-and-recover' then v_option = 'scope-containment'
        when v_id = 'report-and-lessons' then v_option = 'balanced-report'
      end;
      begin
        v_updated_at := coalesce((v_item ->> 'updatedAt')::timestamptz, now());
      exception when others then
        raise exception 'Capstone timestamp is invalid' using errcode = '22023';
      end;
      v_result := v_result || jsonb_build_array(jsonb_build_object(
        'stageId', v_id,
        'selectedOption', v_option,
        'correct', v_correct,
        'updatedAt', v_updated_at
      ));
      v_last_stage_index := v_stage_index;
      v_previous_correct := v_correct;
    end if;
  end loop;

  return v_result;
end;
$$;

revoke all on function public.validate_learner_workspace_payload(text, jsonb)
  from public, anon, authenticated;

create or replace function public.get_my_learner_workspace(p_workspace_key text default null)
returns table (
  workspace_key text,
  payload jsonb,
  revision bigint,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_workspace_key is not null and p_workspace_key not in (
    'story_decisions', 'investigation_reviews', 'team_operations', 'final_campaign'
  ) then
    raise exception 'Unsupported learner workspace' using errcode = '22023';
  end if;

  return query
  select workspace_row.workspace_key, workspace_row.payload, workspace_row.revision, workspace_row.updated_at
  from public.learner_workspace_records as workspace_row
  where workspace_row.user_id = v_user_id
    and (p_workspace_key is null or workspace_row.workspace_key = p_workspace_key)
  order by workspace_row.workspace_key;
end;
$$;

create or replace function public.save_my_learner_workspace(
  p_workspace_key text,
  p_payload jsonb,
  p_expected_revision bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_payload jsonb;
  v_record public.learner_workspace_records%rowtype;
  v_saved boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'A valid workspace revision is required' using errcode = '22023';
  end if;

  v_payload := public.validate_learner_workspace_payload(p_workspace_key, p_payload);
  if octet_length(v_payload::text) > 32768 then
    raise exception 'Learner workspace payload is too large' using errcode = '22023';
  end if;

  if p_expected_revision = 0 then
    insert into public.learner_workspace_records (
      user_id, workspace_key, payload, revision
    ) values (
      v_user_id, p_workspace_key, v_payload, 1
    )
    on conflict (user_id, workspace_key) do nothing
    returning * into v_record;
    v_saved := found;
  else
    update public.learner_workspace_records as workspace_row
    set payload = v_payload,
        revision = workspace_row.revision + 1,
        updated_at = now()
    where workspace_row.user_id = v_user_id
      and workspace_row.workspace_key = p_workspace_key
      and workspace_row.revision = p_expected_revision
    returning * into v_record;
    v_saved := found;
  end if;

  if v_saved then
    return jsonb_build_object(
      'saved', true,
      'workspace_key', v_record.workspace_key,
      'payload', v_record.payload,
      'revision', v_record.revision,
      'updated_at', v_record.updated_at
    );
  end if;

  select * into v_record
  from public.learner_workspace_records as workspace_row
  where workspace_row.user_id = v_user_id
    and workspace_row.workspace_key = p_workspace_key;

  if not found then
    raise exception 'Workspace changed during save; reload and retry' using errcode = '40001';
  end if;

  return jsonb_build_object(
    'saved', false,
    'conflict', true,
    'record', jsonb_build_object(
      'workspace_key', v_record.workspace_key,
      'payload', v_record.payload,
      'revision', v_record.revision,
      'updated_at', v_record.updated_at
    )
  );
end;
$$;

revoke all on function public.get_my_learner_workspace(text) from public, anon;
revoke all on function public.save_my_learner_workspace(text, jsonb, bigint) from public, anon;
grant execute on function public.get_my_learner_workspace(text) to authenticated;
grant execute on function public.save_my_learner_workspace(text, jsonb, bigint) to authenticated;

comment on table public.learner_workspace_records is
  'Private, account-owned narrative and practice journals. Not a source of XP or competitive CTF scoring.';
comment on function public.get_my_learner_workspace(text) is
  'Returns only the authenticated learner workspace records for the requested allow-listed workspace.';
comment on function public.save_my_learner_workspace(text, jsonb, bigint) is
  'Validates and revision-checks an authenticated learner workspace save; clients never choose the user ID.';
