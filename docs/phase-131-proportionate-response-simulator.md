# Phase 131 — Proportionate Response Simulator

## Goal

Help learners reason about whether a proposed response is proportionate to the evidence currently available. The simulator adds a decision layer after the Guardian Perspective Lab and evidence-classification exercise.

## Learner experience

For each of the three hypothetical scenarios, the learner can examine three response choices:
- A proportionate response for the current evidence.
- A potentially premature or overbroad response.
- An insufficiently protective response.

Selecting an option reveals:
- Why the response fits or does not fit the evidence currently available.
- The operational or safety trade-off.
- What additional evidence could justify reassessing the decision.

Changing scenarios resets the selected response. Learners can reset the current selection at any time.

## Decision principles

- Authentication anomalies: preserve logs, scope affected accounts and verify the configuration before broad lockouts; strengthen containment if credible compromise evidence appears.
- Public staging endpoint: confirm ownership and written scope before testing; apply a targeted restriction if exposure is unintended.
- Unexpected data export: preserve audit evidence, identify the data and destination, and pause only the affected job if ongoing exposure is supported.

The exercise deliberately explains that proportionality depends on evidence and context. It does not treat a scenario label as a universal operational rule.

## Integrity and safety

- All examples remain hypothetical and defensive.
- The simulator does not contact, scan or modify real systems.
- It does not provide unauthorised testing instructions.
- No score, XP, achievement, leaderboard point or Guardian standing is produced.
- Selections remain in component state and are not stored or sent to CYRO.
- No identity, seasonal membership, story canon or curriculum access is changed.

## Tests

`guardianPerspectiveLab.test.ts` verifies that every scenario contains one proportionate, one premature and one insufficient response, with a rationale and evidence threshold for reassessment.

`pageGuide.test.ts` verifies that CYRO exposes a response-proportionality coaching action on the adaptive learning plan.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 130 is merged and deployed.

The Phase 131 implementation is authored in this branch and has not been deployed to production.
