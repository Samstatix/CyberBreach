-- Platform support is a separate privilege from teaching or managing a cohort.
create table public.support_operators (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.learner_tickets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  category text not null check(category in ('Account','Learning','Accessibility','Technical','Privacy')),
  description text not null check(length(description) between 20 and 2000),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  reply text check(length(reply) between 10 and 2000),
  responder uuid references auth.users(id) on delete set null,
  check (responder is null or responder <> owner_id),
  check ((closed_at is null) = (reply is null))
);
create index on public.learner_tickets(owner_id,opened_at desc);
create index on public.learner_tickets(opened_at,id) where closed_at is null;
alter table public.support_operators enable row level security;
alter table public.learner_tickets enable row level security;
revoke all on public.support_operators, public.learner_tickets from public, anon, authenticated;

create function public.support_desk(action_name text, kind text default null,
  message_body text default null, ticket_id uuid default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  actor uuid := auth.uid();
  staffed boolean;
  clean text := regexp_replace(message_body,'^[[:space:]]+|[[:space:]]+$','','g');
begin
  if actor is null then raise exception 'Authentication required'; end if;
  perform 1 from public.support_operators where user_id=actor for share;
  staffed := found;
  if action_name='open' then
    -- Serialize per-account quota checks, including parallel submissions.
    perform pg_advisory_xact_lock(hashtextextended('support/'||actor::text,0));
    if not exists(select 1 from public.support_operators where user_id<>actor) then
      raise exception 'Support offline';
    end if;
    if (select count(*) from public.learner_tickets where owner_id=actor and closed_at is null)>=3
      or (select count(*) from public.learner_tickets where owner_id=actor and opened_at>now()-interval '24 hours')>=6
    then raise exception 'Ticket limit'; end if;
    insert into public.learner_tickets(owner_id,category,description) values(actor,kind,clean);
  elsif action_name='resolve' then
    if not staffed or clean is null then raise exception 'Unavailable'; end if;
    update public.learner_tickets set reply=clean,responder=actor,closed_at=now()
      where id=ticket_id and owner_id<>actor and closed_at is null;
    if not found then raise exception 'Unavailable'; end if;
  elsif action_name is distinct from 'list' then
    raise exception 'Invalid operation';
  end if;
  return jsonb_build_object(
    'online',exists(select 1 from public.support_operators where user_id<>actor),
    'staff',staffed,
    'mine',coalesce((select jsonb_agg(m order by (m.closed_at is null) desc,m.opened_at desc,m.id)
      from (select id,category,description,opened_at,closed_at,reply from public.learner_tickets
       where owner_id=actor order by (closed_at is null) desc,opened_at desc,id limit 25) m),'[]'::jsonb),
    'queue',case when staffed then coalesce((select jsonb_agg(q order by q.opened_at,q.id)
      from (select id,category,description,opened_at from public.learner_tickets
       where closed_at is null and owner_id<>actor order by opened_at,id limit 25) q),'[]'::jsonb)
      else '[]'::jsonb end);
end $$;
revoke all on function public.support_desk(text,text,text,uuid) from public, anon;
grant execute on function public.support_desk(text,text,text,uuid) to authenticated;
