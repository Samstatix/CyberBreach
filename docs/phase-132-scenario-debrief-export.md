# Phase 132 — Scenario Debrief Export

## Goal

Give learners a portable, structured Markdown summary of the hypothetical scenario they are studying. The report brings together the known facts, unresolved claims, all three Guardian perspectives, evidence classifications, response trade-offs, balanced next steps and reflection prompt.

## Learner experience

The Guardian Perspective Lab now includes a Case Debrief panel:
- Builds a report for the currently selected scenario.
- Shows a preview before copying.
- Copies the Markdown report to the clipboard when browser permission is available.
- Provides a manual-copy preview if clipboard access is unavailable or denied.
- Resets the copy status when the learner switches scenarios.

## Report contents

1. Scenario title and short situation summary.
2. Known facts.
3. Claims that are not established.
4. AEGIS, VEX and NULL perspectives, including focus, first question, safe next step and possible blind spot.
5. Evidence classification statements and explanations.
6. Response options, their current evidence posture, rationale and reassessment threshold.
7. Balanced next steps.
8. Reflection prompt and a hypothetical-exercise disclaimer.

## Privacy and integrity

- The report is generated locally in the browser.
- It contains only the fixed scenario content.
- Learner answers, free-text notes, identity and personal profile data are not included.
- No report is uploaded or saved to the database.
- No score, XP, achievement, leaderboard change or Guardian standing is created.
- The export is a learning summary, not an incident report for a real system.

## Tests

`guardianScenarioDebrief.test.ts` verifies that the report contains all relevant scenario sections, labels evidence categories, includes response reassessment conditions, is distinct per scenario and carries a hypothetical/privacy disclaimer.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 131 is merged and deployed.

The Phase 132 implementation is authored in this branch and has not been deployed to production.
