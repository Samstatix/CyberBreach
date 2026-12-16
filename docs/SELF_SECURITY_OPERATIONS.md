# CyberBreach Internal Security Operations Programme

This document defines how CyberBreach protects its own application, source code, cloud accounts, learner records and AI services. It is a control programme and operator checklist, not evidence that every control is already deployed.

## Crown jewels and trust boundaries

| Asset | Primary risk | Required boundary |
|---|---|---|
| Learner accounts and sessions | Account takeover, session theft | Supabase Auth, MFA roadmap, secure recovery, rate limits |
| Learner progress and private messages | Cross-account disclosure | RLS, server-side identity derivation, negative IDOR tests |
| CTF flags and private challenge content | Answer leakage and score manipulation | Server-only secret store, authenticated verification RPCs |
| Company/workspace records | Cross-tenant access | Tenant-scoped RPCs, RLS, role checks and audit events |
| CYRO conversations and learning context | Prompt injection, privacy leak, cost abuse | Authenticated Edge Function, user rate limits, bounded input, output limits, no-store responses |
| Supabase service-role key and database credentials | Full data compromise | Secret manager only; never browser, repository or logs |
| Ollama endpoint and model credentials | Private endpoint exposure and abuse | Private network, server-side secret, outbound allowlist, resource quotas |
| GitHub and Vercel control planes | Supply-chain and deployment takeover | MFA, least privilege, protected main, reviewed changes, deploy permissions |
| Backups and evidence | Ransomware, accidental disclosure | Encrypted, access-controlled, tested restore and retention |

## Required platform controls

### Identity and access
- Require MFA for maintainers and all source-control, cloud and deployment administrators.
- Use individual accounts; prohibit shared admin credentials.
- Keep service-role credentials out of browser code and learner-controlled functions.
- Verify JWTs server-side and derive the user ID from the verified token, never from a request field.
- Add negative cross-account and cross-workspace tests for every private RPC.
- Review admin role assignment, recovery and invitation flows.

### Application and API
- Maintain a route and API inventory with owner, auth requirement, data class and rate limit.
- Validate origin for browser requests, but do not mistake CORS for authentication.
- Enforce request byte limits while streaming the body; Content-Length alone is not sufficient.
- Apply per-user and per-IP throttles where appropriate, plus concurrency and cost budgets for AI.
- Use no-store for private API responses and redact logs.
- Add request IDs that do not encode user or tenant identity.
- Keep detailed errors server-side; show generic messages to visitors.

### Database and privacy
- Run the read-only Phase 703 inventory in staging.
- Review every RLS policy, view, sequence grant and SECURITY DEFINER function.
- Fix privileged functions with explicit authorization and a fixed search_path.
- Minimise stored personal data; define retention and deletion behaviour.
- Test export/deletion, account closure and backup restoration.
- Never commit production database inventory output or learner records.

### Supply chain and source control
- Protect main with pull-request review and required CI checks.
- Require secret scanning and push protection in repository settings where available.
- Run dependency audit, source secret scan and emitted-build scan in CI.
- Pin third-party GitHub Actions to reviewed immutable SHAs for production hardening.
- Generate an SBOM and retain build provenance before production release.
- Review dependency licences and advisories before upgrades.

### Cloud and AI
- Keep Supabase, Vercel and model-hosting accounts under MFA and least privilege.
- Restrict model endpoint ingress to the Edge Function/service network.
- Set model concurrency, timeout, token, daily cost and abuse thresholds.
- Treat learner messages, lesson content, logs and retrieved public data as untrusted.
- Test prompt injection, context leakage, cross-user retrieval and tool-call authorization.
- Do not permit CYRO to execute shell commands, browse arbitrary internal URLs or invoke privileged tools.

## Operational cadence

| Cadence | Required review |
|---|---|
| Every pull request | CI, dependency changes, secret scan, emitted bundle scan, authorisation impact |
| Daily (automated) | CI failures, auth anomalies, rate-limit spikes, error budget, provider availability |
| Weekly | Dependency advisories, privileged account review, public data source health, backup status |
| Monthly | Access review, RLS/RPC review, restore exercise, threat-model update, incident tabletop |
| Quarterly | External security review, incident response rehearsal, vendor/processor and retention review |

## Incident response runbook

1. **Triage:** record the alert, time, affected service and evidence source. Do not speculate.
2. **Contain:** revoke compromised sessions/tokens, disable affected integration or isolate the service. Preserve logs first where safe.
3. **Scope:** identify affected accounts, tenants, data classes, time window and persistence.
4. **Eradicate:** patch the root cause, rotate secrets, remove persistence and validate configuration.
5. **Recover:** restore from trusted backups if required; verify access controls and monitor for recurrence.
6. **Notify:** follow applicable legal, contractual and user-notification obligations.
7. **Learn:** publish a redacted post-incident review with root cause, impact, corrective actions and owners.

## Vulnerability disclosure

Provide a monitored security contact before claiming a formal disclosure programme. Acknowledge reports, request safe reproduction steps, avoid asking researchers to access other users' data, coordinate remediation, and publish only redacted advisories after fixes. Do not promise a bug bounty unless one is funded and formally approved.

## Current implementation evidence

- Phase 701: Vercel security-header baseline and deployment header tests.
- Phase 702: public metadata hygiene, custom errors, emitted-build secret-pattern scanner and public data disclosure policy.
- Phase 703: read-only database exposure inventory; staging execution remains outstanding.
- Phase 704: CYRO exact-origin checks, no-store response headers, bounded streaming JSON parser and Deno unit tests.

The following are not yet confirmed: production MFA enforcement, repository branch protection, secret scanning settings, external penetration test, Supabase inventory results, private Ollama network restriction, backup restore drill and production deployment validation.
