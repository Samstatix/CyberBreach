-- Operations must explicitly set the capacity before admitting any requests.
create table cyberrange_private.capacity (
 singleton boolean primary key default true check(singleton),
 max_sessions integer not null check(max_sessions>=0)
);
insert into cyberrange_private.capacity(max_sessions) values(0);
alter table cyberrange_private.capacity enable row level security;
revoke all on cyberrange_private.capacity from public,anon,authenticated;

create function cyberrange_private.admit_session() returns trigger
language plpgsql security invoker set search_path=pg_catalog,cyberrange_private as $$
declare capacity_limit integer;
begin
 -- Serialize reservations. The write also prevents stale snapshots under repeatable read.
 update cyberrange_private.capacity set max_sessions=max_sessions where singleton
 returning max_sessions into capacity_limit;
 if capacity_limit is null or capacity_limit<=0 or
 (select count(*) from cyberrange_private.sessions where state<>'terminated')>=capacity_limit
 then raise exception 'range capacity unavailable'; end if;
 if new.state<>'requested' or not exists(
 select 1 from cyberrange_private.templates where id=new.template_id and version=new.template_version
 and approved and is_current and new.expires_at<=new.created_at+make_interval(secs=>ttl_seconds) for share)
 then raise exception 'invalid session request'; end if;
 return new;
end $$;
revoke all on function cyberrange_private.admit_session() from public,anon,authenticated;
create trigger cyberrange_admission before insert on cyberrange_private.sessions
for each row execute function cyberrange_private.admit_session();
