# Phase 82 — Tenant-Scoped Enterprise Asset Inventory

## Purpose
Add a governed inventory of the technology and information assets a company is responsible for protecting. This provides asset context for the Phase 79 risk register, Phase 80 evidence register and Phase 81 incident cases.

## Capabilities
- Register endpoints, servers, network devices, cloud services, applications, databases, identities, mobile devices, IoT and third-party services.
- Record environment, business criticality, data classification, accountable owner and a reference such as a CMDB ID or hostname.
- Track active, maintenance, retired and under-review lifecycle states.
- Link assets to risks, evidence records and incident cases within the same workspace.
- Keep an append-only asset activity timeline and workspace audit events.
- Provide auditor read-only access; owner, admin, security lead and analyst can create, update and link records.

## Security design
- Tenant-scoped tables with RLS enabled and direct browser table privileges revoked.
- Authenticated SECURITY DEFINER RPCs validate workspace membership and role.
- Composite foreign keys enforce same-workspace links to risks, evidence and incidents.
- No asset discovery, scanning, agent deployment, credential storage or network probing is performed.
- SQL verification and migration contract tests cover RLS, grants, roles and tenant links.

## Migration
Apply `202612030001_company_asset_inventory.sql` after company workspace, risk, evidence and incident migrations. Run `018_company_asset_inventory.sql` to inspect RLS and function privileges.

## Scope
This is a manually maintained inventory of asset metadata. It is not a CMDB synchronizer, vulnerability scanner or endpoint management service.
