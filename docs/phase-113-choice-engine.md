# Phase 113 — The Choice Engine

## Purpose
Give each completed Guardian campaign a reflective, non-graded decision. The learner's selected personal path recommends the first campaign, but every campaign remains available and every curriculum subject stays open.

## Learner experience
- Integrate the three existing campaigns: Signal in the Noise (Sentinel), The Glass Protocol (Phantom) and Cloudfall (Rogue).
- When a campaign's three evidence-led chapters are complete, reveal its reflective choice.
- Sentinel receives **The Sealed Record**: how should AEGIS handle an unverified archive that predates The Breach?
- Phantom receives **The Rule Under Glass**: what should VEX recommend after an authorised review exposes a weakness?
- Rogue receives **The Cloudfall Signal**: how should NULL approach unfamiliar technology?
- Each reflection offers three defensible approaches. None is marked correct or incorrect.
- Choices can be revisited. The current selection and revision count are retained.

## Data integrity
- Add an account-owned current-selection table and append-only choice-event history.
- The server validates campaign, decision and choice IDs against a private allow-list table.
- RPCs derive the learner identity from `auth.uid()`; browser writes to the tables are revoked.
- Guest reflections are stored locally on the current browser and are not represented as account-synchronized.
- No XP, level, achievement, CTF score or seasonal faction contribution is awarded or modified.
- The contents and meaning of the Sentinel archive remain unresolved. A decision to investigate it does not prove any faction caused The Breach.

## Safety and narrative boundaries
All campaign evidence remains synthetic and offline. Phantom is an ideological challenger, not a villain. Cloudfall is an unknown to understand, not a resource to claim. CYRO remains a neutral narrator.

## Release
Migration: `202612070002_story_reflection_decisions.sql`. Apply only after review in staging. No production database migration or deployment is performed by this phase.
