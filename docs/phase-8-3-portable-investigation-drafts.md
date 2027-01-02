# Phase 8.3 — Portable Investigation Drafts

This increment builds on the Advanced Investigation Engine and keeps draft handling browser-local.

## Delivered
- Save an incomplete investigation as a versioned JSON draft without requiring a completed handover.
- Restore a draft into the matching synthetic case.
- Bind each draft to the case identifier and source evidence digest so it cannot silently attach to another case or changed evidence pack.
- Strictly validate imported fields, hypothesis identifiers, decision identifiers, event citations, duplicate selections and bounded text.
- Keep handovers separate from working drafts; the existing completion requirements and human-review disclaimer remain unchanged.

## Privacy and trust boundaries
- Drafts are downloaded and imported by the learner; no server or account persistence is introduced.
- Imported JSON is treated as untrusted input and is never rendered as HTML or executed.
- Files above 100 KB are rejected by the interface.
- Drafts remain practice-only and do not award XP, competitive credit, certifications or verified-lab counts.
- A matching digest proves only that the draft references the bundled evidence version; it does not prove the analyst's conclusions are correct.

## Verification
Run `npm run typecheck`, `npm test`, `npm run build` and `npm run security:scan`.
Tests cover unfinished-draft round trips, wrong-case and changed-digest rejection, unknown and duplicate event references, unexpected fields, invalid assessment values and oversized text.
