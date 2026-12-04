# Phase 96 — Threat Hunting Workbench

## Overview
Phase 96 adds a bounded search and investigation interface over normalized security events. Analysts can filter by severity, exact event type, asset tag, occurrence time and text across event title, description, event type and external identifier.

## Search controls
- Severity: P1, P2, P3, P4 or informational.
- Exact event type.
- Asset-tag substring.
- Text query.
- Optional time range, capped at 90 days.
- Pagination: 1–100 records per request and offset capped at 10,000.

## Security
Search runs server-side through an authenticated SECURITY DEFINER RPC that checks workspace membership and role. Every query is scoped to the requested workspace. Payloads are returned only to authorized workspace members. No arbitrary SQL or user-defined query language is accepted.

## Boundaries
This phase provides event search and triage context. It does not run live hunts on endpoints, execute queries against vendor APIs, or perform active scans.

## Deployment
Apply `202612040012_company_threat_hunting_workbench.sql` and run `032_company_threat_hunting_workbench.sql` in staging.
