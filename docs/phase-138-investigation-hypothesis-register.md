# Phase 138 — Investigation Hypothesis Register

## Goal

Teach learners to compare plausible explanations against available evidence without prematurely treating a hypothesis as a finding.

## Learner experience

Each of the three fictional Guardian scenarios contains three distinct hypotheses. Each entry presents:
- Supporting context already available in the scenario.
- A plausible alternative explanation.
- Evidence that could challenge the hypothesis.
- A next validation step bounded by authorisation and data minimisation.

Learners can mark each entry as reviewed during the current page session. Changing scenarios resets the markers.

## Integrity and safety

- Hypotheses are possibilities, not conclusions or incident findings.
- The register assigns no probability, confidence score, correctness label or ranking.
- Validation guidance stays within approved records, authorised owners and controlled staging.
- No live system is contacted and no probing instructions are provided.
- Review markers remain local component state and are not saved or sent to CYRO.
- No score, XP, achievement, leaderboard or Guardian standing changes.

## Debrief integration

The local Markdown scenario debrief includes all hypotheses, alternative explanations, disconfirming evidence and validation prompts. It does not include learner review markers.

## Tests

The investigation hypothesis tests verify scenario coverage, unique identifiers and complete uncertainty-aware entries.

The scenario debrief tests verify all register fields appear in the debrief.

The CYRO page-guide tests verify hypothesis-comparison coaching without declaring conclusions.

## Deployment

Frontend only. No database migration or Edge Function change is required. This phase stacks on Phase 137 and must be merged in dependency order.
