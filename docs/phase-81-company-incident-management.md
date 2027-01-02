# Phase 81 — Tenant-Scoped Incident Management

## Purpose
Extend the Company Control Plane with incident case tracking, an append-only case timeline and evidence links.

## Capabilities
- Create cases with P1–P4 severity, category, summary, impact and owner.
- Track the incident lifecycle: new, triage, contained, eradication, recovery and closed.
- Append status and analyst notes to the case timeline.
- Link existing evidence records from the same workspace.
- Read-only access for auditors; write access for owner, admin, security lead and analyst.
- Write incident creation, updates and evidence links to the workspace audit log.

## Security design
- Tenant-scoped incident, event and evidence-link tables with RLS enabled.
- Direct browser table privileges revoked.
- Authenticated SECURITY DEFINER RPCs validate membership and role.
- Composite foreign keys prevent cross-workspace incident/evidence links.
- Case events are append-only through the exposed API; no delete operation is provided.
- SQL verification and migration contract tests included.

## Scope
This is a case-management workflow, not a live SIEM, EDR or alert ingestion service. Users must create or update cases manually. No monitoring data is collected automatically.
