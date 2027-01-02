# Phase 92 — SOAR Approval and Controlled Execution

## Overview
Phase 92 adds a four-eyes approval gate and transactional execution for Phase 91 response playbooks. A user cannot approve their own request. Only the independent approver may execute the approved run.

## Approval lifecycle
1. Analyst requests a playbook run against a same-workspace alert.
2. Owner, admin or security lead reviews the request with a mandatory note.
3. Requester cannot approve or reject their own run.
4. The reviewer approves or rejects; decision and note are written to the run history, alert timeline and audit log.
5. Only the approving reviewer can execute an approved run.

## Execution model
Execution revalidates the immutable step snapshot and runs in one database transaction. Supported actions are strictly limited to:
- Assign alert to a current workspace member.
- Change alert status.
- Append a triage note.
- Convert the alert to an incident.

Any invalid step or failed operation aborts the transaction. There are no shell commands, external webhooks, vendor API calls, endpoint isolation commands or arbitrary scripts. Repeated execution is blocked by run status and row locking.

## Security
Approval and execution require owner, admin or security lead. The requester and approver must be different users. Only the approver can execute. Run event history is tenant-scoped, RLS-enabled and inaccessible through direct browser table grants. Execution is auditable and atomic.

## Deployment
Apply `202612040008_company_soar_approval_execution.sql` after Phase 91, then run `028_company_soar_approval_execution.sql` in staging.
