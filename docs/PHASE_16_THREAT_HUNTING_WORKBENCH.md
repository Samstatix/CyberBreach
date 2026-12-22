# Phase 16 — Threat Hunting Workbench

## Goal

Provide a learner-facing, browser-based threat-hunting workflow: formulate a hypothesis, query synthetic evidence, inspect a timeline, map possible ATT&CK techniques cautiously and record an evidence-backed conclusion.

## Included

- Validated hunt query engine with AND-combined field filters and UTC time range.
- Deterministic event timeline, actor/asset/source counts and bounded result size.
- Hunt notebook validation for hypothesis, rationale, evidence references, findings, limitations and next steps.
- Curated ATT&CK technique reference cards with mapping caveats.
- Unit tests for query logic, validation, time ranges, limits, malformed evidence and notebook completeness.
- Learner-facing workspace with synthetic telemetry and JSON report export.

## Safety and interpretation

All events are fictional and browser-local. No production telemetry, external network scanning, credential testing, SIEM connection or response action is performed. ATT&CK mappings are analyst hypotheses, not proof of adversary behaviour. Notebook entries remain in page memory unless exported by the learner.

## Verification

Run focused tests, full `npm test`, `npm run typecheck` and `npm run build` against the exact PR head. Complete browser accessibility, usability and content review before merge.
