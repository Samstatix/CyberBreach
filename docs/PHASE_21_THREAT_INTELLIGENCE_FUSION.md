# Phase 21 — Threat Intelligence Fusion Center

## Purpose
Add a governed analysis layer to the existing tenant-scoped IOC library and exact event sightings. This is not a feed aggregator and does not perform automatic threat-actor attribution.

## Reuses
- company_workspace_threat_indicators
- company_workspace_threat_matches
- Existing normalized security events and SOC alerts
- Existing workspace membership and audit log

## New capability
A workspace-scoped assessment per indicator can record:
- Analyst-supplied actor label and campaign label.
- MITRE ATT&CK technique IDs (syntax-validated).
- Assessment state: unverified, under review, verified, rejected.
- Attribution confidence from 0–100.
- Human-written rationale and assessor/time.

Verified assessments require a meaningful rationale. Technique mapping is not proof of actor attribution. An IOC match remains an investigative lead, not evidence that a host is compromised.

## Overview
The fusion overview returns active/expired indicator counts, total and 24-hour sightings, unassessed indicators, verified assessments, indicator-type counts, latest 30 sightings and current assessments.

## Security
- Assessment table has RLS enabled and direct browser table privileges revoked.
- All reads use an authenticated membership-checked RPC.
- Analyst and governance roles may submit assessments; auditor is read-only.
- Every assessment save is written to the workspace audit log.
- Every query is explicitly workspace-scoped.
- No remote feed polling, external enrichment, sandboxing, automatic attribution or containment is introduced.

## Validation
- ATT&CK IDs must match T0000 or T0000.000 syntax.
- At most 20 technique IDs per assessment.
- Confidence is bounded to 0–100.
- Verified assessments require a rationale of at least 10 characters.
- Only indicators belonging to the selected workspace can be assessed.

## Follow-on
A future phase can add a curated, versioned ATT&CK reference catalogue and externally sourced intelligence ingestion with source licensing, provenance, feed-health and deduplication controls. Do not treat arbitrary actor names or technique IDs as authoritative without source provenance.
