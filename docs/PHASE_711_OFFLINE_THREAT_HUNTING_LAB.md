# Phase 711 — Offline Threat Hunting and Detection Engineering Lab

## Objective

Extend the SOC Investigation Workbench from log viewing into guided, evidence-led detection exercises. The learner can run a small set of transparent local rules against the event records already parsed in the browser.

## Capabilities

- Four built-in learning rules: suspicious PowerShell indicators, repeated authentication failures, repeated DNS queries, and outbound connections with a destination address.
- Event-level matching with explicit all/any condition logic.
- Threshold correlation grouped by source address or queried domain within a bounded time window.
- Findings include matched event IDs, observed count, grouping value, time range, detection rationale, common false positives, investigation steps and relevant ATT&CK tags.
- Findings are included in the downloadable case JSON report.
- Training sample includes repeat authentication and DNS activity so learners can see threshold detections, not only single-event matches.

## Scope and safety

- Runs in the browser against the current parsed event set; no remote lookups, network requests, telemetry, persistence, blocking or automated response.
- No arbitrary user-supplied rule code or regular expressions are evaluated.
- Rule count is capped at 100; each rule has at most 50 conditions; findings are capped at 1,000.
- Threshold rules require usable timestamps and a group-by value. They report the densest matching time window for each group.
- Detection matches are triage leads, not proof of malicious activity. False positives and validation steps are shown with each finding.
- This is a deliberately limited learning engine, not a full Sigma parser or production SIEM. It does not support full Sigma YAML, placeholders, filters, correlation syntax, backend conversion or every modifier.

## Standards and learning alignment

The rule model borrows the transparent detection concepts used by Sigma: metadata, log-source field matching, conditions, severity, false-positive notes and ATT&CK technique tags. It intentionally implements only a small, documented subset in TypeScript. Official Sigma documentation remains the source of truth for interoperable Sigma rule syntax.

## Test coverage

Vitest coverage includes:
- PowerShell indicator matching.
- Threshold correlation for repeated authentication failures.
- Time-window and group isolation.
- Missing timestamps and missing group keys.
- Repeated DNS matching and outbound destination review.
- Rule count limits and malformed rule handling.

## References

- Sigma rule specification: https://github.com/SigmaHQ/sigma-specification/blob/main/specification/sigma-rules-specification.md
- Sigma community rule repository: https://github.com/SigmaHQ/sigma
- MITRE ATT&CK data and tools: https://attack.mitre.org/resources/attack-data-and-tools/
