# CyberBreach Phase 30 — Release Readiness

This checklist defines the evidence required before declaring CyberBreach production-ready. A checked item must be supported by a real deployment, test run or reviewed configuration; code existing in GitHub is not proof that a hosted service is configured.

## 1. Repository and integration

- [x] Consolidated Phases 13–30 into `main` via PR #20.
- [ ] Confirm branch protection and required review/status checks are enabled on `main`.
- [x] Root Vite production build and integration CSS generation verified in the local release-candidate checks.
- [ ] Test the reusable `apps/web/src/integration/CyberBreachModule.tsx` in a clean host application.
- [ ] Verify Vercel build output, SPA route rewrites, asset paths and refresh/deep-link navigation.
- [ ] Verify mobile, tablet, desktop, keyboard navigation and reduced-motion behaviour.

## 2. Supabase deployment

- [ ] Apply every migration in order, including `202611280011_cyro_learning_preferences.sql`, `202611280012_cyro_learning_activity.sql` and `202611280013_cyro_rate_limits.sql`.
- [ ] Run verification scripts 008–013 (including 011/012 learner data and 013 rate limits) and inspect RLS policies, grants, SECURITY DEFINER search paths and function execute privileges.
- [ ] Confirm user-owned progress, preferences and learning activity cannot be read or changed by another account.
- [ ] Confirm challenge secrets, lab task secrets, private content and plaintext flags are not exposed through REST, RPC responses, seed files or frontend bundles.
- [ ] Verify account deletion cascades only the authenticated user's data.
- [ ] Configure Auth site URL, production redirect URLs, email delivery and password recovery.

## 3. CYRO / Ollama

- [ ] Deploy `cyro-assistant` after migrations.
- [ ] Set `CYBERBREACH_ALLOWED_ORIGIN` to the exact production origin.
- [ ] Set `CYRO_OLLAMA_URL` to a reachable HTTPS Ollama-compatible endpoint.
- [ ] Set `CYRO_OLLAMA_MODEL` to a model that is actually pulled and tested on the server.
- [ ] Set optional `CYRO_OLLAMA_API_KEY`, `CYRO_TIMEOUT_MS` and `CYRO_MAX_TOKENS` as appropriate.
- [ ] Verify Ollama is not exposed directly to the browser or an unauthenticated public network.
- [ ] Test cold starts, model unavailable, malformed responses, timeouts, concurrent users and resource exhaustion.
- [ ] Verify the database-enforced CYRO per-user limits (20 requests/minute and 200 requests/hour) after migration 013. Add gateway-level abuse monitoring and alerting before public scale; the database limits do not replace monitoring.
- [ ] Test prompt injection, cross-user data isolation, hint leakage, challenge flag extraction attempts and refusal behaviour.

## 4. Product acceptance

- [ ] Test registration, login, logout, password reset and account deletion.
- [ ] Test Academy lesson completion and progress sync.
- [ ] Test all six browser labs and guided exercises on desktop and mobile.
- [ ] Test CTF submissions against server-side verification; confirm flags and scoring authority remain server-side.
- [ ] Test team membership, competition registration, scoring and leaderboard boundaries.
- [ ] Test CYRO on Academy, CTF, Labs, Operations, Progression, Research and Community routes.
- [ ] Verify learner preferences and saved practice activity are private and removable with account deletion.
- [ ] Verify no UI claims that the informal six-question self-check certifies skill or proves mastery.

## 5. Required CI evidence

Run from the repository root:

```bash
npm ci
npm run security:scan
npm run security:test
npm run typecheck
npm test
npm run build
```

CI additionally runs `deno check` against both Supabase Edge Functions and `npm audit --audit-level=high`.

All required checks must pass on the exact release commit. Review dependency audit output and resolve or formally accept high/critical findings before release.

## 6. Release decision

### Production build controls

