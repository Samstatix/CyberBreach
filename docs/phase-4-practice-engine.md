# Phase 4 — generated practice and quality control

## Shipped in this branch
- Ten deterministic, offline skill templates with 1,000 selectable instances each (10,000 instance identifiers).
- Immediate answer feedback, hints, explanations, navigation and reset in CTF Arena.
- No XP, ranking, rewards, or private answer claims: generated answers are intentionally client-visible. These are practice variants, not 10,000 individually authored or reviewed CTFs.
- Repaired all 20 misaligned batch 002 artifacts and added schema validation across both batches.
- Account-keyed lab workspace, per-lab loading guard, sanitization of retrieved task data, bounded notes, and disabled editing/navigation while saving. Unsaved notes remain in the current workspace when switching labs; account changes discard them.
- Automated generator coverage, known-answer fixtures and lab progress sanitizer tests.

## Inventory distinction
| Type | Count | Meaning |
|---|---:|---|
| Practice variants | 10,000 | Generated from 10 skill templates; client self-check |
| Original CTF candidates | 30 | Awaiting review and private scoring |
| Original evidence labs | 20 | Static, guided, unscored |
| Third-party dataset leads | 38 | Metadata only, not imported |

## Remaining release gates
CI and Vercel preview checks, real browser smoke tests, staging migration and account sync test, independent content review, secure score provisioning, runtime-backed labs, production release in dependency order. Cross-device simultaneous editing is last-write-wins; no conflict resolution yet.
