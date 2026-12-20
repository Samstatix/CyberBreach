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


## Phase 11 — Main-branch reconciliation and release candidate

- [x] Open full release-candidate PR #218 targeting `main`: https://github.com/Samstatix/CyberBreach/pull/218.
- [x] Confirm the Vercel preview deployment for PR #218 is Ready: https://vercel.com/samstatix/cyberbreach/7jb4oEAeAzegE1NiE7KsJ4Rs5JJ9.
- [x] Record the integration-branch comparison: 291 commits ahead, 6 commits behind, 147 changed files.
- [ ] Resolve GitHub's reported merge conflict (`mergeable_state=dirty`) with the six main-only commits; do not force-update `main` or merge while conflicts remain.
- [ ] Obtain a successful main-target GitHub Actions run for PR #218. No PR workflow run was present at the last check.
- [ ] Re-run all repository quality gates on the resolved PR head: secret scan, Deno checks, typecheck, full tests, dependency audit and production build.
- [ ] Review all Supabase migrations and RLS/grants against the actual production project before applying anything.
- [ ] Complete end-to-end smoke tests for auth, learning, CTF scoring, progress, investigations and account deletion.
- [ ] Keep RangeForge hosted execution disabled until its isolation, authorization, resource limits and cleanup controls are independently reviewed and verified.

**Main release status: OPEN RELEASE-CANDIDATE PR; NOT MERGED.** Vercel preview readiness is not production acceptance. The six-commit divergence and merge conflict must be resolved before integration can proceed safely.


## RangeForge release boundary

RangeForge hosted-session control-plane code, migrations, worker adapters and learner UI are intentionally excluded from this main-branch release candidate. The main branch contains an explicit prior decision to remove an unapproved RangeForge prototype. Reconsider this capability only in a separate reviewed proposal with verified isolation, provider authorization, network egress restrictions, quotas, lifecycle cleanup and production operational ownership. No hosted execution is enabled by this release candidate.
