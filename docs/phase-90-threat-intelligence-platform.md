# Phase 90 — Threat Intelligence Platform

## Overview
Phase 90 provides workspace-managed threat indicators and enriches newly ingested security events with known indicators of compromise (IOCs). It supports IP addresses, domains, URLs, email addresses, MD5, SHA-1 and SHA-256 hashes.

## Indicator lifecycle
- Owner, admin or security lead adds an IOC with source name, optional reference, confidence, risk score, tags and optional expiration.
- Values are normalized to lowercase for matching. Hashes and IP addresses receive format validation.
- Indicator updates are upserts on workspace, type and normalized value.
- Analysts and auditors can view indicator records and match counts; governance roles can enable/disable indicators.

## Event enrichment
The database trigger extracts IOC candidates only from explicitly named event payload keys (IP, domain/hostname, URL, email and hash fields) plus the event asset tag as a hostname candidate. It matches exact normalized values within the same workspace. Expired or low-confidence indicators are ignored. Every match is recorded. A SOC alert is generated only when both risk score is at least 85 and confidence is at least 80.

## Security
Indicator and match tables are tenant-scoped, RLS-enabled and have no direct browser table grants. Management uses authenticated governance-role RPCs. Event enrichment is trigger-only; it does not accept arbitrary URLs, fetch remote feeds, or execute vendor code.

## Boundaries
This phase supplies a curated IOC registry and exact-field enrichment. It does not automatically download third-party feeds, perform DNS/WHOIS lookups, sandbox files or attribute threat actors. Feed connectors and enrichment workflows can be added after provider licensing and source validation.

## Deployment
Apply `202612040006_company_threat_intelligence.sql` and run `026_company_threat_intelligence.sql` in staging.
