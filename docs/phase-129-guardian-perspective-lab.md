# Phase 129 — Guardian Perspective Lab

## Goal

Let every learner compare the Sentinel, Phantom and Rogue ways of approaching the same hypothetical security situation. The exercise teaches evidence-led reasoning and trade-off awareness without treating any faction as a hero or villain, assigning a score or changing the learner's identity.

## Scenarios

The lab contains three safe, fictional scenarios:

1. **Unusual authentication activity** — failed sign-ins increase after a routine login configuration change, with no confirmed account takeover.
2. **A public test endpoint** — a staging route is reachable externally and returns environment/version metadata, with no observed credentials or customer records.
3. **An unexpected data export** — a scheduled synchronisation produces an unusually large export, with no confirmed external sharing.

Each scenario explicitly separates:
- What is known from the available facts.
- What is not established and must not be assumed.
- How each Guardian interprets the same evidence.
- A safe next step and a possible blind spot for each approach.
- A balanced evidence-led sequence and one learner reflection question.

## Guardian perspectives

- **AEGIS / Sentinel:** protect assets and people, preserve evidence, and choose proportionate defensive action.
- **VEX / Phantom:** challenge assumptions through authorised, scoped and reproducible testing.
- **NULL / Rogue:** map the timeline, distinguish observation from interpretation, and investigate unknowns safely.

The same situation is shown through all three perspectives. Learners can compare them side by side or focus on one. The balanced synthesis shows how useful elements from all three approaches can complement one another.

## Learner experience

The lab appears in the CYRO adaptive learning plan below the Guardian Mentor Lenses panel. Learners can:
- Switch among three hypothetical scenarios.
- Compare all three Guardian approaches or focus on one.
- Review the evidence, unknowns, first question, safe next step and blind spot.
- Read a balanced action sequence.
- Consider what new evidence would change their assessment.

A CYRO quick action also offers the same comparative coaching in conversation.

## Integrity and safety

- Scenarios are fictional and use defensive, non-operational descriptions.
- No live systems are scanned or contacted.
- The exercise does not instruct unauthorised access, exploitation or disruption.
- It does not assign scores, XP, achievements or leaderboard points.
- It does not change saved Guardian identity, seasonal faction membership, story canon or curriculum access.
- Scenario and lens selections are local UI state only; no new personal data is stored.
- Each scenario separates observed facts from unproven explanations.

## Tests

`guardianPerspectiveLab.test.ts` verifies:
- Scenario IDs are unique and the expected scenario set exists.
- Every scenario has all three canonical Guardian perspectives.
- Each perspective includes a focus, question, safe next step and blind spot.
- Known facts and unestablished assumptions remain separate.
- Every scenario has a balanced synthesis and reflection question.
- Unknown scenario IDs do not resolve to an invented scenario.

`pageGuide.test.ts` verifies the CYRO comparative coaching action is available on the adaptive learning plan.

## Deployment

No database migration or Edge Function change is required. Deploy the frontend after Phase 128 is merged and deployed.

The Phase 129 implementation is authored in this branch and has not been deployed to production.
