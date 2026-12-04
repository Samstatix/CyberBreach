# Phase 98 — Security Exception Governance

## Purpose
Provide a controlled, time-limited exception workflow for policies and internal controls. Each request records a policy reference, business justification, compensating controls, risk level and expiry.

## Lifecycle
`pending_approval` → `approved` or `rejected`; approved exceptions can become `revoked` or `expired`. Expiry is capped at 180 days. Expired approvals are transitioned and written to the workspace audit log when the register is read.

## Four-eyes control
Requests may be submitted by owner, admin, security lead or analyst. Only owner, admin or security lead can review or revoke. The requester cannot approve their own request. A mandatory review/revocation note is retained.

## Access controls
The register is workspace-scoped, RLS-enabled and has no direct browser table grants. Authenticated SECURITY DEFINER RPCs check workspace membership and role. Audit entries record request, approval/rejection, revocation and expiry.

## Boundaries
This module records policy exception governance. It does not automatically change technical policy enforcement, suppress alerts, bypass security controls or attest compliance. Exception expiry must be considered alongside the organisation's operational control owner.

## Deployment
Apply `202612040014_company_security_exception_governance.sql`, deploy the frontend, and run `034_company_security_exception_governance.sql` in staging.
