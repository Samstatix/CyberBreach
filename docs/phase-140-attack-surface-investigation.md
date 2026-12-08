# Phase 140 — Attack Surface Investigation Simulator

## Goal
Teach defensive asset-context review through a fictional inventory without performing live discovery or scanning.

## Learner experience
- Four scenario-specific fictional asset records for each Guardian investigation.
- Owner, scope, observed exposure, available evidence and unresolved questions for each record.
- Three possible review actions with reasoning and an authorised next step.
- All / To review / Reviewed filters and a local review counter.
- Learners can revisit assets and change their decisions.

## Safety and integrity
- The inventory is authored training data, not discovered infrastructure.
- No network requests, scanning, probing or exploit activity.
- Review actions require owner confirmation, approved scope and evidence minimisation.
- A review marker does not certify ownership, exposure or remediation.
- State remains in component memory and resets on scenario change.
- No XP, score, achievement, leaderboard, profile or Guardian identity changes.

## Integration
- Appears in the Guardian Perspective Lab after the decision tree.
- Frontend only; no database migration or Edge Function changes.
- Tests cover inventory completeness, scenario-specific content and safe boundaries.

## Deployment
Stacked on Phase 139; merge and deploy in dependency order.
