-- CyberBreach content-at-scale foundation.
-- Adds ten-discipline taxonomy, provenance/rights metadata, bulk-friendly indexes,
-- and a separate secure catalogue for standalone practical labs.
-- Candidate records remain unpublished until rights and technical validation pass.

begin;

insert into public.challenge_categories (slug, name, description, sort_order) values
  ('network-protocol-analysis', 'Network & Protocol Analysis', 'Network traffic, protocol behavior and intrusion evidence.', 7),
  ('cloud-container-devsecops', 'Cloud, Containers & DevSecOps', 'Cloud identity, container security and software supply chains.', 8),
  ('ics-iot-security', 'ICS, IoT & Embedded Security', 'Industrial protocols, device security and embedded systems.', 9),
  ('ai-llm-security', 'AI, LLM & Model Security', 'Prompt injection, model boundaries and AI application security.', 10)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

create table if not exists public.content_source_catalog (
  source_id text primary key check (source_id ~ '^[a-z0-9][a-z0-9-]{1,99}$'),
  source_name text not null,
  source_url text not null check (source_url like 'https://%'),
  ingestion_mode text not null,
  license_status text not null,
  license_expression text not null,
  license_url text,
  attribution_text text not null,
  source_metadata jsonb not null default '{}'::jsonb,
  reviewed_at date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.challenges
  add column if not exists content_payload jsonb not null default '{}'::jsonb,
  add column if not exists content_blueprint_id text,
  add column if not exists content_variant_id text,
  add column if not exists canonical_content_hash text,
  add column if not exists source_id text references public.content_source_catalog(source_id),
  add column if not exists source_path text,
  add column if not exists source_revision text,
  add column if not exists source_retrieved_at timestamptz,
  add column if not exists source_license text,
  add column if not exists attribution_text text,
  add column if not exists rights_evidence jsonb not null default '{}'::jsonb,
  add column if not exists rights_status text not null default 'independent',
  add column if not exists validation_status text not null default 'passed';

alter table public.challenges
  drop constraint if exists challenges_rights_status_check,
  add constraint challenges_rights_status_check
    check (rights_status in ('independent', 'cleared', 'pending', 'restricted', 'permission_required', 'noncommercial')),
  drop constraint if exists challenges_validation_status_check,
  add constraint challenges_validation_status_check
    check (validation_status in ('pending', 'passed', 'failed')),
  drop constraint if exists challenges_canonical_content_hash_check,
  add constraint challenges_canonical_content_hash_check
    check (canonical_content_hash is null or canonical_content_hash ~ '^[0-9a-f]{64}$');

create unique index if not exists challenges_canonical_content_hash_uidx
  on public.challenges (canonical_content_hash)
  where canonical_content_hash is not null;

create unique index if not exists challenges_blueprint_variant_uidx
  on public.challenges (content_blueprint_id, content_variant_id)
  where content_blueprint_id is not null and content_variant_id is not null;

create index if not exists challenges_published_catalogue_idx
  on public.challenges (status, category_id, difficulty, created_at desc);

create index if not exists challenges_tags_gin_idx
  on public.challenges using gin (tags);

create index if not exists challenges_search_gin_idx
  on public.challenges using gin (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(description_md, ''))
  );

create or replace function public.enforce_challenge_content_release_gate()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.content_blueprint_id is not null and new.status = 'published' then
    if new.rights_status = 'cleared' then
      if new.source_id is null
         or jsonb_typeof(new.rights_evidence) <> 'object'
         or not (new.rights_evidence ?& array['license_url', 'reviewed_at', 'reviewer', 'scope']) then
        raise exception 'Source-based challenge needs recorded file-level rights evidence before publication'
          using errcode = '23514';
      end if;
    end if;
    if new.rights_status not in ('independent', 'cleared') then
      raise exception 'Challenge cannot be published before source rights are cleared'
        using errcode = '23514';
    end if;
    if new.validation_status <> 'passed' then
      raise exception 'Challenge cannot be published before technical validation passes'
        using errcode = '23514';
    end if;
    if jsonb_typeof(new.content_payload) <> 'object'
       or not (new.content_payload ?& array['objective', 'scenario', 'artifact', 'task', 'hints', 'safety']) then
      raise exception 'Challenge content payload is incomplete'
        using errcode = '23514';
    end if;
    if jsonb_typeof(new.content_payload -> 'hints') <> 'array' then
      raise exception 'Challenge hints must be a JSON array'
        using errcode = '23514';
    end if;
    if jsonb_array_length(new.content_payload -> 'hints') <> 3 then
      raise exception 'Challenge must contain exactly three progressive hints'
        using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists challenges_content_release_gate on public.challenges;
