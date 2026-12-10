# Phase 703 — Database exposure and metadata inventory

## Purpose

Create a repeatable, read-only inventory of what the Supabase public schema exposes to anonymous and authenticated browser roles. Frontend route hiding, robots directives and minification do not protect database records.

## Inventory coverage

- Schema USAGE and CREATE grants.
- Table, partition, view and materialized-view privileges for anon and authenticated.
- Column-level grants, including PUBLIC.
- RLS enabled/forced state and every policy's USING/WITH CHECK expressions.
- SECURITY DEFINER function owner, settings, fixed search_path and browser EXECUTE privileges.
- View security-invoker configuration and view definitions.
- Sequence USAGE/SELECT/UPDATE grants.
- Anonymous-readable public objects for explicit classification.

## How to run

1. Apply all migrations to a disposable or staging Supabase project.
2. Run supabase/verification/032_database_exposure_inventory.sql in the SQL editor as the database owner.
3. Save the result in an access-controlled security review location. Do not commit real production inventory output to a public repository.
4. Classify each result: intentionally public, authenticated-only, workspace-scoped, service-role-only, or prohibited.
5. Run negative tests using separate anon, learner, second learner, workspace member, workspace administrator and service-role identities.
6. Fix findings in a new numbered migration and add a matching verification script.

## Important interpretation

- RLS enabled does not prove a policy is correct.
- A SECURITY DEFINER function is not automatically vulnerable, but its owner, fixed search_path, grants, input validation and authorization checks must be reviewed.
- A view may bypass RLS depending on its security mode and ownership.
- A publishable Supabase key is expected in browser code; a service-role key is not.
- This script is a diagnostic inventory, not an automated security certification. It has not yet been run against the live Supabase project.

## Exit criteria

No unclassified browser-visible database objects, no unjustified anon execution of privileged functions, no unreviewed SECURITY DEFINER functions, no unscoped tenant queries, and verified negative tests showing one account cannot read or mutate another account's records.
