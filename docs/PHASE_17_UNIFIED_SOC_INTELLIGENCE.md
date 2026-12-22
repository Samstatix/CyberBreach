# Phase 17 — Unified SOC Intelligence

## Goal

Connect synthetic SOC alerts into an explainable investigation graph and exportable analyst case bundle. This is a shared investigation view over the alert-correlation engine, not a production SIEM.

## Included

- Entity graph nodes for alerts, actors, assets and telemetry sources.
- Pairwise relationship edges reused from the alert correlation engine.
- Selected-cluster filtering and explicit transitive-correlation caveats.
- Evidence-request checklist with source, question and purpose.
- Analyst assessment, alternative explanations and calibrated conclusion.
- Validated JSON case bundle containing source alert IDs, graph, caveats and evidence requests.
- Unit tests for graph construction, invalid clusters, case validation and evidence-request integrity.
- Dedicated route `/labs/soc-intelligence`.
- Phase 16 threat-hunting page receives its own `/labs/threat-hunting-workbench` route so it no longer shadows the pre-existing `/labs/threat-hunting` module.

## Safety and interpretation

All alerts are fictional. The graph is built only from supplied metadata and deterministic time-window correlation. Shared entities and transitive links are leads, not proof of common cause. No external data, production SIEM, endpoint connector, automated containment or real response action is used.

## Verification

Run focused SOC intelligence tests, full `npm test`, `npm run typecheck` and `npm run build` against the exact PR head. Complete browser accessibility and analyst workflow review before merge.
