# Phase 119 — The Breach: Final Campaign

## Purpose

Provide a final, multi-stage defensive capstone that asks learners to combine incident triage, evidence handling, containment and executive communication.

## Four stages

1. **Scope and triage** — open a scoped investigation without assuming cause or attribution.
2. **Preserve and correlate** — maintain provenance and corroborate identity, endpoint and witness records.
3. **Contain and recover** — use approved, proportionate containment based on verified scope.
4. **Report and learn** — distinguish confirmed facts, assessment, uncertainty, impact and accountable next steps.

Each stage uses fictional evidence and a decision check. Later stages unlock only after the previous stage has an evidence-aligned response. Learners can retry an incorrect response.

## Executive brief

After all four stages are verified, the page generates a plain-text training brief from the learner's recorded decisions and optional notes. The report explicitly states that the scenario is fictional and that root cause, impact beyond supplied facts and attribution remain unconfirmed.

## Data and safety

- Scenario content is synthetic and fixed.
- Optional report notes remain in page state; validated stage decisions are saved in browser local storage under separate guest and authenticated-account keys, without cross-device sync.
- No real system, account or organisation is contacted.
- No XP, CTF score, certification or professional qualification is awarded.
- No new database table, migration or external service is introduced.

## Validation

Tests cover stage ordering, sequential completion, incorrect answers, out-of-order restored records, account/guest storage isolation, transparent report content and note length limits. CYRO route tests cover final-campaign coaching and evidence integrity. CI must pass before merge.
