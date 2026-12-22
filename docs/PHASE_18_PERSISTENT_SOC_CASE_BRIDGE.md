# Phase 18 — Persistent SOC Case Bridge

## Objective
Connect the Phase 17 synthetic SOC Intelligence training workflow to the existing tenant-scoped Company Incident Management system. Do not create a parallel case-management platform: the existing company incident tables, evidence register, event timeline, audit log, and workspace role model remain authoritative.

## User flow
1. Analyst builds and validates a Phase 17 practice bundle.
2. Authenticated analyst selects a workspace where their role is owner, admin, security_lead, or analyst.
3. The server validates the practice bundle and creates a company incident plus its full intelligence payload in one database transaction.
4. The incident timeline and workspace audit log record the import source, source case ID, correlation cluster and alert count.
5. The new incident is visible in the existing Company Incident Management route. Authorized auditors can retrieve the structured intelligence payload through a read-only RPC.

## Security
- RLS enabled on the intelligence payload table; direct table access revoked from public, anon and authenticated roles.
- All access mediated through SECURITY DEFINER RPCs with fixed search_path and explicit auth.uid() workspace membership checks.
- Import is limited to owner/admin/security_lead/analyst; read allows auditor.
- Payload must be a practice-only schema v1 object, bounded to 64 KiB, with a valid graph, alert references and evidence requests.
- Workspace + source case ID is unique; repeated imports return the existing incident rather than duplicating it.
- No service-role key in browser code. No external connector, production telemetry, or automated response action is invoked.

## Verification
Run the Phase 18 migration security tests, full web test suite, typecheck and production build. Apply the migration to a disposable Supabase project and verify owner/analyst/auditor/outsider access, duplicate imports, payload-size rejection, and incident timeline/audit-log entries before deployment.
