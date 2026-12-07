# Phase 118 — Team Operations and Cooperative Missions

## Purpose

Teach the coordination patterns used in defensive incident response through a role-based synthetic tabletop.

## Scenario: The Signal at the Edge

Learners work through three linked roles:
- **Incident Commander:** scope the incident, set priorities and authorise proportionate response.
- **Threat Analyst:** correlate identity, DNS and endpoint signals; distinguish indicators from conclusions.
- **Evidence Custodian:** preserve records, document provenance and maintain an auditable handoff.

Each role has a task, response options, feedback and a handoff to the next role. All three role decisions must be correct for the debrief to show full coverage.

## Learner experience

- Add the `/team-operations` page and navigation item.
- Learners complete each role task and can reconsider a response.
- The debrief shows which responsibilities have been completed.
- Task records are validated and saved in browser local storage under separate guest and authenticated-account keys; they do not sync across devices.

## Scope boundary

This phase is a **single-player tabletop simulation**, not live multiplayer. It does not create teams, invite users, synchronize actions across accounts or claim that multiple people collaborated. Browser-local decisions are isolated between signed-in accounts. All scenario content is synthetic. No XP or competitive score is awarded. No database migration or external service is introduced.

## Validation

Unit tests cover role coverage, correct and incorrect task completion, invalid restored records and answer reconsideration. CYRO route tests verify the single-player tabletop guidance. CI must pass before merge.
