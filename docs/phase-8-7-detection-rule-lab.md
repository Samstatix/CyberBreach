# Phase 8.7 — Detection Engineering and Rule Validation

## Delivered
- Deterministic rule evaluator for normalized event records.
- Three practice rules: repeated denied sign-ins, repeated denied resource reads, and successful permission grants for change review.
- Exact event IDs retained for every finding.
- Sliding time-window evaluation with actor or asset grouping.
- Rule configuration validation for conditions, operators, thresholds and time windows.
- Detection workspace shows matched windows, rationale and false-positive limitations.

## Guardrails
- A match is a pattern match, not proof of malicious activity or data access.
- Rules are evaluated only against bundled fictional practice evidence.
- No automatic escalation, severity score, or incident verdict is produced.
- Production use requires source-specific normalization, tuning, representative testing and human approval.

## Verification
Tests cover known matches, event citations, rule validation, library evaluation and non-mutation of input events.