Vercel production and builds marked COMMERCIAL_RELEASE=true require the three public pages described in [support operations](SUPPORT_OPERATIONS.md), public Supabase configuration and a protected release record. Local development and ordinary previews do not require approval. Do not promote a preview artifact directly. Rebuild the reviewed revision in the protected production environment. For other hosts set COMMERCIAL_RELEASE=true and provide RELEASE_COMMIT from the checked-out revision. The standalone check is `node scripts/release-config.mjs --required`.

Store CYBERBREACH_RELEASE_RECORD as a private build environment variable. Never expose it with VITE_ or NEXT_PUBLIC_ prefixes. Only release operators should be able to edit it. Grant no access to untrusted preview code. Restrict who can change production build commands. Set the record only after the evidence owner has inspected the results and approved the exact commit and target. No live production records are included here.

| Field | Required value |
| --- | --- |
| commit | Full lowercase commit SHA matching VERCEL_GIT_COMMIT_SHA or RELEASE_COMMIT |
| supabaseOrigin | Exact Supabase HTTPS origin without trailing slash |
| reviewer | Accountable reviewer identifier |
| decision | approved |
| approvedAt and expiresAt | UTC timestamps defining the approved deployment window |
| checks | Object keyed by every control below. Each value has status equal to passed and url pointing to an HTTPS report path without query parameters or embedded credentials |

Controls are `migrations`, `tenantIsolation`, `privateScoring`, `cyroOrigin`, `modelAvailability`, `rateLimits`, `stagingSmoke`, `recovery`, `accessibility`, `curriculum`, `support` and `securityReview`. Reference the reviewed evidence in an access-controlled system. Redact personal data and secrets. Missing results block release. Do not substitute unit tests for staging evidence or independent assessments.

The build verifies structure, scope and dates. It cannot authenticate the reviewer, inspect reports, establish link availability or verify the hosting project's access policies. Require separate review of hosting permissions and the deployment log. An expired record prevents future builds and does not turn off a running deployment. Keep the last verified deployment available for rollback and check database compatibility first.


Release is blocked if any of the following remain unknown: production Supabase migration state, RLS verification, private challenge-content handling, CYRO origin configuration, reachable Ollama endpoint, rate limiting, or end-to-end smoke-test results.

A successful GitHub Actions run validates the checks in that workflow only. It does not prove the external Supabase project, Vercel deployment, Ollama host, email provider or host-site integration is configured and working.

**Release status: NOT YET CERTIFIED.** Complete this checklist against the actual production environment and record the release commit and deployment URLs before announcing launch.


## Current release-candidate CI evidence

The final code candidate has passed the repository workflow, including Deno checks for both Edge Functions, frontend type-checking, application tests, a dependency audit reporting zero vulnerabilities, and the production build. The committed `package-lock.json` was installed with `npm ci`. CI is read-only and does not mutate or push commits.

Evidence: https://github.com/Samstatix/CyberBreach/actions/runs/46071999878

This evidence covers repository checks only. It does not certify the deployed Supabase project, Vercel environment, Ollama host, email delivery or the main CollabCircle application.


## Investigation Engine integration status (Phases 8.3–8.10)

The investigation feature stack includes portable investigation drafts, event correlation, evidence integrity verification, conservative MITRE ATT&CK candidates, detection rule evaluation and tuning, incident reconstruction, detection effectiveness analytics, and detection coverage-gap analysis.

**Integration status: MERGED INTO `expansion-phase-8-2-advanced-investigation-engine`.**

- [x] Consolidate Phases 8.3–8.10 through PR #217.
- [x] Merge PR #217 into the Phase 8.2 integration branch. Merge commit: `73dad77db92af445fcec92c3fa8c374187e4bda1`.
- [x] Close superseded stacked PRs #210–#216; their changes are included in the consolidated merge. No branches were deleted.
- [x] Validate the consolidated PR head with GitHub Actions run #74: all content-corpus validations, dataset checks, synthetic investigation asset checks, and learner-interface TypeScript validation passed.
- [x] Confirm the Vercel status check for the consolidated PR head succeeded.
- [ ] Run the complete CI suite against the post-merge integration-branch commit.
- [ ] Review all synthetic investigation fixtures and verify that UI language distinguishes evidence, candidate mappings, rule matches, and analyst conclusions.
- [ ] Validate keyboard accessibility and responsive behavior of the investigation workspace.
- [ ] Confirm JSON exports contain no unintended secrets or private production data.
- [ ] Smoke-test the deployed investigation workspace and verify its production environment configuration.
- [ ] Complete security review and production acceptance before release.

