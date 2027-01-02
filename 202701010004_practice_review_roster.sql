-- One roster per account. Only trusted administrators provision membership.
create table public.review_roster (
 account uuid primary key references auth.users(id) on delete cascade,
 member_key uuid not null unique default gen_random_uuid(),
 cohort uuid not null,
 designation text not null check(designation in ('coordinator','instructor','learner')),
 label text not null check(length(btrim(label)) between 1 and 80),
 unique(cohort,label)
);
create table public.review_assignment_events (
 id bigint generated always as identity primary key,
 cohort uuid not null, coordinator_key uuid not null, learner_key uuid not null,
 before_key uuid, after_key uuid, recorded timestamptz not null default now()
);
alter table public.review_roster enable row level security;
alter table public.review_assignment_events enable row level security;
revoke all on public.review_roster,public.review_assignment_events from public,anon,authenticated;

create function public.guard_review_membership() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
begin
 if tg_op='DELETE' then
   delete from public.handover_assignments where learner=old.account or reviewer=old.account;
   return old;
 end if;
 if tg_op='UPDATE' then
   if (old.account,old.member_key,old.cohort,old.designation) is distinct from
      (new.account,new.member_key,new.cohort,new.designation) then
     raise exception 'Membership identity is immutable';
   end if;
   return new;
 end if;
 if exists(select from public.handover_assignments where learner=new.account or reviewer=new.account)
    or exists(select from public.practice_handovers where learner=new.account and scores is null)
 then raise exception 'Resolve existing assignments and pending reports before enrollment'; end if;
 return new;
end $$;
revoke all on function public.guard_review_membership() from public,anon,authenticated;
create trigger guard_review_membership before insert or update or delete on public.review_roster
for each row execute function public.guard_review_membership();

create function public.manage_reviews(command_name text, student_key uuid default null,
  instructor_key uuid default null, expected_key uuid default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  manager public.review_roster%rowtype;
  student uuid;
  teacher uuid;
  previous uuid;
begin
  select * into manager from public.review_roster
    where account=auth.uid() and designation='coordinator' for share;
  if not found then raise exception 'Coordinator access required'; end if;
  if command_name in ('assign','remove') then
    select account into student from public.review_roster
      where member_key=student_key and cohort=manager.cohort and designation='learner' for update;
    if not found then raise exception 'Unavailable'; end if;
    if command_name='assign' then
      select account into teacher from public.review_roster
        where member_key=instructor_key and cohort=manager.cohort and designation='instructor' for share;
      if not found then raise exception 'Unavailable'; end if;
    elsif instructor_key is not null then raise exception 'Unavailable';
    end if;
    select r.member_key into previous from public.handover_assignments a
      left join public.review_roster r on r.account=a.reviewer and r.cohort=manager.cohort
      where a.learner=student for update of a;
    if (found and previous is null) or previous is distinct from expected_key then
      raise exception 'Refresh roster';
    end if;
    if previous is distinct from instructor_key then
      if command_name='remove' then
        delete from public.handover_assignments where learner=student;
      else
        insert into public.handover_assignments(learner,reviewer) values(student,teacher)
          on conflict(learner) do update set reviewer=excluded.reviewer;
      end if;
      insert into public.review_assignment_events(cohort,coordinator_key,learner_key,before_key,after_key)
        values(manager.cohort,manager.member_key,student_key,previous,instructor_key);
    end if;
  elsif command_name is distinct from 'list' then raise exception 'Invalid operation'; end if;
  return jsonb_build_object(
    'instructors',coalesce((select jsonb_agg(jsonb_build_object('key',member_key,'label',label) order by label)
      from public.review_roster where cohort=manager.cohort and designation='instructor'),'[]'::jsonb),
    'learners',coalesce((select jsonb_agg(jsonb_build_object(
      'key',s.member_key,'label',s.label,'assigned',i.member_key,
      'pending',(select count(*) from public.practice_handovers h where h.learner=s.account and h.scores is null)
    ) order by s.label)
    from public.review_roster s left join public.handover_assignments a on a.learner=s.account
    left join public.review_roster i on i.account=a.reviewer and i.cohort=s.cohort
    where s.cohort=manager.cohort and s.designation='learner'),'[]'::jsonb));
end $$;
revoke all on function public.manage_reviews(text,uuid,uuid,uuid) from public,anon;
grant execute on function public.manage_reviews(text,uuid,uuid,uuid) to authenticated;
