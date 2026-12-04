# Phase 95 — SOC Analytics

## Overview
Phase 95 adds a tenant-scoped operational analytics endpoint for the Company SOC. It aggregates current alert backlog, critical alerts, recent event and alert volumes, mean time to resolution, event trends, source distribution and the most active assets.

## Metrics
- Open alerts exclude resolved and false-positive states.
- Critical alerts count open P1 records.
- Event volume uses received timestamps for the previous 24 hours.
- Alert volume covers the previous seven days.
- Mean time to resolution averages created-to-resolved duration for resolved alerts.
- Event trend covers the previous 14 calendar days.
- Top assets cover the previous 30 days and are capped at 10.

## Security
Analytics are calculated server-side through a SECURITY DEFINER RPC that verifies the authenticated workspace membership and role. No direct table access is granted.

## Deployment
Apply `202612040011_company_soc_analytics.sql` and run `031_company_soc_analytics.sql` in staging.
