# Phase 80 — Tenant-Scoped Company Evidence Register

## Purpose
Extend the Company Control Plane with an evidence register linked to workspace risks.

## Capabilities
- Record policy, procedure, configuration, log, assessment and test-result evidence.
- Link evidence to a risk in the same workspace.
- Assign an evidence owner and review due date.
- Track pending, reviewed and expired states.
- Read-only access for auditors; write access for owner, admin, security lead and analyst.
- Append evidence creation and review changes to the workspace audit log.

## Security design
- Tenant-scoped evidence table with RLS enabled.
- Direct browser table privileges revoked.
- Authenticated SECURITY DEFINER RPCs validate workspace membership and role.
- Composite foreign key ensures a linked risk belongs to the same workspace.
- Text length, evidence type and status are constrained in PostgreSQL.
- Evidence references are metadata only; this phase does not upload files or create a storage bucket.

## Deployment note
Apply migration 202612020002_company_evidence_register.sql after the Phase 79 risk-register migration. This repository change does not apply migrations to the live Supabase project.
