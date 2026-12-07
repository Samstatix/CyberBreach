# Phase 133 — Branching Scenario Outcomes

## Goal

Show learners how a response choice can lead to different plausible evidence and operational consequences. The follow-up is a fictional learning branch, not a prediction of what would happen in a real environment.

## Learner experience

After selecting one of the response options in the Proportionate Response Simulator, the learner sees:
- A clearly labelled fictional next beat.
- New evidence revealed in that branch.
- A next question that follows from the new evidence.

Changing the selected response changes the branch. Resetting the response choice clears the current branch. Changing the main scenario resets the selected response as before.

## Branch design

Each of the three scenarios has three response branches:
- **Proportionate:** shows how evidence-led scoping and targeted action can clarify the situation.
- **Premature:** shows possible operational cost from acting too broadly or outside an authorised scope.
- **Insufficient:** shows how dismissing an unresolved signal can leave important uncertainty or exposure unexamined.

Branches do not claim that a breach occurred. New evidence remains explicitly bounded by the fictional scenario.

## Integrity and safety

- All outcomes are fictional and clearly labelled as simulation.
- No live systems are contacted or changed.
- The exercise does not reward, punish or score the learner.
- No XP, achievement, leaderboard or Guardian standing is changed.
- No personal decision is saved or sent to CYRO.
- A different evidence picture can change whether an action is proportionate.

## Tests

`guardianPerspectiveLab.test.ts` verifies every response option has a simulated outcome, new evidence and a next question.

`pageGuide.test.ts` verifies CYRO offers a fictional branch coaching action and instructs it to label outcomes as simulations, not predictions.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 132 is merged and deployed.

The Phase 133 implementation is authored in this branch and has not been deployed to production.
