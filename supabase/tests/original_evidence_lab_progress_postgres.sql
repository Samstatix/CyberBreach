-- Run after original_evidence_lab_progress migration using PostgreSQL superuser.
do $$
begin
  if not (select relrowsecurity from pg_class where oid='public.original_evidence_lab_progress'::regclass) then
    raise exception 'RLS is not enabled';
  end if;
  if has_table_privilege('anon','public.original_evidence_lab_progress','SELECT')
     or has_table_privilege('anon','public.original_evidence_lab_progress','INSERT') then
    raise exception 'Anonymous access must be revoked';
  end if;
  if not has_table_privilege('authenticated','public.original_evidence_lab_progress','SELECT')
     or not has_table_privilege('authenticated','public.original_evidence_lab_progress','INSERT')
     or not has_table_privilege('authenticated','public.original_evidence_lab_progress','UPDATE')
     or not has_table_privilege('authenticated','public.original_evidence_lab_progress','DELETE') then
    raise exception 'Authenticated learner CRUD grants are incomplete';
  end if;
end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into public.original_evidence_lab_progress(user_id,lab_id,responses,reviewed_step_ids,status)
values ('00000000-0000-0000-0000-000000000001','cb-lab-original-0001','{"step-1":"Evidence reviewed"}','{"step-1"}','in_progress');
do $$
declare v_count integer;
begin
  select count(*) into v_count from public.original_evidence_lab_progress;
  if v_count <> 1 then raise exception 'Learner cannot read their own progress'; end if;
  begin
    insert into public.original_evidence_lab_progress(user_id,lab_id)
    values ('00000000-0000-0000-0000-000000000002','cb-lab-original-0002');
    raise exception 'Cross-account insert unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.original_evidence_lab_progress(user_id,lab_id,responses)
    values ('00000000-0000-0000-0000-000000000001','cb-lab-original-0003','{"admin":"bad"}');
    raise exception 'Unknown response key unexpectedly accepted';
  exception when check_violation then null;
  end;
  begin
    insert into public.original_evidence_lab_progress(user_id,lab_id,reviewed_step_ids,status)
    values ('00000000-0000-0000-0000-000000000001','cb-lab-original-0004','{"step-1"}','completed');
    raise exception 'Premature completed state unexpectedly accepted';
  exception when check_violation then null;
  end;
end $$;
reset role;

do $$
begin
  if (select count(*) from public.original_evidence_lab_progress) <> 1 then
    raise exception 'Unexpected progress rows after RLS tests';
  end if;
end $$;
