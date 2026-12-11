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


## Phase 701 — platform security baseline (code change, deployment still unverified)

- [x] Add Vercel response headers for HSTS, MIME sniffing protection, referrer policy, same-origin framing, restrictive browser permissions and opener isolation.
- [x] Add a Content-Security-Policy-Report-Only baseline covering script, style, connection, worker, frame, object and base URI sources. This is deliberately report-only until actual production browser reports are reviewed; it is not yet an enforced CSP.
- [x] Add automated tests that parse the actual Vercel configuration and fail if these baseline headers or core CSP directives disappear.
- [ ] Deploy the configuration to the actual production domain and verify response headers with an external header inspection.
- [ ] Review CSP reports on every supported route and integration; remove unsafe-inline/unsafe-eval where possible; then move to an enforced CSP with a nonce/hash strategy.
- [ ] Confirm Supabase Auth redirect allowlists, Edge Function JWT verification, CORS origin, database migrations, RLS and function grants in the actual production project.
- [ ] Enable GitHub branch protection, required reviews and status checks; verify Actions permissions, secret scanning and dependency automation.
- [ ] Run an independent authorised web application security assessment against staging and fix all high/critical findings before production release.

**Important:** adding response headers is a baseline improvement, not a penetration test and not a claim that the application is secure. Production remains NOT YET CERTIFIED until the unchecked external checks are evidenced.

## Phase 702 — public data, metadata and error resilience

- [x] Add a curated public cybersecurity data source catalogue with publisher, use cases, access method and safe-handling guidance.
- [x] Add a public-data library route and landing-page navigation entry.
- [x] Add custom 404 experience instead of silently redirecting unknown routes to the home page.
- [x] Add a React error boundary that avoids exposing stack traces, request headers, database errors or user data to visitors.
- [x] Improve public HTML metadata and social preview tags without publishing internal infrastructure configuration.
- [x] Add crawler guidance for non-public application routes, with explicit documentation that robots.txt is not access control.
- [x] Add CI validation for dataset source IDs, HTTPS URLs, attribution/handling notes and metadata hygiene.
- [ ] Verify the public route and metadata against the deployed production domain.
- [ ] Run a full browser-visible metadata review, including response headers, source maps, JS/CSS bundles, manifests, error responses and network requests.
- [ ] Confirm no private IPs, internal hostnames, deployment secrets, service-role keys, model credentials or user records appear in emitted production assets.
- [ ] Confirm public-data licensing and terms before any source is mirrored, cached or redistributed.
- [ ] Add a canonical URL and XML sitemap only after the production domain is confirmed.

**Release status remains NOT YET CERTIFIED.** Public routes, metadata and robots directives do not provide access control; server-side RLS and authorisation remain mandatory.

- [x] Add an opt-in live CISA KEV feed explorer using a fixed CISA-maintained GitHub mirror, with response size/time limits, schema validation and text-only rendering.
- [x] Bind Vite development server to loopback and explicitly disable production source maps.
- [ ] Verify the CISA mirror's CORS behavior and feed freshness in the deployed browser environment.
- [ ] Add server-side cached feed ingestion with source provenance, timestamps and freshness monitoring before introducing additional live feeds.

## Phase 703 — database exposure audit

- [x] Add a read-only SQL inventory for public schema grants, table and column privileges, RLS policies, SECURITY DEFINER functions, fixed search_path, view security mode and sequence privileges.
- [x] Add structural tests and CI validation for inventory coverage.
- [ ] Execute the inventory against staging Supabase as database owner and classify every result.
- [ ] Test with separate anon, learner, second learner, workspace member, workspace admin and service-role identities.
- [ ] Remediate confirmed findings through reviewed migrations and add negative regression tests.
- [ ] Repeat the inventory after migrations and before production release.

The inventory SQL is diagnostic only and has not been run against the live Supabase project.

## Phases 704–706 — CYRO, public tools and teaching quality

- [x] Add exact browser-origin validation to CYRO; requests without Origin still require a valid Supabase JWT.
- [x] Add no-store, nosniff, referrer and Vary response headers for CYRO.
- [x] Replace unbounded request.json() parsing with a streaming byte-limited JSON reader that also checks declared Content-Length.
- [x] Add Deno tests for origin allow/deny, response headers, valid/invalid JSON and oversized chunked requests.
- [x] Add an open-source toolbox with official project and documentation links, tasks and safe-use notes.
- [x] Add public network PCAP, UNSW-NB15, NIST CFReDS, OWASP Juice Shop and CloudGoat learning resources.
- [x] Add guided learning blueprints with objectives, time estimates, tool/data mapping, ordered steps, deliverables and assessment criteria.
- [x] Define the CyberBreach internal security operations and teaching quality standards.
- [ ] Run CYRO tests in CI and verify Edge Function deployment configuration in Supabase staging.
- [ ] Test AI abuse limits, prompt injection, cross-user context isolation, model endpoint network exposure and concurrency/cost controls.
- [ ] Verify each public resource's current licence/terms before any mirroring or redistribution.
- [ ] Test all learning blueprints end-to-end with a beginner and an instructor reviewer.
