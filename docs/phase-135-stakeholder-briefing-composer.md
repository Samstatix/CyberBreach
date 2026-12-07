# Phase 135 — Stakeholder Briefing Composer

## Goal

Teach learners to communicate a hypothetical security investigation clearly to different audiences without overstating what the evidence proves.

## Learner experience

The Guardian Perspective Lab now includes a Stakeholder Briefing panel with two audience modes:

### Technical team
- Scenario summary.
- Known facts.
- Source-labelled evidence timeline.
- Unresolved investigation questions.
- Claims not yet established.
- Evidence-led next steps.
- Reassessment threshold and next-update trigger.

### Leadership
- Concise status statement.
- Key known facts and unresolved claims.
- Current proportionate response.
- Escalation trigger.
- Next-update condition.

Both modes provide a preview and clipboard copy with a manual-copy fallback. Switching scenario or audience resets the copy status.

## Accuracy and communication boundaries

- Every briefing is labelled as a fictional training scenario.
- The current status explicitly avoids claiming a successful compromise or external disclosure unless the scenario evidence confirms it.
- Known facts and unestablished claims are kept separate.
- The update includes a proportionate response and a condition for reassessment.
- The next update is tied to new evidence or a clarified scope.

## Privacy and integrity

- Briefings are generated locally from fixed scenario data.
- No learner answers, free-text notes or personal profile data are included.
- No report is uploaded or stored.
- No scores, XP, achievements, leaderboard changes or Guardian standing are created.

## Tests

`scenarioBriefing.test.ts` verifies:
- Leadership output is concise and uncertainty-aware.
- Technical output includes the timeline, gaps and evidence-led actions.
- Both modes are labelled as fictional training examples.
- The two audience outputs are distinct and have the expected level of detail.

`pageGuide.test.ts` verifies CYRO offers a stakeholder briefing coaching action.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 134 is merged and deployed.

The Phase 135 implementation is authored in this branch and has not been deployed to production.
