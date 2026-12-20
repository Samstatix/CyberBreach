# Phase 8.6 — MITRE ATT&CK Candidate Mapping

## Delivered
- Conservative candidate mapping for successful sign-in records (T1078 Valid Accounts) and successful permission-grant records (T1098 Account Manipulation).
- Every candidate retains exact supporting event IDs, rationale, corroboration checklist and caveat.
- Dedicated ATT&CK mapping tab in the Advanced Investigation Engine.
- Explicit empty state where current evidence does not support a candidate.

## Guardrails
- Candidates are review prompts, not detections, confirmed techniques, attribution or incident verdicts.
- Successful sign-in and permission changes can be legitimate.
- Generic grant records do not justify a sub-technique assignment.
- Temporal proximity and backup events alone do not generate ATT&CK candidates.
- The mapping does not calculate severity or confidence.

## Verification
Tests cover candidate IDs, event references, required corroboration, normal-event caveats, generic-grant limitations and the no-candidate backup case.
