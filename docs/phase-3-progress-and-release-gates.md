# Phase 3 — learner persistence and content operations

Status date: 17 December 2026  
Branch: `expansion-phase-3-content-platform`  
Base: `expansion-10k-ctf-1k-labs-phase-2`

## Delivered in this branch

### Original evidence lab persistence
- Added `original_evidence_lab_progress` for learner-owned notes and reviewed-step state.
- Row-level security limits SELECT, INSERT and UPDATE to the authenticated owner.
- Anonymous access is revoked; authenticated users receive only the required table privileges.
- The web lab page loads the signed-in learner's saved state and exposes an explicit Save Progress action.
- Saving is separate from CTF score and XP. Merely reviewing a step never grants competitive points.
- Added SQL verification and disposable PostgreSQL runtime tests for own-row persistence and cross-user isolation.

### CI and validation
- Added the Phase 3 branch to push and pull-request CI triggers.
- Added a PostgreSQL contract job for the new progress migration.
- Extended corpus CI to validate both original CTF candidate batches and the lab candidate batch.
- The candidate corpus remains in review state. Validators do not promote content.

## Current candidate inventory

| Content type | Candidate count | Published through this branch |
|---|---:|---:|
| Original CTF tasks | 30 | 0 |
| Original evidence labs | 20 | 0 |
| External dataset metadata leads | 38 | 0 |

The 20 evidence labs are accessible through `/labs/original-evidence`. Their evidence and workflow are browser-first and synthetic. Learner notes and reviewed steps can sync after the database migration is applied.

## Release gates still required

1. GitHub Actions must complete all jobs successfully, including web typecheck, tests, production build, dependency audit, and PostgreSQL contracts.
2. Vercel deployment preview must complete and the new route must be smoke-tested.
3. Apply the new Supabase migration to a non-production project and verify the SQL contract there.
4. Test account sign-in, load, save, update and reset flows against the real Supabase project.
5. Privately provision and independently verify answers for CTF candidates before any scoring integration.
6. Complete content review for correctness, difficulty, hint quality, accessibility and safety.
7. Verify upstream licences and written permissions before hosting any third-party dataset.
8. Merge Phase 1 and Phase 2 in dependency order; merge Phase 3 only after CI, review and preview deployment are green.

## Not claimed as complete

- The 30 CTF candidate records are not connected to the live CTF catalogue or scoring service.
- The evidence labs do not yet award XP and should not do so until a server-authoritative assessment and answer-validation design exists.
- Progress sync requires the migration to be applied to the connected Supabase environment.
- No production database has been changed by this repository work.
- No third-party dataset binaries have been imported or redistributed.
- A CI workflow being queued is not the same as a passing build.

## Definition of done for the full CyberBreach expansion

The 10,000-task / 1,000-lab objective is reached only when the records are complete, unique, rights-cleared, technically validated, independently reviewed, playable, resettable, scored securely where appropriate, observable, and published in production. Candidate counts must never be reported as published inventory.
