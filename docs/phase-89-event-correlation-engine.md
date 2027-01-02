# Phase 89 — Event Correlation Engine

## Overview
Phase 89 correlates multiple normalized events for the same endpoint/asset within a bounded time window. It identifies repeated or distributed activity that may not be meaningful as a single event.

## Rule model
- Exact event-type allow-list (1–10 values).
- Canonical severity allow-list.
- Minimum event count (2–100).
- Time window (1–60 minutes).
- Minimum distinct source count (1–20).
- Alert category and severity assigned by the rule.

A rule requires a non-empty asset tag and all matching events must share the same workspace, asset tag, event-type set, severity set and fixed UTC time bucket. Correlation uses fixed, non-overlapping time buckets rather than a sliding window.

## Lifecycle
1. Governance roles configure a correlation rule.
2. Each newly inserted event is evaluated against enabled rules.
3. The engine counts matching events and distinct source IDs in the same asset/time bucket.
4. Once the threshold is met, one SOC alert is generated for that rule, asset and time bucket.
5. A unique constraint prevents repeated alerts for subsequent events in that same bucket.

## Security and boundaries
Correlation rules and match records are tenant-scoped, RLS-enabled and unavailable through direct browser table grants. Rule management is limited to owner, admin and security lead. The evaluator is trigger-only and makes no external network calls.

This phase provides deterministic event-count correlation. It is not a sliding-window stream processor, graph correlation engine, behavioral baseline or anomaly detector.

## Deployment
Apply `202612040005_company_event_correlation_engine.sql` and run `025_company_event_correlation_engine.sql` in staging.
