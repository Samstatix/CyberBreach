# Phase 8.4 — Investigation Intelligence & Correlation Engine

## Delivered
- Deterministic entity graph for actors, assets and source events.
- Direct actor-to-asset relationships linked to the exact source event ID.
- Temporal associations between adjacent events sharing an actor or asset within a configurable window (default 15 minutes).
- Evidence relationship view in the Advanced Investigation Workspace.
- Explicit distinction between directly observed record fields and temporal associations.

## Analytical guardrails
- Temporal proximity is not causation, attribution, compromise or intent.
- No risk score or automated incident verdict is produced.
- Correlations retain the supporting event IDs so analysts can inspect original records.
- Window is bounded to 0–1440 minutes; graph input is capped at 1,000 events to bound work.
- The current model uses the existing synthetic actor and asset fields. It does not infer IP, session, process or identity equivalence absent explicit normalised fields.

## Verification
Tests cover direct evidence links, entity counts, bounded time-window associations, zero-window behavior, duplicate identifiers and graph-size limits.
