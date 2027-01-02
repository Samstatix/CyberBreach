# Phase 88 — Detection Rules Engine

## Overview
Phase 88 evaluates new normalized security events against tenant-defined, deterministic rules and creates SOC alerts for matches. Evaluation runs in a database trigger after a new event is committed, so the SIEM and EDR adapters do not need vendor-specific detection logic.

## Rule condition DSL
Rules use a bounded JSON object with AND semantics across every supplied condition:
- `severity_in`: array of canonical severities.
- `event_type_in`: array of exact event type strings.
- `asset_tag_contains`: case-insensitive substring match.
- `title_contains`: case-insensitive substring match.
- `description_contains`: case-insensitive substring match.

Example:
```json
{
  "severity_in": ["p1", "p2"],
  "event_type_in": ["malware_detected", "suspicious_process"],
  "asset_tag_contains": "workstation"
}
```
Only allow-listed keys and bounded values are accepted. No SQL, regular expressions, dynamic JSON paths or executable expressions are accepted.

## Lifecycle
1. Workspace owner, admin or security lead creates a rule.
2. A newly ingested event triggers evaluation against enabled rules in the same workspace.
3. A matching rule creates a SOC alert with source attribution, rule name, event context and an audit event.
4. A unique workspace/rule/event constraint prevents duplicate match records.
5. Analysts triage the generated alert through the existing SOC queue.

## Security
Detection rules and match records are tenant-scoped, RLS-enabled and inaccessible through direct browser table grants. Rule administration uses authenticated, role-checked RPCs. Trigger evaluation runs only as a database trigger and is not exposed as a callable client RPC. The rule evaluator performs no network requests or external actions.

## Boundaries
This phase implements deterministic single-event matching. Multi-event correlation, baselining, anomaly detection, threat-intelligence enrichment and automated response are separate later phases.

## Deployment
Apply `202612040004_company_detection_rules_engine.sql`, then run `024_company_detection_rules_engine.sql` in staging. New events will be evaluated automatically after migration.
