# Phase 20 — SOC Command Center and SLA Governance

## Scope
Extend the existing Unified Security Operations Center with tenant-specific response and resolution targets for incident and alert queues. Preserve existing incident and alert workflows.

## Default SLA targets
| Severity | First response | Resolution |
|---|---:|---:|
| P1 Critical | 15 minutes | 4 hours |
| P2 High | 1 hour | 8 hours |
| P3 Medium | 4 hours | 48 hours |
| P4 Low | 8 hours | 5 days |

These are starter defaults, not a compliance claim. Workspace owners, admins and security leads can tune each severity target. Every policy change is audited.

## Metrics
- Open items across incidents and alerts.
- Unacknowledged items.
- First-response target breaches.
- Resolution target breaches.
- Items due within the next hour.
- Per-item source, severity, state and due timestamps.

Acknowledgement is currently represented by leaving the initial `new` state. Resolution is represented by the existing terminal statuses. This is an operational approximation; a later phase can use explicit first-response timestamps and pause calendars.

## Security
- Policies are workspace-scoped with a composite primary key.
- RLS enabled; direct browser table access revoked.
- Read RPC checks authenticated membership and permits auditor read access.
- Policy mutation restricted to owner/admin/security_lead and written to workspace audit log.
- No external notifications or automated response actions are sent.

## Verification before merge
Apply all prerequisite workspace, incident and alert migrations before this migration. Verify the actual incident and alert schema, then test cross-tenant access, auditor read-only access, analyst policy mutation denial, governance role updates, invalid target bounds, empty queues, mixed alert/incident queues and audit events. Run full tests, typecheck, build and browser checks.
