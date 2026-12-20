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


## Investigation Engine release gate (Phases 8.3–8.10)

The investigation feature stack now includes portable drafts, event correlation, evidence integrity checks, conservative ATT&CK candidates, rule evaluation, incident reconstruction, synthetic detection effectiveness metrics, and a starter coverage-gap report. These features are still a release candidate until the stacked pull requests are integrated and the exact final commit passes typecheck, tests, security checks and production build.

- [ ] Integrate PRs #214–#217 in dependency order after required checks pass.
- [x] Confirm CI run #73 includes the Phase 8.9 type fixes (unused metric parameter and Web Crypto ArrayBuffer typing) and the Phase 8.10 coverage changes; the validation job completed successfully.
- [ ] Verify all investigation-engine tests on the final integrated commit (the current PR workflow passed its content-corpus checks and learner-interface typecheck; the final integrated commit still needs a full release run).
- [ ] Review all three synthetic investigation fixtures and confirm UI language consistently distinguishes evidence, candidate mappings, rule matches and conclusions.
- [ ] Validate keyboard and responsive behavior of the expanded investigation workspace.
- [ ] Confirm JSON exports contain no unintended secrets or private production data.
- [ ] Confirm the deployed investigation workspace is smoke-tested. (The Phase 8.10 Vercel status check succeeded.)

**Investigation feature status: IMPLEMENTED IN OPEN, STACKED PULL REQUESTS — CURRENT PR VALIDATION PASSED; NOT YET MERGED OR RELEASE-CERTIFIED.**

The previous release-candidate CI evidence above is historical and does not validate Phases 8.9 or 8.10. Record new workflow URLs and the exact release commit after integration.


### Latest investigation PR validation — 20 December 2026

- Phase 8.10 pull-request workflow run #73: **success** (run ID 50671233169). The validation job completed all corpus checks and the learner-interface TypeScript check successfully.
- Vercel status for the Phase 8.10 head commit: **success**.
- Evidence: https://github.com/Samstatix/CyberBreach/actions/runs/50671233169
- Vercel deployment check: https://vercel.com/samstatix/cyberbreach/J9z4mu3mCbWKtFtA9w3pzwrfmBG1
- PRs #210–#217 remain open and stacked. Their base/head chain must be integrated in dependency order; no merge is claimed here.
- This is PR-level validation only. It does not replace the final integrated-branch test suite, production Supabase checks, or a deployed application smoke test.
