# Phase 14 — Alert Correlation and Triage

## Goal

Add an explainable alert correlation layer that helps a learner group related synthetic SOC alerts without pretending that proximity proves a shared incident.

## Included

- Pairwise correlation by shared asset or shared non-null actor within a configurable time window.
- Connected-component grouping with pairwise relationship explanations retained.
- Uncorrelated alert queue.
- Learner-facing `/labs/alert-correlation` workspace with a configurable time window, synthetic alert queue, cluster details, pairwise evidence links and analyst validation checklist.
- Navigation link from the original evidence lab library.
- Transparent, bounded priority heuristic using supplied severity, confidence, source diversity and rule diversity.
- Explicit caveats for transitive links, unvalidated metadata and heuristic scores.
- Unit tests for shared entities, time windows, null actors, transitive components, priority bounds and malformed input.

## Safety and interpretation

All records are synthetic. Correlation groups are investigation leads, not incident verdicts. The score is not a calibrated risk probability. The engine does not contact SIEM, EDR, identity, network or production systems and performs no containment action.

## Verification

Run `npm run typecheck`, `npm test`, `npm run security:test` and `npm run build` against the exact PR head before merge.
