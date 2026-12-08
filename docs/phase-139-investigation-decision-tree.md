# Phase 139 — Investigation Decision Tree

## Goal
Extend the Guardian Perspective Lab with a guided, scenario-specific sequence of investigation decisions.

## Learner experience
- Three decision steps for each of the three fictional scenarios.
- Three possible choices per step.
- Each choice explains why it matters, its trade-off, the next evidence to seek and a follow-up question.
- Learners can move backward, continue after choosing, or reset the exercise.
- Progress markers show only which decisions have been reviewed.

## Boundaries
- Choices are not scored and there is no single universally correct response.
- The exercise does not contact or probe live systems.
- Guidance stays within authorised records, approved scope, service owners and controlled staging.
- Choices are held only in component state and reset when the scenario changes.
- No learner answers are saved or sent to CYRO.
- No XP, achievements, leaderboard or Guardian identity changes.

## Integration
- Appears in the Guardian Perspective Lab after the hypothesis register.
- No database, Edge Function or account-schema change.
- Automated tests cover scenario completeness, option structure, distinct paths and the absence of scoring fields.

## Deployment
Frontend-only. Stacked on Phase 138; merge and deploy in dependency order.
