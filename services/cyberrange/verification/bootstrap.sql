-- Disposable CI database only. Never run against the deployed Supabase DB.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
