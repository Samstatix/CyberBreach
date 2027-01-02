-- Administrators provision instructor pairs with verified auth user IDs.
create table public.handover_assignments(
 learner uuid primary key references auth.users on delete cascade,
 reviewer uuid not null references auth.users on delete cascade,
 check(learner<>reviewer)
);
create index on public.handover_assignments(reviewer);
create table public.practice_handovers(
 id uuid primary key default gen_random_uuid(),
 learner uuid not null references auth.users on delete cascade,
 track int not null check(track between 0 and 7),
 report text not null check(length(trim(report)) between 100 and 16000),
 submitted timestamptz not null default now(),
 graded_by uuid, scores int[], feedback text, graded_at timestamptz
);
create unique index on public.practice_handovers(learner,track) where scores is null;
create index on public.practice_handovers(learner,submitted desc);
alter table public.handover_assignments enable row level security;
alter table public.practice_handovers enable row level security;
revoke all on public.practice_handovers,public.handover_assignments from public,anon,authenticated;

create function public.practice_review(operation text, item uuid default null,
 topic int default null, body text default null, marks int[] default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor uuid:=auth.uid();
begin
 if actor is null then raise exception 'Sign in required'; end if;
 if operation='submit' then
   perform 1 from public.handover_assignments where learner=actor for share;
   if not found then raise exception 'Instructor required'; end if;
   insert into public.practice_handovers(learner,track,report) values(actor,topic,body);
 elsif operation='grade' then
   if array_dims(marks) is distinct from '[1:4]' or
     exists(select from unnest(marks) m where m is null or m not between 0 and 3)
     or body is null or length(trim(body)) not between 20 and 2000
   then raise exception 'Invalid assessment'; end if;
   perform 1 from public.handover_assignments a join public.practice_handovers h using(learner)
    where h.id=item and a.reviewer=actor for share of a;
   if not found then raise exception 'Unavailable'; end if;
   update public.practice_handovers set scores=marks,feedback=body,graded_by=actor,graded_at=now()
    where id=item and scores is null and learner<>actor;
   if not found then raise exception 'Unavailable'; end if;
 elsif operation is distinct from 'list' then raise exception 'Invalid operation';
 end if;
 return jsonb_build_object('assigned',exists(select from public.handover_assignments where learner=actor),
 'items',coalesce((select jsonb_agg(q) from (
 select h.id,h.track,h.report,h.submitted,h.scores,h.feedback,h.learner=actor as mine
 from public.practice_handovers h
 where h.learner=actor or (h.scores is null and exists(
 select from public.handover_assignments a where a.learner=h.learner and a.reviewer=actor))
 order by (h.scores is null) desc,case when h.scores is null then h.submitted end asc,h.submitted desc,h.id limit 50
 ) q),'[]'::jsonb));
end $$;
revoke all on function public.practice_review(text,uuid,int,text,int[]) from public,anon;
grant execute on function public.practice_review(text,uuid,int,text,int[]) to authenticated;
