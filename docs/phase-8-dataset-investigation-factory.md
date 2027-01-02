# Phase 8 — Dataset-to-investigation factory

This release implements a deterministic synthetic-only pipeline, not external dataset ingestion.

- Input: `data/datasets/synthetic-investigations.json`, three independently authored cases, each with multiple event sources, four evidence checks and an analyst report.
- Compile: `node scripts/build-dataset-investigations.mjs` validates the input shape, unique IDs, timestamps, filenames, question matching rules and ambiguous time ties. It emits browser-ready JSONL text, SHA-256 checksums and reproducible expected answers with supporting event citations.
- Verify: `node --test scripts/build-dataset-investigations.test.mjs` and `node scripts/build-dataset-investigations.mjs --check`. Golden answers are independently specified in the regression test.
- Preview: open the existing Investigation Lab Library at /labs/original-evidence and expand Dataset Investigation Practice. Evidence is downloadable; learners can check answers, reveal explanations, export a report or reset. Session-only state is separate from the existing original lab account-sync feature.
- Classification: three candidate investigations, zero independently approved or scored labs. Browser answers are visible in the bundle and must never be used for competitive scoring. Report rubric is for self-review; no automated report grade.
- Scope: the factory only accepts the synthetic fixture format. The origin field is a declaration, not proof of provenance; maintainers must review all fixture additions. No third-party files, external requests, active payloads, or real personal data are included. External intake still requires the Phase 6 rights, privacy, security, and integrity gates and a separate approved transformation implementation.
- Next: independent case QA, richer mixed-format artifacts and review tooling, then a staged release with proper server-side scoring if needed.
