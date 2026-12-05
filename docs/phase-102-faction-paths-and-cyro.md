# Phase 102 — Faction paths, CYRO and seasonal rank

## Three identities
- **Sentinel (Blue):** protects the Protocol and values responsibility, stability, defence, forensics and resilience. Many Sentinels believe the Phantoms helped cause The Breach; this remains a faction belief, not an established fact.
- **Phantom (Red):** questions restrictions and assumptions, investigates the causes of The Breach, and practises ethical offensive security through authorised testing. Phantom is not a villain.
- **Rogue (Independent):** follows curiosity toward Cloudfall and explores unfamiliar technology. Rogue seeks understanding, not power or control.

The conflict is ideological, not a simple good-versus-evil struggle. No faction has the complete truth.

## CYRO and the Guardians
CYRO is the neutral central intelligence guide and narrator across CyberBreach. CYRO explains the world, helps learners understand cybersecurity and remains available for general platform guidance.

Three Guardians act as path mentors:
- **AEGIS** — Sentinel / The Shieldbearer.
- **VEX** — Phantom / The Challenger.
- **NULL** — Rogue / The Wayfinder.

Guardians are mentors within the shared platform, not separate accounts or independent AI agents. CYRO does not choose a side or present disputed faction beliefs as facts.

## Open learning access
A learner's selected path shapes identity, narrative and guidance only. Every learner can access every Academy subject, lesson, lab, CTF category, competition and research area. Faction selection must never be used as a curriculum permission boundary.

## Personal learning path and seasonal membership
- The profile's `preferred_path` is the learner's persistent personal learning preference.
- Seasonal faction membership is a separate, optional competition identity.
- Choosing a personal path during onboarding does not automatically enrol a learner in a seasonal competition.
- Seasonal membership controls Blue-vs-Red standings and faction headquarters access; it does not change the learner's preferred path or curriculum access.
- Rogue remains independent and is excluded from Sentinel-vs-Phantom faction totals.

## Seasonal membership rules
- Four-week faction seasons.
- A 72-hour opening enrollment/change window.
- Members may change their seasonal membership during that window.
- After it closes, membership is locked for the rest of the season.
- Students without membership can join later in the season, but cannot change after choosing.
- A new season requires a new season row; old membership and contributions remain historical.

## Underdog contribution and personal rank
- XP events from Academy lesson completions, verified CTF solves and battle results feed the seasonal faction contribution ledger.
- If a student's faction is smaller than the opposing faction, their contribution receives up to 1.25x credit.
- The multiplier is snapshotted when each contribution is earned; past points are not retroactively changed.
- The bonus contributes to the member's **personal seasonal faction rank** and the worldwide faction score.
- Raw Academy XP and the permanent individual XP leaderboard are never multiplied or reduced.
- Battle result participation XP (including losing-side participation) continues to feed faction contribution; underdog members receive the same catch-up multiplier.
- The faction contribution ledger is append-only and browser clients cannot write scores.

## Current MVP limitations
- Active-member counts currently use current-season membership records; a future activity heartbeat should distinguish truly active users from inactive accounts.
- Underdog multiplier is computed at event time. It does not retroactively revalue previously earned contributions.
- Season 1 is seeded by the migration for 28 days. A trusted admin workflow must create/activate later seasons.
- The faction command center and faction-specific dashboards are implemented; full team chat, battle rooms, faction HQ channels and the four consolidated leaderboard pages remain subsequent phases.
