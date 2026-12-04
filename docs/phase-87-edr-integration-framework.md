# Phase 87 — EDR Integration Framework

## Scope
Adds tenant-scoped push adapters for Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne and Wazuh endpoint alerts. The framework reuses Phase 85 event-source credentials and canonical security-event storage.

## Setup
1. In Company → Event Sources, create an event source with type EDR.
2. Copy the API key once and store it in the upstream platform's secret manager or a trusted forwarding gateway.
3. In Company → EDR Integrations, create a provider profile attached to that EDR source.
4. Configure the sender to POST JSON to `/functions/v1/edr-adapter`.

## Authentication
Use the Phase 85 HMAC protocol:
- `X-CyberBreach-Key`: source API key.
- `X-CyberBreach-Timestamp`: Unix seconds.
- `X-CyberBreach-Signature`: `sha256=<hex>` of HMAC-SHA256 over `timestamp + "." + exact_raw_request_body`.

Requests have a five-minute clock-skew tolerance, a 64 KB body limit and a 100-record batch limit. The canonical ingestion RPC enforces a per-source rate limit, timestamp window, idempotency and payload limits.

## Supported envelopes
- Microsoft Defender: `value`, `alerts`, `data` arrays or one alert with device detail and created time.
- CrowdStrike Falcon: `resources`, `detections` arrays or one detection.
- SentinelOne: `data`, `data.records`, `threats` or a single threat.
- Wazuh: `alerts` or a single alert with agent and rule metadata.

Provider records are normalized into canonical event ID, event type, severity, title, description, endpoint asset tag, occurrence time and bounded evidence payload. Optional dotted-path mappings can override canonical fields (for example `deviceDetail.deviceName`, `hostname`, `agentDetectionInfo.agentName`, `alert.full_log`). If a vendor does not provide a stable ID, a deterministic payload digest is used for idempotency.

## Security
- Tenant-scoped integration profiles use RLS and have no direct browser table grants.
- Owner, admin and security lead roles may create or disable profiles.
- Adapter credential lookup is service-role-only and requires an active, non-revoked EDR event source.
- HMAC verification and replay-window validation happen before JSON normalization.
- No EDR vendor bearer token or Supabase service-role key is exposed to the frontend.

## Boundaries
This phase implements a secure normalized push-ingestion framework. It does not install endpoint agents, call vendor APIs, provision vendor-side webhooks, execute remote isolation commands or automatically create SOC alerts. Those require vendor-side authorization and later response orchestration phases.

## Deployment
Apply `202612040003_company_edr_integration_framework.sql`, deploy `edr-adapter`, and run `023_company_edr_integration_framework.sql` in staging.
