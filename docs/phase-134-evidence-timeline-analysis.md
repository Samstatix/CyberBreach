# Phase 134 — Evidence Timeline & Gap Analysis

## Goal

Help learners understand the order and provenance of evidence in the three fictional security scenarios. The timeline separates directly observed events, reported statements and analyst inferences, while highlighting questions that remain unresolved.

## Learner experience

The Guardian Perspective Lab now includes a source-labelled timeline for each scenario:
- Five ordered entries per scenario.
- Recorded time label, event description and source.
- Confidence/provenance label: Observed, Reported or Inferred.
- Filters for all records or one provenance category.
- A separate investigation-gaps list.

The timeline note clarifies that a report timestamp is not necessarily the time the underlying event began.

## Scenario timelines

- Authentication anomaly: configuration release, failed sign-in increase, alert, analyst hypothesis and initial session review.
- Public test endpoint: deployment, external reachability, metadata response, analyst hypothesis and owner statement.
- Unexpected data export: scheduled job, unusual volume, alert, analyst hypothesis and workspace owner statement.

The exact sequence and time labels are fictional teaching data, not real incident timestamps.

## Debrief integration

The Markdown debrief export now includes the full timeline and investigation gaps so learners can preserve the provenance context alongside the scenario facts, Guardian perspectives, evidence classifications and response trade-offs.

## Tests

`guardianPerspectiveLab.test.ts` verifies:
- Five ordered entries for every scenario.
- Valid time labels and non-empty source descriptions.
- Observed, reported and inferred provenance categories.
- At least three investigation gaps per scenario.

`guardianScenarioDebrief.test.ts` verifies the exported report contains every timeline event and investigation gap.

## Integrity and safety

- No live systems are contacted or modified.
- All events and times are hypothetical.
- The timeline does not infer a breach or assign blame.
- No scores, XP, achievements, leaderboard changes or profile records are created.
- Filters are local UI state only.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 133 is merged and deployed.

The Phase 134 implementation is authored in this branch and has not been deployed to production.
