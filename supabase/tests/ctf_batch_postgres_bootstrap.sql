-- Minimal Supabase-compatible auth and scoring surface for content migration tests.
-- This is a disposable PostgreSQL 16 CI fixture, not a production database schema.

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create schema extensions;
create extension pgcrypto with schema extensions;

create table auth.users (
  id uuid primary key
);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create or replace function auth.role()
returns text
language sql
stable
as $$$
  select nullif(current_setting('request.jwt.claim.role', true), '');
$$;

grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant execute on function auth.role() to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;

create table public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  event_type text not null,
  reference_id uuid not null,
  points integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, event_type, reference_id)
);

create or replace function public.sync_user_achievements(p_user_id uuid)
returns void
language plpgsql
as $$
begin
  return;
end;
$$;

-- Minimal PostgreSQL 16 schema for testing the beginner CTF metadata migration.
-- This is a disposable CI fixture, not a production database schema.

create table public.challenge_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

insert into public.challenge_categories (slug, name, description, sort_order) values
  ('web-exploitation', 'Web Exploitation', 'Web application security', 1),
  ('cryptography', 'Cryptography', 'Cryptographic analysis', 2),
  ('reverse-engineering', 'Reverse Engineering', 'Static program analysis', 3),
  ('binary-exploitation', 'Binary Exploitation', 'Memory safety and binary security', 4),
  ('forensics', 'Forensics', 'Digital evidence analysis', 5),
  ('osint-misc', 'OSINT & Misc', 'Open-source research and miscellaneous challenges', 6);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.challenge_categories(id),
  slug text not null unique,
  title text not null,
  summary text not null,
  description_md text not null,
  difficulty text not null check (difficulty in ('medium', 'hard', 'expert')),
  points integer not null check (points between 1 and 5000),
  estimated_minutes integer not null default 45 check (estimated_minutes > 0),
  tags text[] not null default '{}',
  prerequisites text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  hints jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
