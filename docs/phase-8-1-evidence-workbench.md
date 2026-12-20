# Phase 8.1 — Evidence workbench

## Purpose
Make the Phase 8 synthetic investigation cases meaningfully investigable before adding more case volume. Learners should be able to inspect and correlate evidence, not only open raw files and answer prewritten questions.

## Implemented
- Added a searchable, cross-source event table to Dataset Investigation Practice.
- Exposed UTC timestamp, event ID, source file, actor, asset, action and outcome as distinct columns.
- Added full-text filtering across event fields and source-file filtering.
- Added oldest-first and newest-first timeline ordering.
- Added a one-action filter reset.
- Retained the original evidence files, SHA-256 fixture digests, downloadable artifacts, deterministic practice checks, hints, explanations, report export and reset.
- Kept the experience session-only and unscored. No competitive points or verified lab completions are awarded.

## Safety and integrity
- The workbench parses only the bundled, maintainer-generated synthetic JSONL fixtures.
- It does not fetch external URLs, execute evidence, contact real targets or expose host files.
- The browser bundle still contains practice answers. These cases remain unsuitable for competitive scoring.
- The current report rubric remains self-review only; it is not an automated or independent analyst assessment.

## Acceptance checks
1. All three existing cases load without runtime errors.
2. The event table shows every event from all evidence files.
3. Search finds event IDs, actors, assets, actions, outcomes and source names.
4. Source selection narrows the table without changing the original fixture.
5. Timeline order is deterministic; equal timestamps use event ID as a stable tie-breaker.
6. Clearing filters restores all records in oldest-first order.
7. Existing answer checks, hint/explanation controls, downloads, report export and reset remain available.
8. No browser-side practice result is represented as a verified lab completion or competitive score.

## Next
The next quality increment should add analyst-grade tasks that require evidence synthesis rather than simple counts and first/last event lookup: competing hypotheses, timeline reconstruction, false-positive analysis, confidence statements, and response recommendations. Each case must have an independently authored answer key and QA sign-off before publication. Mixed-format evidence should be introduced only with safe, browser-compatible parsers and clear provenance.
