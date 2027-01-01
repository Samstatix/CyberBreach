# CyberRange release gates

This branch is a **control-plane release candidate, not a deployable cyber range**.
Do not apply these experimental scripts to production or expose the API to users.

## Verification

- Run `node --test services/cyberrange/*.test.mjs`.
- Run the CyberRange validation workflow against a disposable PostgreSQL 16 database.
  It checks schema creation, browser-role privileges, immutable template versions,
  explicit release selection, ownership, quota and scheduling, stale leases,
  validation and teardown gates, exhausted jobs and concurrent quota requests.
- Review the full repository's existing CI separately. No frontend changes are included.
- Record CI commit SHA and results in the pull request.

## Before any learner-facing launch (blocking)

1. Deploy a concrete, independent runtime provider in a dedicated staging environment.
   Require authoritative network isolation checks, tenant separation, resource limits,
   a monotonic fencing epoch and durable provider-side deletion tombstones.
2. Connect real authentication, rate limits and an HTTP gateway; use separately scoped
   database roles for API, worker and administrator. Do not run them as a database owner.
3. Verify the global session cap in staging and set infrastructure spend limits. Migration 010 initializes capacity to zero. Only operators should set max_sessions after provider review. Setting it back to zero pauses new admissions while existing sessions drain.
4. Implement the authenticated browser gateway with expiry and cancellation enforcement,
   short-lived credentials, no direct public workload connectivity and immediate revocation.
5. Run independent staging tests: cross-user reachability, restricted egress, stale-worker
   resurrection, cancellation during provisioning, crash/orphan reconciliation,
   actual teardown, CPU/memory/storage limits and load.
6. Add durable operator alerting for dead cleanup jobs (status callbacks are insufficient),
   bounded provider operation timeouts, inventory reconciliation and an emergency stop.
7. Decide account-deletion and evidence-retention semantics. The experimental foreign key
   intentionally prevents accidental deletion of sessions that may still own resources.
8. Validate backup/restore, migrations, rollback, operational ownership and audit retention.
9. Perform independent security review and sign-off before enabling traffic.

## Decisions
- 60–3600 seconds per lease; one nonterminated session per account.
- One explicitly selected approved release per template ID. A template version's digest
  and TTL cannot change after creation; a new reviewed version is required.
- Worker leases are 60 seconds, renewed every 15 seconds by default. Cancellation prevents
  renewal; provider-side fencing is still mandatory even when an abort signal is delivered.
- Failed cleanup keeps quota occupied and requires operator attention.

No paid infrastructure, real provider, authentication endpoint, browser gateway, workplace,
or production database deployment is created by this branch.
