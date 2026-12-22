# Phase 15 — Detection Engineering Studio

## Goal

Give learners a browser-first workflow to create a constrained detection hypothesis, validate it, test it against synthetic telemetry and review the evidence behind each match.

## Included

- Improve detection evaluation input validation for duplicate IDs, missing event fields, invalid timestamps and oversized event collections.
- Test coverage for rule validation, matching, thresholds, windows, duplicate evidence and input limits.
- Learner-facing `/labs/detection-engineering` page.
- Constrained rule builder supporting one or two AND-combined equals/contains conditions over actor, asset, action, outcome and source fields.
- Configurable threshold, time window and grouping by actor or asset.
- Local evaluation against a fixed synthetic dataset.
- Starter detection library with visible rationales and limitations.
- Exportable JSON practice report.
- Link from the original evidence lab library.

## Safety and truthfulness

The rule editor does not execute user-supplied code, shell commands, regular expressions or queries against external systems. Rules run only against fixed fictional browser data. No SIEM/EDR connector, production rule deployment, alert delivery, containment action, certification claim or competitive XP is included. A match is an investigation lead, not proof of malicious activity.

## Verification

Run focused detection tests, full `npm test`, `npm run typecheck` and `npm run build` against the exact PR head. Browser accessibility, usability and false-positive content review are required before merge.
