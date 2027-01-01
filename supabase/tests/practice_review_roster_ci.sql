-- Disposable CI only
begin;
create or replace function auth.uid() returns uuid language sql as $$
 select nullif(current_setting('test.uid',true),'')::uuid $$;
\ir ../migrations/202701010001_practice_review.sql
\ir ../migrations/202701010002_practice_review_campaign.sql
\ir ../migrations/202701010004_practice_review_roster.sql
create function public.fixture_id(n int) returns uuid language sql as $$
 select ('12345678-1234-1234-1234-'||lpad(n::text,12,'0'))::uuid $$;
insert into auth.users select public.fixture_id(n) from generate_series(1,6) n;
insert into public.review_roster(account,member_key,cohort,designation,label)
select public.fixture_id(n),public.fixture_id(n+10),public.fixture_id(case when n<=4 then 30 else 40 end),
 case when n=1 then 'coordinator' when n in (2,5) then 'learner' else 'instructor' end,'Member '||n
 from generate_series(1,6) n;
set local role authenticated;
do $$
declare
 s uuid:=public.fixture_id(12);
 a uuid:=public.fixture_id(13);
 b uuid:=public.fixture_id(14);
 report_id uuid;
 roster jsonb;
begin
 assert not has_table_privilege('authenticated','public.review_roster','SELECT');
 assert not has_table_privilege('authenticated','public.review_assignment_events','INSERT');
 assert not has_function_privilege('anon','public.manage_reviews(text,uuid,uuid,uuid)','EXECUTE');
 perform set_config('test.uid',public.fixture_id(2)::text,true);
 begin
  perform public.manage_reviews('list'); assert false;
 exception when raise_exception then assert sqlerrm='Coordinator access required'; end;
 perform set_config('test.uid',public.fixture_id(1)::text,true);
 roster:=public.manage_reviews('list');
 assert jsonb_array_length(roster->'learners')=1;
 assert jsonb_array_length(roster->'instructors')=2;
 assert position(public.fixture_id(2)::text in roster::text)=0;
 begin
  perform public.manage_reviews('assign',s,public.fixture_id(16)); assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 begin
  perform public.manage_reviews('assign',public.fixture_id(15),a); assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform public.manage_reviews('assign',s,a);
 perform set_config('test.uid',public.fixture_id(2)::text,true);
 report_id:=(public.practice_review('submit',null,8,repeat('private',30))#>>'{items,0,id}')::uuid;
 assert report_id is not null;
 perform set_config('test.uid',public.fixture_id(1)::text,true);
 roster:=public.manage_reviews('list');
 assert roster#>>'{learners,0,pending}'='1';
 assert position('private' in roster::text)=0;
 assert public.practice_review('list')->'items'='[]'::jsonb;
 begin
  perform public.manage_reviews('assign',s,b); assert false;
 exception when raise_exception then assert sqlerrm='Refresh roster'; end;
 perform public.manage_reviews('assign',s,b,a);
 perform set_config('test.uid',public.fixture_id(3)::text,true);
 assert public.practice_review('list')->'items'='[]'::jsonb;
 begin
  perform public.practice_review('grade',report_id,null,repeat('test',10),array[2,2,2,2]); assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',public.fixture_id(4)::text,true);
 assert public.practice_review('list')#>>'{items,0,id}'=report_id::text;
 perform set_config('test.uid',public.fixture_id(1)::text,true);
 perform public.manage_reviews('remove',s,null,b);
 assert public.manage_reviews('list')#>>'{learners,0,assigned}' is null;
 perform public.manage_reviews('assign',s,a);
end $$;
reset role;
delete from public.review_roster where account=public.fixture_id(3);
do $$ begin
 assert (select count(*) from public.review_assignment_events)=4;
 assert not exists(select from public.handover_assignments);
 begin
  update public.review_roster set cohort=public.fixture_id(40) where account=public.fixture_id(2);
  assert false;
 exception when raise_exception then assert sqlerrm='Membership identity is immutable'; end;
end $$;
rollback;
