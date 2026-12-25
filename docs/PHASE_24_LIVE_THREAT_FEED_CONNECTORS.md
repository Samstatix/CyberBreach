# Phase 24 — Live Threat Feed Connectors

## Scope
Adds server-side, workspace-governed connectors for AlienVault OTX, abuse.ch URLhaus and abuse.ch ThreatFox. The browser never receives provider credentials. Collected indicators are normalized and passed through the existing Phase 22 source trust, validation, deduplication, tenant isolation and audit pipeline.

## Supported providers
- **AlienVault OTX** — subscribed pulse indicators. Requires Edge Function secret `OTX_API_KEY`.
- **URLhaus** — recent malware distribution URLs. Requires Edge Function secret `URLHAUS_AUTH_KEY`.
- **ThreatFox** — recent IOCs. Requires Edge Function secret `THREATFOX_AUTH_KEY`.

Unsupported indicator types are skipped. The worker caps each collection at 500 records. Provider payloads are treated as untrusted input.

## Deploy and configure
1. Apply migrations in order through Phase 24. Phase 22 and Phase 23 prerequisite migrations must be applied first.
2. Deploy the Edge Function:
   `supabase functions deploy sync-threat-connector`
3. Set provider credentials as server-side Edge Function secrets. Never put keys in Vite variables, browser code, database metadata or chat:
   - `supabase secrets set OTX_API_KEY=...`
   - `supabase secrets set THREATFOX_AUTH_KEY=...`
   - `supabase secrets set URLHAUS_AUTH_KEY=...`
4. Configure each provider in the company workspace and use **Sync now**.
5. Run Phase 24 verification SQL and test workspace membership and role denial.

## Execution model and current limitations
- This release provides authenticated manual sync. It does **not** yet install a scheduler or run periodic background collection.
- The chosen interval is stored as desired configuration metadata for the later scheduler phase.
- A scheduled worker should call the Edge Function using a server-side scheduler identity and a narrowly scoped internal endpoint; do not expose the service-role key to the browser.
- No provider credentials are stored in connector rows.
- A provider API failure is recorded as a failed connector run. A successful empty result is recorded as a completed run.
- The connector is workspace-scoped; provider API credentials are deployment-level secrets shared by the configured deployment. Use separate Supabase projects/secrets for environments requiring stronger provider-key isolation.
- No IOC automatically blocks traffic, disables accounts, quarantines endpoints or triggers containment.

## Security model
- Only owner, admin and security_lead roles can create, enable/disable and sync connectors.
- Analyst/auditor roles can view connector metadata through membership-checked RPCs.
- The Edge Function validates the caller's Supabase JWT and workspace governance role before provider access.
- The internal ingestion RPC is executable only by service_role, then revalidates the initiating user's workspace role and restores that user identity for the existing membership-checked feed ingestion RPC.
- API credentials are read only from Edge Function environment secrets.
- Provider calls have a timeout and the response is capped to 500 supported records.
- Source trust score caps confidence; it does not establish attribution or prove compromise.

## Verification checklist
1. Confirm RLS enabled and direct browser table access revoked for connector and run tables.
2. Confirm authenticated users cannot execute the internal connector-ingestion RPC; service_role can.
3. Test unauthenticated calls, invalid JWTs, cross-workspace connector IDs, disabled connectors and analyst/auditor sync attempts.
4. Test missing provider secrets and provider HTTP errors.
5. Test valid, unsupported and malformed provider indicators; empty successful feeds; duplicate indicators; 500-record cap.
6. Confirm ingestion counters, source trust cap, audit events and run history.
7. Run typecheck, focused tests, full test suite, production build and browser checks.


## Phase 28.4 governance update

The Phase 24 provider registry and fixed-provider collection adapters remain in use. After Phase 28.4, the connector ingestion wrapper routes all observations into Phase 28.3 quarantine; the older description of direct ingestion into the active IOC library is superseded. See `202612260001_phase_28_4_quarantined_connector_ingestion.sql`.
