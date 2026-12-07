# Phase 122 — Persistent Learner Workspace

## Objective

Make the four personal learning journals continue across devices for authenticated learners while preserving guest use and keeping narrative/practice records separate from XP and competitive CTF scoring.

## Included workspace records

| Workspace | Persisted data | Conflict strategy |
|---|---|---|
| Story Chronicle | Current choice for each allow-listed story decision | Latest valid `decidedAt` wins |
| Investigation Board | Reviewed/unreviewed state for each synthetic evidence item | Latest valid `updatedAt` wins |
| Team Operations | Selected response for each tabletop role task | Latest valid `updatedAt` wins |
| The Breach capstone | Selected response for each sequential capstone stage | Latest valid `updatedAt` wins, then sequential stage validation |

Capstone learner notes remain session-only and are not uploaded.

## Database design

Migration: `202612070001_phase122_persistent_learner_workspace.sql`

- Creates `public.learner_workspace_records`, keyed by authenticated user and an allow-listed workspace key.
- Stores a validated JSONB payload, monotonically increasing revision, and timestamps.
- Uses a foreign key to `auth.users(id)` with `ON DELETE CASCADE`.
- Enables RLS with an owner-only SELECT policy.
- Revokes direct browser table access. Authenticated learners use two narrow RPCs:
  - `get_my_learner_workspace`
  - `save_my_learner_workspace`
- Derives the owner from `auth.uid()`; the browser cannot submit a user ID.
- Validates workspace IDs, decision/option pairs, timestamps, payload size, and capstone sequence on the server.
- Uses optimistic revision checks to detect concurrent writes.

The save RPC returns the latest revision on conflict. The browser merges the latest record using the workspace-specific policy and retries a bounded number of times. This prevents a stale device from silently replacing newer answers.

## Browser integration

The shared `useLearnerWorkspace` hook:

1. Reads the current account's existing local cache.
2. Fetches the signed-in learner's server record.
3. Validates and merges local and remote data.
4. Migrates legacy local records to the server when no remote record exists.
5. Saves later changes with revision checks.
6. Keeps local records available when the network or backend is unavailable and exposes a retry state.
7. Reconciles same-browser changes from another tab.

The Chronicle, Investigation Board, Team Operations and Final Campaign now use this shared hook. The UI indicates whether the journal is local-only, syncing, up to date or experiencing a sync error.

## Privacy and integrity boundaries

- Guest records remain separate from signed-in account records. Signing in does not silently import guest activity.
- Each RPC scopes data to `auth.uid()`; one account cannot read or overwrite another account's journal.
- Account deletion cascades server-side records and clears the four matching account-scoped browser caches.
- Only the four allow-listed personal journals are stored. No chat transcripts, credentials, tokens, private CTF answers or arbitrary files are accepted.
- Investigation evidence remains immutable; only the learner's reviewed/unreviewed marks are stored.
- Server-side correctness is derived from the published task/stage catalog, not trusted from a browser-supplied `correct` field.
- Story choices, evidence review, tabletop decisions and capstone responses do not award XP, create CTF solves, or change competitive rankings.
- This phase does not add realtime push notifications. A device loads the latest server record when the workspace opens; simultaneous edits are reconciled on save through revisions.

## Verification

Run `supabase/verification/039_persistent_learner_workspace.sql` after applying the migration. It checks RLS, direct browser privilege denial, authenticated-only RPC execution and representative payload validation.

The frontend CI suite adds tests for legacy data migration, per-record timestamp conflict resolution, and capstone sequence integrity. CI also runs the normal TypeScript check, application tests, security scan, Edge Function validation, dependency audit and production build.

## Deployment sequence

1. Review the Phase 122 migration and verification SQL.
2. Apply the migration to the intended Supabase project.
3. Run verification SQL against that same project.
4. Deploy the frontend build containing the RPC integration.
5. Test with two separate learner accounts and two devices/browsers:
   - Save a Chronicle decision on device A and open the Chronicle on device B.
   - Mark evidence reviewed/unreviewed on each device and verify the newest timestamp wins.
   - Update a Team Operations task on both devices and verify the newer answer remains.
   - Change an earlier capstone stage and verify later stages remain sequentially valid.
   - Confirm guest data remains separate.
   - Confirm account deletion removes the server row and local account cache.
6. Test offline behaviour and retry after connectivity returns.

The migration is authored in this branch but has **not** been applied to a live Supabase project. A passing frontend CI run does not prove that the production database has been migrated or that cross-device behaviour has been manually verified.
