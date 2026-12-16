-- Persist learner-authored notes and reviewed steps for original synthetic evidence labs.
-- This table is not a scoring source. Reviewing a checkbox never awards XP or a CTF solve.
create table if not exists public.original_evidence_lab_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lab_id text not null check (lab_id ~ '^cb-lab-original-[0-9]{4}$'),
  responses jsonb not null default '{}'::jsonb
    check (
      jsonb_typeof(responses) = 'object'
      and pg_column_size(responses) <= 65536
      and responses - array['step-1','step-2','step-3','step-4']::text[] = '{}'::jsonb
    ),
  reviewed_step_ids text[] not null default '{}'
    check (
      cardinality(reviewed_step_ids) <= 4
      and reviewed_step_ids <@ array['step-1','step-2','step-3','step-4']::text[]
    ),
  status text not null default 'in_progress'
    check (status in ('in_progress','completed')),
  check (status <> 'completed' or cardinality(reviewed_step_ids) = 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lab_id)
);

create index if not exists original_evidence_lab_progress_user_updated_idx
  on public.original_evidence_lab_progress (user_id, updated_at desc);

alter table public.original_evidence_lab_progress enable row level security;
revoke all on public.original_evidence_lab_progress from public, anon, authenticated;
grant select, insert, update, delete on public.original_evidence_lab_progress to authenticated;

drop policy if exists original_evidence_lab_progress_select_own on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_select_own
  on public.original_evidence_lab_progress for select to authenticated
  using (user_id = auth.uid());

drop policy if exists original_evidence_lab_progress_insert_own on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_insert_own
  on public.original_evidence_lab_progress for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists original_evidence_lab_progress_update_own on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_update_own
  on public.original_evidence_lab_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists original_evidence_lab_progress_delete_own on public.original_evidence_lab_progress;
create policy original_evidence_lab_progress_delete_own
  on public.original_evidence_lab_progress for delete to authenticated
  using (user_id = auth.uid());

create or replace function public.set_original_evidence_lab_progress_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists original_evidence_lab_progress_updated_at on public.original_evidence_lab_progress;
create trigger original_evidence_lab_progress_updated_at
  before update on public.original_evidence_lab_progress
  for each row execute procedure public.set_original_evidence_lab_progress_updated_at();

comment on table public.original_evidence_lab_progress is
  'Private per-user notes and reviewed-step state for original synthetic evidence labs. Not used for competitive scoring or XP.';
