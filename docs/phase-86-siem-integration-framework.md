# Phase 86 — SIEM Integration Framework

## Scope
Phase 86 adds push-based SIEM adapters for Splunk HEC, Microsoft Sentinel alert/common-security-log envelopes, Elastic Security ECS documents, and Wazuh alerts. It reuses Phase 85 event-source credentials and canonical event storage.

## Provisioning
1. In Company → Event Sources, create an event source with type SIEM.
2. Copy the one-time API key into the SIEM sender's secret manager.
3. In Company → SIEM Integrations, attach a provider profile to that source.
4. Configure the sender to POST JSON to `/functions/v1/siem-adapter`.

## Authentication
Use the same Phase 85 HMAC protocol:
- `X-CyberBreach-Key`: source API key.
- `X-CyberBreach-Timestamp`: Unix seconds.
- `X-CyberBreach-Signature`: `sha256=<hex>` for HMAC-SHA256 over `timestamp + "." + exact_raw_request_body`.

The timestamp tolerance is five minutes. Request limit is 64 KB; batches are capped at 100 events. The existing event-ingestion RPC applies the per-source 120 events/minute limit, 90-day timestamp window, payload bounds and idempotency.

## Provider envelopes
- Splunk: HEC event wrapper (`event`, `time`, `host`, `sourcetype`) or an `events` array.
- Sentinel: `value` / `records` arrays containing SecurityAlert-style records, or a single record.
- Elastic: ECS event document, `hits.hits` search response, or an `events` array.
- Wazuh: alert object with `timestamp`, `agent`, `rule`, `data` and `full_log`.

Adapters normalize source IDs, event type, severity, title, description, asset identifier, occurrence timestamp and preserve bounded source payload evidence. Unsupported or incomplete fields receive safe defaults; the original vendor payload remains nested in the canonical event record.

## Security and boundaries
- Integration profiles are tenant-scoped, RLS-enabled and inaccessible through direct browser table grants.
- Only owner, admin and security lead can create/disable profiles.
- Adapter lookup is service-role-only and requires a valid active SIEM source key plus enabled provider profile.
- The Edge Function verifies HMAC before parsing and normalizing data; no vendor credentials or service-role secrets are stored in browser code.
- This phase implements authenticated push adapters. It does not poll vendor APIs, create vendor-side webhooks, or evaluate detection rules. Polling and alert correlation are future capabilities.

## Deployment
Apply `202612040002_company_siem_integration_framework.sql`, deploy `siem-adapter`, then run `022_company_siem_integration_framework.sql` in staging.


## Optional field mapping

A profile can override canonical fields with dotted paths into the provider record. Example mapping JSON:

```json
{
  "title": "event.message",
  "assetTag": "host.name",
  "externalId": "event.id",
  "occurredAt": "@timestamp"
}
```

Supported keys: `externalId`, `eventType`, `severity`, `title`, `description`, `assetTag`, and `occurredAt`. Paths are evaluated against each provider record, not against the batch wrapper. Use provider-specific paths such as Splunk `event.message`, Sentinel `properties.AlertDisplayName`, Elastic `_source.message` or Wazuh `alert.full_log`. Unmatched paths leave the normalized default unchanged. Numeric timestamps in seconds are converted to ISO timestamps.