create trigger challenges_content_release_gate
  before insert or update of status, rights_status, validation_status, content_payload
  on public.challenges
  for each row execute function public.enforce_challenge_content_release_gate();

create table if not exists public.lab_experience_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,119}$'),
  title text not null,
  discipline text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  summary text not null,
  estimated_minutes integer not null check (estimated_minutes between 5 and 1440),
  xp_reward integer not null default 100 check (xp_reward between 1 and 500),
  content_payload jsonb not null default '{}'::jsonb,
  content_blueprint_id text,
  content_variant_id text,
  canonical_content_hash text,
  source_id text references public.content_source_catalog(source_id),
  source_path text,
  source_revision text,
  source_retrieved_at timestamptz,
  source_license text,
  attribution_text text,
  rights_evidence jsonb not null default '{}'::jsonb,
  rights_status text not null default 'pending'
    check (rights_status in ('independent', 'cleared', 'pending', 'restricted', 'permission_required', 'noncommercial')),
  validation_status text not null default 'pending'
    check (validation_status in ('pending', 'passed', 'failed')),
  status text not null default 'candidate'
    check (status in ('candidate', 'rights_review', 'content_review', 'technical_validation', 'staging', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (canonical_content_hash is null or canonical_content_hash ~ '^[0-9a-f]{64}$')
);

create unique index if not exists lab_experience_canonical_hash_uidx
  on public.lab_experience_catalog (canonical_content_hash)
  where canonical_content_hash is not null;

create unique index if not exists lab_experience_blueprint_variant_uidx
  on public.lab_experience_catalog (content_blueprint_id, content_variant_id)
  where content_blueprint_id is not null and content_variant_id is not null;

create index if not exists lab_experience_published_catalogue_idx
  on public.lab_experience_catalog (status, discipline, difficulty, created_at desc);

create index if not exists lab_experience_search_gin_idx
  on public.lab_experience_catalog using gin (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(discipline, ''))
  );

create or replace function public.enforce_lab_experience_release_gate()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'published' then
    if new.rights_status = 'cleared' then
      if new.source_id is null
         or jsonb_typeof(new.rights_evidence) <> 'object'
         or not (new.rights_evidence ?& array['license_url', 'reviewed_at', 'reviewer', 'scope']) then
        raise exception 'Source-based lab needs recorded file-level rights evidence before publication'
          using errcode = '23514';
      end if;
    end if;
    if new.rights_status not in ('independent', 'cleared') then
      raise exception 'Lab cannot be published before source rights are cleared'
        using errcode = '23514';
    end if;
    if new.validation_status <> 'passed' then
      raise exception 'Lab cannot be published before technical validation passes'
        using errcode = '23514';
    end if;
    if jsonb_typeof(new.content_payload) <> 'object'
       or not (new.content_payload ?& array['objectives', 'environment', 'steps', 'evidence', 'rubric', 'resetPlan', 'safety']) then
      raise exception 'Lab content payload is missing objectives, environment, steps, evidence, rubric, reset plan or safety scope'
        using errcode = '23514';
    end if;
    if jsonb_typeof(new.content_payload -> 'steps') <> 'array' then
      raise exception 'Lab steps must be a JSON array'
        using errcode = '23514';
    end if;
    if jsonb_array_length(new.content_payload -> 'steps') = 0 then
      raise exception 'Lab must contain at least one structured step'
        using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists lab_experience_release_gate on public.lab_experience_catalog;
create trigger lab_experience_release_gate
  before insert or update of status, rights_status, validation_status, content_payload
  on public.lab_experience_catalog
  for each row execute function public.enforce_lab_experience_release_gate();

