-- Runtime/RLS contract for original evidence lab learner progress.
\set ON_ERROR_STOP on
insert into auth.users(id) values
 ('11111111-1111-4111-8111-111111111111'),
 ('22222222-2222-4222-8222-222222222222');

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
insert into public.original_evidence_lab_progress(user_id,lab_id,progress_data)
values ('11111111-1111-4111-8111-111111111111','cb-lab-original-0001',
 '{"responses":{"step-1":"timeline noted"},"checked":{"step-1":true}}');

do $$
begin
  if (select count(*) from public.original_evidence_lab_progress) <> 1 then
    raise exception 'Learner cannot read own saved progress';
  end if;
  begin
    insert into public.original_evidence_lab_progress(user_id,lab_id)
    values ('22222222-2222-4222-8222-222222222222','cb-lab-original-0002');
    raise exception 'Cross-user insert unexpectedly succeeded';
  exception when insufficient_privilege then
    null;
  end;
end $$;

update public.original_evidence_lab_progress
set progress_data='{"responses":{},"checked":{"step-1":true,"step-2":true}}'
where user_id='11111111-1111-4111-8111-111111111111'
  and lab_id='cb-lab-original-0001';

reset role;
do $$
begin
  if (select progress_data->'checked'->>'step-2'
      from public.original_evidence_lab_progress
      where user_id='11111111-1111-4111-8111-111111111111'
        and lab_id='cb-lab-original-0001') <> 'true' then
    raise exception 'Learner progress upsert did not persist';
  end if;
end $$;
