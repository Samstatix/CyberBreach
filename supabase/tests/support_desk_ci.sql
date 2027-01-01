-- Disposable CI only
begin;
create or replace function auth.uid() returns uuid language sql as $$
 select nullif(current_setting('test.uid',true),'')::uuid $$;
\ir ../migrations/202701010003_support_desk.sql
insert into auth.users(id) values
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),('cccccccc-cccc-cccc-cccc-cccccccccccc');
set local role authenticated;
do $$
begin
 assert not has_function_privilege('anon','public.support_desk(text,text,text,uuid)','EXECUTE');
 assert not has_table_privilege('authenticated','public.learner_tickets','SELECT');
 assert not has_table_privilege('authenticated','public.support_operators','INSERT');
 perform set_config('test.uid','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',true);
 begin
  perform public.support_desk('open','Technical','Simulated problem with lesson loading');
  assert false;
 exception when raise_exception then assert sqlerrm='Support offline'; end;
end $$;
reset role;
insert into public.support_operators values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
set local role authenticated;
do $$
declare
 learner text:='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
 staff text:='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
 outsider text:='cccccccc-cccc-cccc-cccc-cccccccccccc';
 ticket uuid;
 response text:='Open the next lesson from the index.';
 result jsonb;
begin
 perform set_config('test.uid',learner,true);
 begin
  perform public.support_desk('open','Technical',repeat(' ',100));
  assert false;
 exception when check_violation then null; end;
 result:=public.support_desk('open','Technical','Simulated problem with lesson loading');
 ticket:=(result#>>'{mine,0,id}')::uuid;
 assert ticket is not null;
 perform set_config('test.uid',outsider,true);
 assert public.support_desk('list')->'mine'='[]'::jsonb;
 assert public.support_desk('list')->'queue'='[]'::jsonb;
 begin
  perform public.support_desk('resolve',null,response,ticket);
  assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',staff,true);
 result:=public.support_desk('list');
 assert result#>>'{queue,0,id}'=ticket::text;
 assert not ((result#>'{queue,0}') ? 'owner_id');
 perform public.support_desk('resolve',null,response,ticket);
 begin
  perform public.support_desk('resolve',null,response,ticket);
  assert false;
 exception when raise_exception then assert sqlerrm='Unavailable'; end;
 perform set_config('test.uid',learner,true);
 assert public.support_desk('list')#>>'{mine,0,reply}'=response;
 for n in 1..3 loop
  perform public.support_desk('open','Learning','Synthetic issue in a learning activity');
 end loop;
 begin
  perform public.support_desk('open','Account','Additional synthetic issue');
  assert false;
 exception when raise_exception then assert sqlerrm='Ticket limit'; end;
 perform set_config('test.uid',staff,true);
 for n in 1..3 loop
  ticket:=(public.support_desk('list')#>>'{queue,0,id}')::uuid;
  perform public.support_desk('resolve',null,response,ticket);
 end loop;
 perform set_config('test.uid',learner,true);
 for n in 1..2 loop
  perform public.support_desk('open','Accessibility','Synthetic accessibility issue');
 end loop;
 begin
  perform public.support_desk('open','Privacy','Synthetic privacy question');
  assert false;
 exception when raise_exception then assert sqlerrm='Ticket limit'; end;
end $$;
reset role;
delete from public.support_operators;
set local role authenticated;
set local test.uid='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
do $$ begin assert public.support_desk('list')->'queue'='[]'::jsonb; end $$;
reset role;
delete from auth.users where id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
do $$ begin assert not exists(select from public.learner_tickets); end $$;
rollback;
