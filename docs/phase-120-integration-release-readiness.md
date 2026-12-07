# Phase 120 — CyberBreach Integration & Release Readiness

## Objective

Bring the Phase 112–119 learning experiences together through one reliable navigation and orientation layer, then verify that the combined application type-checks, passes its tests and builds for production.

## Command Center

The authenticated workspace exposes a dedicated `/command-center` route. It provides a single entry point to:

- The Living Story Chronicle
- The evidence-gated Field Campaign
- The synthetic Investigation Evidence Board
- The Skill Portfolio
- CYRO Adaptive Learning
- The single-player Team Operations tabletop
- The four-stage defensive capstone, The Breach

The Command Center also links back to the existing dashboard and displays the learner's available progress snapshot: recorded achievements, completed lessons, solved CTF challenges, operations and hands-on activities. It reads the existing progression service; it does not create a second progress counter or award activity.

## CYRO integration

CYRO receives route-specific Command Center guidance through the existing page-guide system and Edge Function. Its role is to orient the learner among existing areas and recommend one manageable next step. It must not infer mastery from completion, claim that opening a page completes an activity, or describe synthetic training as a real incident.

## Data boundaries and integrity

- Verified learning counts continue to come from the existing authenticated progression service.
- Narrative choices, evidence-review marks, tabletop decisions and capstone responses retain the storage scope documented by their respective features. Browser-local records are not represented as cross-device or server-synchronised records.
- Personal Guardian selection remains a learning lens, not an access-control rule. All learners retain access to the full curriculum.
- Story decisions do not award XP or change campaign evidence.
- Reviewing synthetic evidence does not alter the underlying evidence.
- Tabletop and capstone outcomes remain training records, not live incident records, professional certifications or proof of competence.
- No new database table, migration, XP award, competitive score, live multiplayer service or production deployment is introduced in this phase.

## Cross-feature regression coverage

The Phase 120 integration tests exercise the combined story, campaign, investigation, tabletop, portfolio and capstone models. They verify that:

1. The experiences can be composed from the existing learner-progress snapshot.
2. Personal narrative decisions remain separate from campaign completion.
3. Evidence review marks do not mutate synthetic evidence.
4. Team-role handoffs require the expected role coverage.
5. Capstone stages remain sequential and independent of story choices.

Feature-specific tests continue to cover each individual model and route guide.

## Validation

GitHub Actions run **#850** completed successfully for the Phase 120 head commit. The workflow passed:

- Public-source private-answer-material scan and scanner tests
- Locked dependency installation
- Supabase Edge Function validation
- SIEM and EDR normalizer tests
- React application TypeScript typecheck
- Curriculum and application test suite
- High-severity dependency audit
- Production frontend build

## Release sequence and deployment boundary

Phase 120 is the final integration layer in the current Phase 112–120 stack. The pull requests remain dependency-ordered: Phase 112 targets `main`; each subsequent phase targets the preceding phase. Merge them in order after reviewing the corresponding checks and repository branch protection.

A passing CI run is not a production deployment. This phase does not merge the stack into `main`, change Vercel settings, publish Supabase migrations or claim that the production website has been updated. Production release remains a separate, explicitly reviewed operation.
