# Phase 113 — Interactive Story Decisions

## Purpose

Turn the Phase 112 Story Chronicle into a personal investigation. Learners can make choices at unlocked story moments, see the trade-offs and retain a local record of their current route.

## Decision moments

1. **The First Response** — available with *A Signal in the Noise*: stabilise the perimeter, challenge the first explanation or trace the signal.
2. **What Must Be Preserved?** — available with *The Evidence Trail*: preserve volatile records, corroborate an account or map system context.
3. **The Cloudfall Approach** — available with *Coordinates Beyond the Protocol*: establish safe boundaries, run a controlled exploration or build a shared investigation.

Every choice includes a description, a route consequence and a short personal perspective. A learner may reconsider a choice; the most recent valid choice for each decision is retained.

## Boundaries

- Decisions are personal narrative notes, not faction enrollment, skill assessments or proof of technical competence.
- They do not rewrite shared CyberBreach history, decide who caused The Breach, award XP, change progression or restrict access to any learning area.
- Locked story moments cannot be selected before their chapter is unlocked.
- CYRO can explain trade-offs but does not choose on the learner's behalf or reveal future story content.
- Choices are stored in versioned browser local storage, with a separate key for each authenticated account and a separate guest journal. They remain device-local and are not server synchronized or available on other devices. The UI states this limitation clearly.
- Local data is validated against the known decision and choice catalog when restored. Unknown IDs, malformed records and invalid timestamps are ignored.

## Implementation

- `storyDecisions.ts` defines the typed catalog, validation, save/reconsider and summary functions.
- `ChroniclePage.tsx` renders accessible choice controls only after the relevant chapter unlocks.
- The existing Chronicle route and progression engine are reused; no database migration or new XP event is introduced.
- CYRO's Chronicle guide includes decision coaching that explains trade-offs without deciding for the learner.

## Validation

Unit tests cover catalog structure, valid saves, reconsideration, invalid identifiers, malformed restored records, account/guest storage isolation, out-of-order timestamps, invalid replacement timestamps, stable summaries and unknown decision lookup. The existing CYRO route test covers the new coaching action. CI must pass before this phase is merged.
