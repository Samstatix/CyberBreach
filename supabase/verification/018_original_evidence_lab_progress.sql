-- Run after migration 202612170001_original_evidence_lab_progress.sql.
do $$
begin
  if to_regclass('public.original_evidence_lab_progress') is null then
    raise exception 'Missing original_evidence_lab_progress table';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'original_evidence_lab_progress'
      and policyname = 'original_evidence_lab_progress_select_own'
  ) then raise exception 'Missing own-row select policy'; end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'original_evidence_lab_progress'
      and policyname = 'original_evidence_lab_progress_insert_own'
  ) then raise exception 'Missing own-row insert policy'; end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'original_evidence_lab_progress'
      and policyname = 'original_evidence_lab_progress_update_own'
  ) then raise exception 'Missing own-row update policy'; end if;
  if has_table_privilege('anon', 'public.original_evidence_lab_progress', 'select') then
    raise exception 'Anonymous role unexpectedly has SELECT access';
  end if;
end $$;
select
  schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'original_evidence_lab_progress'
order by policyname;
