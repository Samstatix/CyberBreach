# Phase 121 — Workspace Continuity & Account Isolation

## Objective

Build on Phase 120's account-scoped local journals by making the interface restore saved choices reliably and by preventing stale in-memory answers or notes from appearing during account changes.

## Changes

### Team Operations

- Uses the existing guest/account-specific storage key introduced in Phase 120.
- Hides stale unsaved answers and feedback whenever the active journal key does not match the signed-in account.
- Restores saved option selections and their feedback after a page reload.
- Uses the current account's journal when submitting a response.
- Continues to receive same-browser, cross-tab updates through the existing `storage` event.

### Final Campaign

- Uses the existing guest/account-specific capstone storage key introduced in Phase 120.
- Hides stale answers and learner notes until the active account's journal is loaded.
- Restores previously saved stage selections after a reload.
- Keeps learner notes session-only and clears them when the active account changes.
- Keeps reset and submission actions scoped to the current account's journal.

### Cross-feature integrity

The integration test checks that Story Chronicle, Investigation review, Team Operations and Final Campaign each use distinct guest and per-account storage keys. It verifies that records for two accounts and a guest session cannot resolve to the same key.

## Data boundaries

- All four journals remain browser-local. This phase does not add cross-device synchronization or server-side persistence.
- Guest records remain separate from authenticated-account records; signing in does not silently import guest choices.
- Account switching changes the active storage namespace before records are displayed or saved.
- Existing record validators remain responsible for rejecting unknown task, stage or option IDs.
- No chat transcripts, authentication tokens, passwords or unrelated browser data are exported or stored by this phase.
- No Supabase migration, new database table, XP award, competitive score or certification claim is introduced.

## CI coverage

The GitHub Actions workflow now includes Phase 121 in its push filters and Phase 112–121 in its pull-request base-branch filters. This ensures the stacked development sequence receives the repository's standard validation workflow.

## Validation

The Phase 121 pull request runs the repository's standard CI workflow: public-source security scanning, Supabase Edge Function validation, SIEM/EDR normalizer tests, TypeScript typecheck, application tests, dependency audit and production build.

## Release boundary

Phase 121 stacks on Phase 120. It is not a production deployment and does not merge the Phase 112–121 stack into `main`. Merge the dependency-ordered pull requests only after their checks and repository branch protections have been reviewed.
