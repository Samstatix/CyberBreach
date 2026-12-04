# Phase 84 — SOC Alert Management

## Purpose
Provide a tenant-scoped security operations alert queue that accepts analyst-entered or trusted integration-fed alerts, supports triage and assignment, preserves an event history and can escalate a confirmed alert into the existing incident workflow.

## Capabilities
- Register alert records with generated alert keys, source, category, severity, detection rule, description, observation time and optional asset association.
- Assign alerts to workspace members.
- Track new, triage, investigating, contained, resolved and false-positive states.
- Require a triage note for every update.
- Escalate an alert into a linked Phase 81 incident without duplicating the incident process.
- Display event history and workspace audit events.
- Auditor read-only; owner, admin, security lead and analyst can write.

## Security and scope
Tenant-scoped RLS tables, revoked direct browser privileges, authenticated SECURITY DEFINER RPCs and composite workspace foreign keys. This is an alert intake and triage workflow; it does not collect endpoint telemetry, inspect network traffic or run detection agents. SIEM/EDR source values are labels for manually recorded or future integration-fed records, not active integrations.

## Migration
Apply `202612030003_company_soc_alert_management.sql` after Phase 83. Run `020_company_soc_alert_management.sql` for privilege and RLS verification.
