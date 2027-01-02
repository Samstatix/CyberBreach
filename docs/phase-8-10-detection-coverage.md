# Phase 8.10 — Detection Coverage and Gap Analysis

## Delivered
- Reviewed starter ATT&CK technique catalog for Valid Accounts (T1078) and Account Manipulation (T1098).
- Rule-to-technique mapping distinguishes a broad review signal from technique-specific detection.
- Coverage states distinguish partial coverage from a gap.
- Candidate references are counted separately from detection coverage.
- Per-technique validation steps and JSON export are available in the investigation workspace.

## Initial assessment
- T1078 is a gap: successful sign-in candidates exist, but there is no contextual detection for suspicious valid-account use.
- T1098 is partial: a generic permission-grant review rule exists, but it does not identify the changed account attribute or establish unauthorized activity.
- Repeated denied sign-ins and denied reads remain unmapped behavioral signals; they are not automatically assigned ATT&CK techniques.

## Limitations
- This is a small reviewed starter catalog, not a complete ATT&CK coverage assessment.
- A mapped rule is not necessarily effective; validate with representative, independently labelled data.
- ATT&CK candidates remain leads for analyst review, not confirmed techniques.
- Coverage is limited to the rules and techniques explicitly listed.

## Tests
- Gap versus partial status.
- Missing related rule downgrades a technique to gap.
- Rule mapping and unmapped signal handling.
- Duplicate rule ID rejection.
