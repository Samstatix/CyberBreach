# Phase 91 — SOAR Playbook Framework

## Overview
Phase 91 introduces a governed response playbook library and a request queue tied to SOC alerts. It defines a small allow-list of internal CyberBreach workflow actions and stores an immutable snapshot of the selected playbook when a run is requested.

## Supported step definitions
- `assign_alert`: assign an alert to a workspace member.
- `set_alert_status`: set an alert to an approved SOC status.
- `add_triage_note`: append an analyst note.
- `create_incident`: convert or link an alert into the incident workflow.

Playbooks contain 1–10 steps, are limited to a workspace, and can require approval. Arbitrary scripts, shell commands, network requests, external webhooks and endpoint commands are not supported.

## Run requests
An analyst or governance member can request a playbook for an alert in the same workspace. The alert category must match and its severity must meet the playbook threshold. The request snapshots the steps and enters `pending_approval`; this phase does not execute steps. Phase 92 adds independent approval and controlled execution.

## Security
Playbooks and run records are tenant-scoped, RLS-enabled and inaccessible through direct browser table grants. Only owner, admin and security lead can create or enable/disable playbooks. Run requests are restricted to operational workspace roles and are written to the alert timeline and workspace audit log.

## Deployment
Apply `202612040007_company_soar_playbook_framework.sql` and run `027_company_soar_playbook_framework.sql` in staging.
