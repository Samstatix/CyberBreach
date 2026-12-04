# Phase 104 — Faction Headquarters

## Purpose
Provide a dedicated home base for each of the three CyberBreach paths. The HQ is a mission selector and coordination surface, not a separate product or account system.

## Shared platform behavior
- New authenticated route: `/hq`, available from the persistent application navigation.
- Faction identity is read from the existing `get_faction_status()` RPC.
- Seasonal faction standings use `get_faction_leaderboard()`; public seasonal learner standings use `get_faction_personal_leaderboard()`.
- Personal seasonal leaderboard rows respect the existing profile visibility setting.
- Permanent XP and progression continue to use the existing progression service.
- The page reuses existing Academy, CTF, lab, research, battle and community routes. It creates no duplicate curriculum or scoring tables.

## Sentinel HQ — AEGIS
- Defensive operations board.
- Incident response, threat hunting, digital forensics and Academy routes.
- Blue-vs-Red seasonal score and Sentinel seasonal contributor board.

## Phantom HQ — VEX
- Authorised offensive testing and research board.
- Purple Team simulation, CTF, controlled lab workbench and battle preparation.
- Blue-vs-Red seasonal score and Phantom seasonal contributor board.
- Copy reinforces permission-based testing and safe practice.

## Rogue HQ — NULL
- Independent learning workspace.
- Learning path finder, lab workbench, AI security research and personal progression.
- Rogue is not included in the Blue-vs-Red war score; it retains access to teams, duels, team battles and community.

## Coordination and limitations
- Team workspace and battle arena are linked directly from each HQ.
- Team chat is explicitly identified as not yet enabled. Existing community teams currently support membership and invitations; no fake chat UI or message persistence is presented.
- No fabricated mission completion, activity, rank or online status is displayed.

## Validation
- factionSystem.test.ts checks the HQ route, navigation, all three path configurations, existing operational routes and live RPC integrations.
- CI validates TypeScript, application tests, dependency audit and production build.
