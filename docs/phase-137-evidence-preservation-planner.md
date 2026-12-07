# Phase 137 — Evidence Preservation Planner

## Goal

Teach learners to plan how evidence should be preserved before operational changes are made. The planner distinguishes a checklist for consideration from proof that any evidence was actually collected or preserved.

## Learner experience

Each scenario includes four tailored preservation-planning steps covering:
- Original records and approved evidence storage.
- Collection time window, timezone, systems and method.
- Relevant configuration, manifest, destination or audit records.
- Collector identity, access restrictions, integrity metadata and handoff notes.

Each step includes why it matters and a scenario-specific caution. Learners can mark a step as reviewed during the current page session.

## Scenario-specific emphasis

- Authentication anomaly: authentication/alert records, deployment configuration, session review scope and release-owner context.
- Public test endpoint: exact observed response, request context, deployment/access-control configuration and authorised test boundary.
- Unexpected data export: job history, run manifest, volume metrics, destination/access audit and service identity.

## Integrity and privacy

- A reviewed checkbox means only that the learner read the planning note.
- It does not claim that evidence was collected, preserved, hashed or placed under chain of custody.
- Hashing an exported copy can support later integrity checks but does not prove source authenticity, completeness or authorisation.
- Preserve original records through approved procedures; do not edit source logs.
- Minimise unnecessary copying of personal or sensitive data.
- Read markers remain local to component state and reset when the scenario changes.
- No score, XP, achievement, leaderboard or Guardian standing is changed.

## Debrief integration

The Markdown scenario debrief includes the preservation plan, rationale and cautions.

## Tests

`guardianPerspectiveLab.test.ts` verifies every scenario has four unique preservation steps with non-empty rationale and caution text.

`guardianScenarioDebrief.test.ts` verifies the export contains the preservation plan.

`pageGuide.test.ts` verifies CYRO offers evidence-preservation planning guidance and distinguishes a plan from completed collection.

## Deployment

No database migration or Edge Function change is required. Frontend only, after Phase 136 is merged and deployed.

The Phase 137 implementation is authored in this branch and has not been deployed to production.
