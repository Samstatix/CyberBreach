# Phase 136 — Evidence Corroboration Workbench

## Goal

Help learners evaluate what an evidence source can support, what it cannot prove and which independent records or observations could corroborate it. The workbench teaches source provenance without inventing a numeric confidence score.

## Learner experience

The Guardian Perspective Lab now includes four evidence-source notes for each scenario. Each note shows:
- Source name.
- Provenance type: system record, direct observation, reported statement or analyst inference.
- What the source supports.
- What the source does not prove.
- A practical corroboration check.

Learners can mark a source note as read during the current page session. The read marker is a navigation aid only; it does not certify the source or claim.

## Scenario coverage

- Authentication anomaly: release/configuration record, authentication monitoring, identity-provider session review and release-owner statement.
- Public test endpoint: captured response, external reachability check, deployment/access-control record and route-owner statement.
- Unexpected export: scheduled job history, export-volume metrics, destination/access audit records and workspace-owner statement.

## Debrief integration

The Markdown case debrief includes each evidence source, its provenance, limitations and corroboration check.

## Integrity and privacy

- No numeric source confidence or evidence score is assigned.
- A system record is not treated as proof beyond its scope.
- Reported statements remain distinct from direct observations.
- Analyst hypotheses remain distinct from verified facts.
- Read markers exist only in component state and reset when the learner changes scenarios.
- No learner answers or read markers are sent to CYRO or stored in a profile.
- No score, XP, achievement, leaderboard or Guardian standing is changed.

## Tests

`guardianPerspectiveLab.test.ts` verifies that every scenario includes four source notes with valid provenance, support, limitation and corroboration text, and no numeric confidence property.

`guardianScenarioDebrief.test.ts` verifies source names and corroboration checks are included in the exported debrief.

`pageGuide.test.ts` verifies CYRO exposes evidence-source quality coaching.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 135 is merged and deployed.

The Phase 136 implementation is authored in this branch and has not been deployed to production.
