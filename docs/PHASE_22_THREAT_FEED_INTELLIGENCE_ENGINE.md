# Phase 22 — Threat Feed Intelligence Engine

## Scope
Phase 22 adds tenant-scoped threat-source registration, provenance metadata, normalized batch ingestion and an auditable ingestion history. It builds on the existing IOC indicator and match tables.

## Important boundary
This release accepts normalized JSON records supplied by an authorized workspace operator. It does not fetch arbitrary URLs, execute feed content, or automatically poll external providers. A source reference is provenance metadata, not a network request target.

## Supported source labels
- manual-json
- normalized-stix
- normalized-csv

These labels describe the upstream format after normalization. The importer accepts a normalized JSON array regardless of the upstream transport or original file format.

## Normalized record schema
Each array element must be an object with:
- indicator_type: ip, domain, url, email, md5, sha1, sha256
- value: indicator value
- confidence: optional integer 0–100
- risk_score: optional integer 0–100
- tags: optional array of strings
- source_reference: optional source URL or record reference
- expires_at: optional ISO-8601 timestamp

A batch is limited to 500 records. Invalid records are rejected independently; accepted records continue. Confidence is capped by the configured source trust score. The existing IOC validation and uniqueness constraint perform value validation and deduplication.

## Governance and audit
- Only owner, admin and security_lead can register/disable sources or ingest batches.
- Analyst and auditor roles can view source and run history.
- All tables have RLS enabled and direct browser table privileges revoked.
- All reads and writes are through authenticated, membership-checked RPCs.
- Source changes and batch results are recorded in the workspace audit log.
- Each run stores received, accepted/updated and rejected counts plus a bounded error summary.

## Operational safety
- No arbitrary URL fetch, SSRF, remote code execution or automatic execution of imported content.
- Source URL is stored as metadata only.
- TLP labels are metadata and must be respected by operators when sharing intelligence.
- Feed confidence is not treated as attribution confidence.
- A matching IOC remains an investigative lead, not proof of compromise.

## Verification required
Apply Phase 20 and Phase 21 prerequisite migrations first. Then:
1. Verify RLS and RPC grants.
2. Test cross-workspace source access denial.
3. Test owner/admin/security_lead ingestion and analyst/auditor denial.
4. Test duplicate IOC upsert and confidence capping.
5. Test malformed records, invalid hashes/IPs, expiry parsing, non-array tags and 501-record rejection.
6. Confirm per-record failures do not discard valid records in the same batch.
7. Confirm audit log and feed run counters agree.
8. Run full typecheck, test suite, build and browser workflow.

## Follow-on
A later phase can add provider-specific authenticated connectors and scheduled polling. Those integrations must use a strict provider allowlist, server-side credentials, bounded response sizes, timeout controls, provenance retention and explicit SSRF protections.
