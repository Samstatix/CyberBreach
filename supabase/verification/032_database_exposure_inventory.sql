-- Phase 703: database exposure and metadata inventory.
-- Run as the Supabase database owner in STAGING first.
-- This is a read-only inventory. It does not change grants, policies or data.
-- Treat the output as sensitive internal security evidence; do not publish it.

-- 1. Public schema grants.
select n.nspname as schema_name,
  has_schema_privilege('anon', n.oid, 'USAGE') as anon_usage,
  has_schema_privilege('anon', n.oid, 'CREATE') as anon_create,
  has_schema_privilege('authenticated', n.oid, 'USAGE') as authenticated_usage,
  has_schema_privilege('authenticated', n.oid, 'CREATE') as authenticated_create
from pg_namespace n where n.nspname = 'public';

-- 2. Public tables, partitions, views and materialized views.
select n.nspname as schema_name, c.relname as object_name,
  case c.relkind when 'r' then 'table' when 'p' then 'partitioned_table'
    when 'v' then 'view' when 'm' then 'materialized_view' else c.relkind::text end as object_type,
  pg_get_userbyid(c.relowner) as owner_name,
  c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced,
  has_table_privilege('anon', c.oid, 'SELECT') as anon_select,
  has_table_privilege('anon', c.oid, 'INSERT') as anon_insert,
  has_table_privilege('anon', c.oid, 'UPDATE') as anon_update,
  has_table_privilege('anon', c.oid, 'DELETE') as anon_delete,
  has_table_privilege('authenticated', c.oid, 'SELECT') as authenticated_select,
  has_table_privilege('authenticated', c.oid, 'INSERT') as authenticated_insert,
  has_table_privilege('authenticated', c.oid, 'UPDATE') as authenticated_update,
  has_table_privilege('authenticated', c.oid, 'DELETE') as authenticated_delete,
  c.reloptions
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r','p','v','m')
order by object_type, object_name;

-- 3. Column-level grants. Table-level checks alone do not reveal every grant.
select table_schema, table_name, column_name, grantee, privilege_type
from information_schema.column_privileges
where table_schema = 'public' and grantee in ('anon', 'authenticated', 'PUBLIC')
order by table_name, column_name, grantee, privilege_type;

-- 4. RLS policy inventory.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public' order by tablename, policyname;

-- 5. SECURITY DEFINER function inventory.
select n.nspname as schema_name, p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as identity_arguments,
  pg_get_userbyid(p.proowner) as owner_name, p.proconfig as function_settings,
  coalesce(p.proconfig::text, '') ~* 'search_path=' as has_fixed_search_path,
  has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
  p.proacl as explicit_acl,
  case
    when coalesce(p.proconfig::text, '') !~* 'search_path=' then 'REVIEW: missing fixed search_path'
    when has_function_privilege('anon', p.oid, 'EXECUTE') then 'REVIEW: anon can execute SECURITY DEFINER'
    else 'REVIEW: inspect body, owner, grants and authorization'
  end as review_status
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef and p.prokind in ('f','p')
order by p.proname, identity_arguments;

-- 6. Views need special review: owner-rights views can bypass underlying RLS.
select n.nspname as schema_name, c.relname as view_name,
  pg_get_userbyid(c.relowner) as owner_name,
  coalesce(c.reloptions, array[]::text[]) @> array['security_invoker=true'] as security_invoker,
  pg_get_viewdef(c.oid, true) as view_definition
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'v' order by c.relname;

-- 7. Sequence exposure.
select n.nspname as schema_name, c.relname as sequence_name,
  has_sequence_privilege('anon', c.oid, 'USAGE') as anon_usage,
  has_sequence_privilege('anon', c.oid, 'SELECT') as anon_select,
  has_sequence_privilege('anon', c.oid, 'UPDATE') as anon_update,
  has_sequence_privilege('authenticated', c.oid, 'USAGE') as authenticated_usage,
  has_sequence_privilege('authenticated', c.oid, 'SELECT') as authenticated_select,
  has_sequence_privilege('authenticated', c.oid, 'UPDATE') as authenticated_update
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'S' order by c.relname;

-- 8. Anonymous-readable public objects. Each result must be classified.
select c.relname as object_name, c.relkind as object_kind,
  c.relrowsecurity as rls_enabled,
  has_table_privilege('anon', c.oid, 'SELECT') as anon_select
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r','p','v','m')
  and has_table_privilege('anon', c.oid, 'SELECT')
order by c.relname;

-- Diagnostic only, not an automatic pass/fail certification.
-- Validate findings with separate anon, learner, workspace-member,
-- workspace-admin and service-role identities in a staging project.
