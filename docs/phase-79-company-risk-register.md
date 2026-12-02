# Phase 79 — Tenant-Scoped Company Risk Register

## Purpose
Extend the Company Control Plane with a persistent risk register scoped to each private company workspace.

## Capabilities
- Create and review organisation-specific risks.
- Record likelihood, impact and control strength using the same transparent scoring model as Phase 78.
- Track risk area, accountable owner, treatment plan and status.
- Read-only risk review for auditors.
- Create/update permissions for owner, admin, security lead and analyst roles.
- Append risk creation and treatment updates to the workspace audit log.

## Security design
- Tenant-scoped table with RLS enabled.
- Direct browser table privileges revoked from public, anon and authenticated roles.
- Authenticated SECURITY DEFINER RPCs check the authenticated user and current workspace membership.
- Risk owners must be current members of the same workspace.
- Text length, scoring range and status constraints are enforced in PostgreSQL.
- Read-only auditor access; no delete operation is exposed.
- SQL verification query and static migration security tests included.

## Deployment note
The migration must be applied to the connected Supabase project before the new register can be used in production. This repository change does not itself apply database migrations to a live project.