Evidence:
- PR #217: https://github.com/Samstatix/CyberBreach/pull/217
- Successful PR validation run #74: https://github.com/Samstatix/CyberBreach/actions/runs/50671922145
- Vercel status check: https://vercel.com/samstatix/cyberbreach/5R8rf3QAuySDfiQSTnTDpULbSFqY

This integration is complete on the Phase 8.2 development branch. It is **not yet merged into `main` and is not production-release certified**. The broader development branch has substantial divergence from `main`; reconcile that history and run full release validation before creating a production release.


## Phase 11 — Main-branch integration completed

- [x] Reconcile the six main-only commits and resolve the release-candidate merge conflicts.
- [x] Preserve the main-branch decision to exclude the unapproved RangeForge prototype; remove its route, Labs card, worker, migrations and CI jobs from this release.
- [x] Merge release-candidate PR #218 (130 changed files) into `main`.
- [x] Confirm the PR head passed CyberBreach CI run #2301 (run ID 50676074659): Edge Function checks, SIEM/EDR normalizer tests, frontend typecheck, full application tests, high-severity dependency audit, and production frontend build.
- [x] Confirm Content corpus validation run #76 (run ID 50676074618) passed.
- [x] Confirm source-candidate validation run #5 (run ID 50676074622) passed.
- [x] Confirm the Vercel preview for the validated PR head was Ready.
- [x] Confirm post-merge main-branch CyberBreach CI run #2303 (run ID 50676244250) passed all three jobs, including application typecheck/tests/build and isolated PostgreSQL migration/RLS contracts.
- [x] Confirm the post-merge Vercel deployment check on the latest main commit returned success.
- [ ] Run the deployed application smoke tests across production routes and user journeys.
- [ ] Verify the actual production Supabase migration state, RLS/grants and Edge Function configuration.
- [ ] Verify production Auth redirects/email, CYRO/Ollama connectivity, rate limits and monitoring.
- [ ] Complete end-to-end acceptance for registration, learning, CTF scoring, progression, investigations and account deletion.
- [ ] Complete final security review and approve production release.

**Main integration status: MERGED. Production release status: NOT YET CERTIFIED.**

Integration merge commit: `010a7d708f3870ab83fe7ff16838519d2dd1af8f`.

Validation evidence:
- PR #218: https://github.com/Samstatix/CyberBreach/pull/218
- CyberBreach CI run #2301: https://github.com/Samstatix/CyberBreach/actions/runs/50676074659
- Content corpus run #76: https://github.com/Samstatix/CyberBreach/actions/runs/50676074618
- Source candidate validation run #5: https://github.com/Samstatix/CyberBreach/actions/runs/50676074622
- Vercel preview: https://vercel.com/samstatix/cyberbreach/9LhyyEMiG2RgpZC94pgCQjAoV2ab

## RangeForge release boundary

RangeForge hosted-session control-plane code, migrations, worker adapters and learner UI are intentionally excluded from this main-branch release candidate. The main branch contains an explicit prior decision to remove an unapproved RangeForge prototype. Reconsider this capability only in a separate reviewed proposal with verified isolation, provider authorization, network egress restrictions, quotas, lifecycle cleanup and production operational ownership. No hosted execution is enabled by this release candidate.

Post-merge main validation:
- CyberBreach CI run #2303: https://github.com/Samstatix/CyberBreach/actions/runs/50676244250 (success)
- Vercel status for the latest main documentation commit: success — https://vercel.com/samstatix/cyberbreach/A7h2hgn3Eqm6bcMrvjAMeRxBkXf3
