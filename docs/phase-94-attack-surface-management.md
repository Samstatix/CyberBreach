# Phase 94 — Attack Surface Management

## Overview
Phase 94 adds a curated inventory of externally reachable domains, IPs, URLs, cloud resources, external services and certificates. Records can be linked to existing workspace assets and assigned risk, ownership, evidence and review status.

## Workflow
1. Analyst or governance user records an exposure from a validated inventory, approved assessment or external report.
2. The system validates exposure type, URL/IP formats, port range and workspace ownership.
3. Re-observations update the existing normalized record and last-observed timestamp.
4. Risk score 90+ on a public-facing exposure creates a P1 SOC review alert.
5. Analysts review the exposure as open, reviewing, accepted, remediated or false-positive.

## Security and boundaries
Records are workspace-scoped, RLS-enabled and unavailable through direct browser table grants. Management uses role-checked RPCs. This phase is a curated inventory; it does not scan, probe, enumerate DNS, fingerprint services or test public systems.

## Deployment
Apply `202612040010_company_attack_surface_management.sql` and run `030_company_attack_surface_management.sql` in staging.
