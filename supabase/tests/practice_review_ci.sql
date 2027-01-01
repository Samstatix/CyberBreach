-- Disposable CI database only
begin;
create or replace function auth.uid() returns uuid language sql as $$
 select nullif(current_setting('test.uid',true),'')::uuid $$;
\ir ../migrations/202701010001_practice_review.sql
\ir ../migrations/202701010002_practice_review_campaign.sql
insert into auth.users(id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),('cccccccc-cccc-cccc-cccc-cccccccccccc');
insert into public.handover_assignments values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
set local role authenticated;
do $$
declare
 student text:='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
 teacher text:='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
 outsider text:='cccccccc-cccc-cccc-cccc-cccccccccccc';
 k uuid;
 note text:='Check the time boundary with one extra record.';
begin
 assert not has_table_privilege('authenticated','public.practice_handovers','SELECT');
 assert not has_function_privilege('anon','public.practice_review(text,uuid,int,text,int[])','EXECUTE');
 perform set_config('test.uid',student,true);
 k:=(public.practice_review('submit',null,1,repeat('a',110))#>>'{items,0,id}')::uuid;
 assert k is not null;
 perform public.practice_review('submit',null,8,repeat('case',2000));
 begin
  perform public.practice_review('submit',null,9,repeat('case',2000));
  assert false;
 exception when check_violation then null; end;
 begin
  perform public.practice_review('submit',null,1,repeat('a',110));
  assert false;
 exception when unique_violation then null; end;
 begin
  perform public.practice_review('grade',k,null,note,array[3,3,3,3]);
  assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',outsider,true);
 assert public.practice_review('list')->'items'='[]'::jsonb;
 begin
  perform public.practice_review('grade',k,null,note,array[3,3,3,3]);
  assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',teacher,true);
 assert public.practice_review('list')->'items' @> jsonb_build_array(jsonb_build_object('id',k));
 begin
  perform public.practice_review('grade',k,null,note,array[4,3,3,3]);
  assert false;
 exception when raise_exception then assert sqlerrm='Invalid assessment'; end;
 perform public.practice_review('grade',k,null,note,array[1,2,3,2]);
 begin
  perform public.practice_review('grade',k,null,note,array[3,3,3,3]);
  assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',student,true);
 assert public.practice_review('list')->'items' @> jsonb_build_array(jsonb_build_object('id',k,'feedback',note));
 perform public.practice_review('submit',null,1,repeat('b',110));
end $$;
rollback;
