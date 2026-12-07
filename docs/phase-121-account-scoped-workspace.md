# Phase 121 — Account-Scoped Workspace Records

## Objective

Prevent browser-local tabletop and capstone records from leaking between different CyberBreach accounts used in the same browser. Align their storage behaviour with the account-scoped journals already used by the Story Chronicle and Investigation Evidence Board.

## Changes

### Team Operations

- Adds a storage-key helper that separates guest records from each authenticated account.
- Loads and validates the current account's records when the page opens or the signed-in account changes.
- Saves only to the active account's key.
- Restores updates made in another browser tab through the `storage` event.
- Rehydrates selected answers and feedback after a reload.
- Resets transient answer and feedback state when the active account changes.

### Final Campaign

- Adds the same guest/account key separation for capstone decisions.
- Loads, validates and saves records only under the active account's key.
- Keeps capstone stages, generated reports and reset actions scoped to the current account.
- Restores record changes made in another tab.
- Clears transient answers and learner notes when the account changes. Learner notes remain session-only and are not stored in browser storage.

### Cross-feature integrity

The integration test now checks that Story Chronicle, Investigation review, Team Operations and Final Campaign each use distinct guest and per-account storage keys. It verifies that records for two accounts and a guest session cannot resolve to the same key.

## Data boundaries

- All four journals remain browser-local. This phase does not add cross-device synchronization or server-side persistence.
- Guest records are kept separate from authenticated-account records; signing in does not silently import guest choices.
- Account switching changes the active storage namespace before records are displayed or saved.
- Existing record validators remain responsible for rejecting unknown task, stage or option IDs.
- No chat transcripts, authentication tokens, passwords or unrelated browser data are exported or stored by this phase.
- No Supabase migration, new database table, XP award, competitive score or certification claim is introduced.

## Validation

The Phase 121 pull request must pass the repository's existing CI workflow, including the public-source security scan, Supabase Edge Function validation, SIEM/EDR normalizer tests, TypeScript typecheck, application tests, dependency audit and production build.

## Release boundary

Phase 121 stacks on Phase 120. It is not a production deployment and does not merge the Phase 112–121 stack into `main`. Merge the dependency-ordered pull requests only after their checks and repository branch protections have been reviewed.
