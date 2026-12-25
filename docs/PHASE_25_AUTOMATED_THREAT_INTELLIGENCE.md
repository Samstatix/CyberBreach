# Phase 25 — Automated Threat Intelligence Operations

## Scope
Phase 25 builds on the Phase 24 live connector registry. It adds scheduled connector execution, bounded due-work claiming, retry backoff, multi-source provenance, indicator observation history and a transparent intelligence score.

## Scheduled collection
- Supabase Cron invokes `schedule-threat-connectors` every five minutes.
- The scheduler claims at most two due connectors per invocation.
- Claims use a row lock with `SKIP LOCKED` and move the next due time forward temporarily, preventing overlapping scheduler invocations from claiming the same connector.
- Each claimed connector is synced through the existing `sync-threat-connector` Edge Function.
- A successful sync schedules the next run using the connector's configured interval.
- Failures use bounded exponential backoff, starting at five minutes and capped at 24 hours.
- Disabled connectors are never claimed.
- Manual sync remains available through the Phase 24 UI.

## Service-to-service security
- The scheduler function accepts only the configured Supabase service-role credential.
- The scheduler calls the sync function with the same server-side credential. The sync function recognizes this trusted service-role call and uses the connector creator as the initiating actor.
- The initiating actor's current workspace governance role is checked again before any provider collection or ingestion.
- The internal ingestion RPC independently checks the service role and revalidates the actor's workspace role.
- The service-role credential is stored in Supabase Vault for the Cron request. Never put it in source code, frontend environment variables, or browser storage.
- The two connector Edge Functions disable gateway JWT verification because the scheduler credential may be a modern Supabase secret key. This does not make them public: each handler performs its own authentication. Manual sync validates the caller JWT with Supabase Auth; scheduled sync accepts only an exact server-side service credential match. The scheduler endpoint also requires that credential before claiming work.
- Supabase Cron calls `pg_net`; its request queue can temporarily retain decrypted request headers until delivery. Restrict database access, keep Vault secrets narrowly scoped and monitor Cron/pg_net request history.

## Indicator history and provenance
- Adds first-seen, last-seen and observation-count metadata to indicators.
- Records append-only observation snapshots for first-seen, updated and repeated observations.
- Tracks which workspace feed sources have reported each indicator, preserving source-specific provenance and observation counts.
- Maps IPv4 indicator aliases to the existing IOC schema's supported `ip` type.
- Indicator and source history tables have RLS enabled and direct browser table access revoked.

## Intelligence score
The authenticated scoring RPC returns a transparent directional score from 0–100:
- 35% indicator confidence
- 25% average trust score of enabled corroborating sources (50 default when no connector source is linked)
- 20% freshness (last observation)
- 20% independent source corroboration

Freshness bands: 100 (last 24 hours), 80 (last 7 days), 55 (last 30 days), 20 (older). Corroboration bands: 100 (3+ sources), 75 (2), 45 (1), 0 (none).

This is an internal prioritization heuristic, not a probability of compromise, confirmed attribution, or a replacement for analyst judgement.

## Deployment
1. Apply Phase 24 migrations before Phase 25 migration.
2. Deploy both Edge Functions:
   `supabase functions deploy sync-threat-connector`
   `supabase functions deploy schedule-threat-connectors`
3. Confirm required provider secrets exist: `OTX_API_KEY`, `URLHAUS_AUTH_KEY`, `THREATFOX_AUTH_KEY` as applicable.
4. Enable `pg_cron` and `pg_net` extensions in Supabase.
5. Create Vault secrets for project URL and the service-role JWT, following `supabase/scheduling/phase25_threat_connector_cron.sql`.
6. Run the Cron SQL to schedule the five-minute worker.
7. Run Phase 25 verification SQL.

## Operational limits
- Two connectors maximum per scheduler invocation.
- Provider collection remains capped at 500 supported indicators per connector sync.
- Provider requests have a 20-second timeout; scheduler-to-sync calls have a 45-second timeout.
- Retry delay is capped at 24 hours.
- The scheduler is not active until the deployment and Vault/Cron setup steps are completed.
- No automatic blocking, quarantine, account disabling or containment is introduced.

## Verification checklist
1. Check service-role-only execution on the claim RPC.
2. Check history/provenance RLS and browser grants.
3. Test that two overlapping scheduler requests cannot claim the same connector.
4. Test disabled connectors are not claimed.
5. Test connector intervals, successful empty feeds and exponential retry after provider failures.
6. Test revoked connector creator roles prevent scheduled collection.
7. Test repeated indicator observations update last-seen and counts.
8. Test indicators from multiple sources raise corroboration, while workspace boundaries remain intact.
9. Validate IPv4 ingestion against the Phase 90 `ip` indicator type.
10. Run typecheck, focused tests, full suite, production build and a staging scheduler dry run.


## Phase 28.4 governance update

The Phase 25 scheduler, Vault/Cron installation and bounded retry model remain in use. The connector ingestion RPC is replaced by a service-role-only staging wrapper that sends observations to the Phase 28.3 quarantine queue. Successful scheduled sync means collection and staging completed; it does not mean the IOC has been approved or activated.
