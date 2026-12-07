# Phase 130 — Evidence Classification Workshop

## Goal

Give learners a short, interactive way to practise separating directly observed facts from plausible explanations and claims that are not yet established. The exercise is built on the same fictional scenarios used in the Guardian Perspective Lab.

## Learner experience

For each scenario, the learner classifies three statements as:
- **Observed fact** — directly supported by the scenario record.
- **Inference** — a possible explanation that needs further evidence.
- **Not established** — a claim that the available scenario evidence does not support.

Feedback appears immediately after a selection and explains why the classification fits. Learners can change their answer or reset all choices. Changing the selected scenario resets the current exercise answers.

## Scenario examples

- Authentication: the increase in failed sign-ins is observed; the configuration change causing it is an inference; a successful account takeover is not established.
- Public test endpoint: the returned metadata is observed; a deployment setting causing public exposure is an inference; public access to customer records is not established.
- Unexpected export: the larger scheduled export is observed; a changed sync rule is an inference; external disclosure is not established.

## Integrity and privacy

- This is a formative learning check, not a scored assessment.
- No score, XP, achievement, leaderboard change or Guardian standing is produced.
- Answers exist only in component state for the current page session.
- Choices are not sent to CYRO, written to a profile or stored in a database.
- No live systems are contacted; all examples are hypothetical.
- Feedback reinforces evidence boundaries and does not declare a security incident without support.

## Tests

`guardianPerspectiveLab.test.ts` verifies:
- Each scenario includes one observed, one inference and one not-established statement.
- Each statement includes an explanation.
- The classification helper returns the expected result for correct and incorrect choices.
- An unanswered statement returns no feedback.
- Scenario coverage and Guardian perspective data remain complete.

## Deployment

No database migration or Edge Function change is required. Deploy the frontend after Phase 129 is merged and deployed.

The Phase 130 implementation is authored in this branch and has not been deployed to production.
