# Phase 85 — Secure Event Ingestion

## Purpose
Accept security events from trusted upstream systems through a dedicated Supabase Edge Function. This is the ingestion foundation for future SIEM, EDR, detection and correlation phases.

## Authentication protocol
Send a POST request with JSON content and these headers:
- `X-CyberBreach-Key`: one-time generated source API key.
- `X-CyberBreach-Timestamp`: current Unix timestamp in seconds.
- `X-CyberBreach-Signature`: `sha256=<hex HMAC-SHA256>` over the exact UTF-8 string `timestamp + "." + raw_request_body`.

Reject requests with timestamps more than five minutes from server time. The API key is shown only once at source creation and stored as a SHA-256 digest. Rotate by revoking the source and creating a replacement.

## Event schema
```json
{
  "external_id": "vendor-event-123",
  "event_type": "suspicious_login",
  "severity": "p2",
  "title": "Repeated failed authentication",
  "description": "Optional analyst-readable context",
  "asset_tag": "LAPTOP-042",
  "occurred_at": "2026-12-04T09:00:00Z",
  "payload": { "attempts": 8 }
}
```

Allowed severity values: p1, p2, p3, p4, informational. Request limit: 32 KB; payload limit: 12 KB; 120 events per source per minute. Duplicate external IDs within a source are idempotently accepted and marked duplicate.

## Database and security
- Event source and security event tables are tenant-scoped, RLS-enabled and unavailable through direct browser table grants.
- Workspace owners, admins and security leads create and revoke event sources.
- Only the Supabase service role can execute the ingestion RPC; the Edge Function verifies the HMAC before invoking it.
- The ingestion RPC enforces the key digest, source status, timestamp bounds, event schema, deduplication and source rate limit.
- No service-role key is exposed to frontend code.

## Deploy
Apply migration `202612040001_company_secure_event_ingestion.sql`, then deploy the `secure-event-ingest` Edge Function. Configure the normal Supabase project secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the Edge Function environment. Run `021_company_secure_event_ingestion.sql` in staging to verify privileges.
