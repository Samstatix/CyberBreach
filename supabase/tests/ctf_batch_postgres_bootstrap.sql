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
