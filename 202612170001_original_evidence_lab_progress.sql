-- Persist learner notes and reviewed steps for original evidence labs.
-- This is learning progress only: it never awards CTF points or XP.
create table if not exists public.original_evidence_lab_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lab_id text not null check (lab_id ~ '^cb-lab-original-[0-9]{4}$'),
  progress_data jsonb not null default '{"responses":{},"checked":{}}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, lab_id),
  constraint original_evidence_lab_progress_object
    check (jsonb_typeof(progress_data) = 'object'),
  constraint original_evidence_lab_progress_size
    check (octet_length(progress_data::text) <= 200000)
);

create index if not exists original_evidence_lab_progress_user_updated_idx
  on public.original_evidence_lab_progress (user_id, updated_at desc);

alter table public.original_evidence_lab_progress enable row level security;

drop policy if exists original_evidence_lab_progress_select_own
  on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_select_own
  on public.original_evidence_lab_progress
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists original_evidence_lab_progress_insert_own
  on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_insert_own
  on public.original_evidence_lab_progress
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists original_evidence_lab_progress_update_own
  on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_update_own
  on public.original_evidence_lab_progress
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.original_evidence_lab_progress from public, anon;
grant select, insert, update on public.original_evidence_lab_progress to authenticated;

comment on table public.original_evidence_lab_progress is
  'Private learner-owned notes and reviewed steps for original synthetic evidence labs. Not a source of competitive score or XP.';
