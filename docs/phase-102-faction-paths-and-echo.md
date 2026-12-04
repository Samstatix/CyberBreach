# Phase 102 — Faction paths, ECHO and seasonal rank

## Three paths
- **Sentinel (Blue):** guardians of the network; intelligence, defence, forensics and resilience.
- **Phantom (Red):** masters of the unknown; ethical offensive security, testing, vulnerability research and creative problem-solving.
- **Rogue (Independent):** unbound learners; no Blue/Red faction-war membership, but full access to Academy, labs, CTF, duels and teams.

All paths can study every cybersecurity domain. Faction labels change the narrative and identity, not access to curriculum.

## ECHO and guardians
ECHO is the shared CyberBreach intelligence guide. The faction command page includes four visual states: neutral, Sentinel, Phantom and Rogue. Each state has a distinct geometric avatar treatment and faction accent. The application shell also picks up the selected faction's accent.

Three path guardians guide learners:
- **AEGIS** — Sentinel / The Shieldbearer.
- **VEX** — Phantom / The Infiltrator.
- **NULL** — Rogue / The Wayfinder.

ECHO is the central platform voice; guardians are path mentors, not separate accounts or AI agents.

## Seasonal membership rules
- Four-week faction seasons.
- A 72-hour opening enrollment/change window.
- Members may change their path during that window.
- After it closes, membership is locked for the rest of the season.
- Students without membership can join later in the season, but cannot change after choosing.
- A new season requires a new season row; old membership and contributions remain historical.
- Rogue is independent and excluded from Sentinel-vs-Phantom faction totals.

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
- The faction command center is implemented; full team chat, battle rooms, faction HQ channels and the four consolidated leaderboard pages remain subsequent phases.