create table if not exists public.lab_experience_secrets (
  lab_id uuid primary key references public.lab_experience_catalog(id) on delete cascade,
  answer_hash text not null check (answer_hash ~ '^[0-9a-f]{64}$'),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.lab_experience_solutions (
  lab_id uuid primary key references public.lab_experience_catalog(id) on delete cascade,
  walkthrough_md text not null,
  defensive_notes_md text not null,
  reflection_question text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.lab_experience_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  lab_id uuid not null references public.lab_experience_catalog(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lab_id)
);

create index if not exists lab_experience_completions_user_time_idx
  on public.lab_experience_completions (user_id, completed_at desc);

alter table public.content_source_catalog enable row level security;
alter table public.lab_experience_catalog enable row level security;
alter table public.lab_experience_secrets enable row level security;
alter table public.lab_experience_solutions enable row level security;
alter table public.lab_experience_completions enable row level security;

drop policy if exists "content_sources_read_all" on public.content_source_catalog;
create policy "content_sources_read_all"
  on public.content_source_catalog for select to anon, authenticated
  using (true);

drop policy if exists "lab_experience_read_published" on public.lab_experience_catalog;
create policy "lab_experience_read_published"
  on public.lab_experience_catalog for select to anon, authenticated
  using (status = 'published');

drop policy if exists "lab_experience_completions_read_own" on public.lab_experience_completions;
create policy "lab_experience_completions_read_own"
  on public.lab_experience_completions for select to authenticated
  using (user_id = auth.uid());

revoke all on public.content_source_catalog from public, anon, authenticated;
grant select on public.content_source_catalog to anon, authenticated;
grant all on public.content_source_catalog to service_role;

revoke all on public.lab_experience_catalog from public, anon, authenticated;
grant select on public.lab_experience_catalog to anon, authenticated;
grant all on public.lab_experience_catalog to service_role;

revoke all on public.lab_experience_secrets, public.lab_experience_solutions
  from public, anon, authenticated;
revoke all on public.lab_experience_completions from public, anon, authenticated;
grant all on public.lab_experience_secrets, public.lab_experience_solutions, public.lab_experience_completions to service_role;
grant select on public.lab_experience_completions to authenticated;

create or replace function public.complete_lab_experience(p_lab_id uuid, p_answer text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid;
  v_answer_hash text;
  v_reward integer;
  v_inserted integer := 0;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_lab_id is null or p_answer is null
     or length(btrim(p_answer)) = 0 or length(p_answer) > 256 then
    raise exception 'A valid lab and answer are required' using errcode = '22023';
  end if;

  select secret.answer_hash, lab.xp_reward
    into v_answer_hash, v_reward
  from public.lab_experience_catalog as lab
  join public.lab_experience_secrets as secret on secret.lab_id = lab.id
  where lab.id = p_lab_id
    and lab.status = 'published'
    and secret.is_active = true;

  if not found then
    raise exception 'Lab answer is not configured' using errcode = 'P0002';
  end if;

  if encode(extensions.digest(btrim(p_answer), 'sha256'), 'hex') <> v_answer_hash then
    return jsonb_build_object(
      'correct', false,
      'completed', false,
      'already_completed', false,
      'xp_awarded', 0,
      'message', 'That answer does not match the lab evidence. Review the task and try again.'
    );
  end if;

  insert into public.lab_experience_completions (user_id, lab_id)
  values (v_user_id, p_lab_id)
  on conflict (user_id, lab_id) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    insert into public.xp_ledger (user_id, event_type, reference_id, points)
    values (v_user_id, 'lab_experience', p_lab_id, v_reward)
    on conflict (user_id, event_type, reference_id) do nothing;

    perform public.sync_user_achievements(v_user_id);
  end if;

  return jsonb_build_object(
    'correct', true,
    'completed', true,
    'already_completed', v_inserted = 0,
    'xp_awarded', case when v_inserted = 1 then v_reward else 0 end,
    'message', case when v_inserted = 1 then 'Lab completed. Your progress has been recorded.' else 'You have already completed this lab.' end
  );
end;
$$;

create or replace function public.get_lab_experience_solution(p_lab_id uuid)
returns table (
  walkthrough_md text,
  defensive_notes_md text,
  reflection_question text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if not exists (
    select 1 from public.lab_experience_completions
    where user_id = auth.uid() and lab_id = p_lab_id
  ) then
    raise exception 'Complete this lab before opening its walkthrough' using errcode = '42501';
  end if;

  return query
    select solution.walkthrough_md, solution.defensive_notes_md, solution.reflection_question
    from public.lab_experience_solutions as solution
    where solution.lab_id = p_lab_id;
end;
$$;

revoke all on function public.complete_lab_experience(uuid, text) from public, anon;
grant execute on function public.complete_lab_experience(uuid, text) to authenticated;
revoke all on function public.get_lab_experience_solution(uuid) from public, anon;
grant execute on function public.get_lab_experience_solution(uuid) to authenticated;

comment on table public.content_source_catalog is
  'Public provenance and licensing metadata for sources used to create or adapt CyberBreach learning content.';
comment on column public.challenges.content_payload is
  'Structured public challenge content. Never store flags or unrevealed solutions in this JSON object.';
comment on column public.challenges.canonical_content_hash is
  'SHA-256 hash used to prevent duplicate challenge content from being counted or published.';
comment on table public.lab_experience_catalog is
  'Standalone guided practical labs with source provenance and a publication gate.';
comment on table public.lab_experience_secrets is
  'Private SHA-256 answer hashes. Browser roles cannot read this table.';
comment on table public.lab_experience_solutions is
  'Private lab walkthroughs and defensive notes, available only after completion.';
comment on function public.complete_lab_experience(uuid, text) is
  'Server-authoritative, idempotent lab completion and XP award.';
comment on function public.get_lab_experience_solution(uuid) is
  'Returns lab walkthrough only after the authenticated learner has completed the lab.';

commit;
