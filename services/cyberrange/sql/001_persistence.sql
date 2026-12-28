-- Experimental CyberRange persistence. No runtime provisioning is enabled.
create schema if not exists cyberrange_private;
revoke all on schema cyberrange_private from public, anon, authenticated;
create table cyberrange_private.templates (
 id text not null, version text not null, digest text not null check (digest ~ '^sha256:[a-f0-9]{64}$'),
 approved boolean not null default false, ttl_seconds integer not null check (ttl_seconds between 60 and 3600),
 primary key(id,version)
);
create table cyberrange_private.sessions (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id),
 template_id text not null, template_version text not null,
 state text not null default 'requested' check (state in ('requested','provisioning','validating','active','cleanup_pending','terminated')),
 created_at timestamptz not null default clock_timestamp(), expires_at timestamptz not null,
 foreign key(template_id,template_version) references cyberrange_private.templates(id,version),
 check(expires_at > created_at)
);
-- Expired but not cleaned sessions continue consuming quota.
create unique index cyberrange_one_live_session on cyberrange_private.sessions(owner_id) where state <> 'terminated';
alter table cyberrange_private.templates enable row level security;
alter table cyberrange_private.sessions enable row level security;
revoke all on all tables in schema cyberrange_private from public, anon, authenticated;
-- No learner-facing request RPC until a reviewed runtime and cleanup worker exist.
