# Phase 112 — The Living Story System

## Purpose

Connect the shared CyberBreach world, each learner's personal Guardian perspective and the learner's actual progress. The Story Chronicle is a narrative layer over existing activity records; it is not a second progression or scoring system.

## Learner experience

- Add a dedicated Story Chronicle at `/chronicle`, linked from the main navigation and the dashboard progress card.
- Present the shared history in six ordered archive chapters: The Protocol, A Signal in the Noise, The Evidence Trail, The Fracture Record, Three Angles, One Pattern and Coordinates Beyond the Protocol.
- Open the prologue for everyone. Unlock later fragments only when the existing progress snapshot meets their requirements.
- Show the shared record separately from a neutral reading or the learner's saved AEGIS, VEX or NULL perspective.
- Display the activity counts used by the story and the exact requirements for the next locked fragment.
- Keep the cause of The Breach unresolved. Faction perspectives are interpretations, not proof or a declaration of guilt.
- Keep every learning subject and platform feature open to every learner, regardless of personal path.

## Existing activity sources

The page consumes the existing `usePlayerProgress` snapshot:
- Academy lesson completions
- CTF challenges solved
- Operations missions completed
- Guided practice rooms completed
- Browser lab tasks completed

Hands-on activity is the combined count of Operations missions, practice rooms and browser lab tasks. The existing guided practice-room counter is browser-local; it is not represented as cross-device synchronized. The page labels this limitation when the account progress snapshot is synchronized. No activity is added by reading the Chronicle. No XP, challenge score, seasonal faction contribution or competition result is awarded or modified.

## Unlock sequence

| Archive fragment | Requirement |
| --- | --- |
| The Protocol | Available to everyone |
| A Signal in the Noise | 1 Academy lesson |
| The Evidence Trail | 1 hands-on activity |
| The Fracture Record | 1 CTF challenge solved |
| Three Angles, One Pattern | 3 lessons, 1 CTF solve and 1 hands-on activity |
| Coordinates Beyond the Protocol | 5 lessons, 2 CTF solves and 2 hands-on activities |

The unlock model is deterministic and derived from the progress snapshot. It does not create a separate story-completion table or pretend to have per-activity timestamps.

## Personal perspective

The saved onboarding `preferred_path` is read through the authenticated `get_my_onboarding_state()` RPC. Seasonal competition membership is not used as a fallback. When no personal path is available, the Chronicle displays a neutral reading. AEGIS, VEX and NULL change the interpretation only; the shared record and unlock requirements stay identical.

## CYRO integration

The floating CYRO companion now recognises `/chronicle` and offers user-triggered actions to explain the archive, identify the next requirement and compare faction perspectives. The Edge Function reads the authenticated `get_player_progress()` RPC for server-backed Academy, CTF, Operations and browser-lab counts. Guided practice-room progress is browser-local and is marked unavailable in the server snapshot; CYRO is instructed to ask rather than assume it is zero. The Edge Function has a dedicated Story Chronicle module instruction to separate shared canon from faction interpretation and never invent learner activity.

## Validation

- Unit tests cover the prologue, every unlock threshold, each supported hands-on activity source, cross-domain requirements, progress aggregation, invalid counts and all three Guardian perspectives.
- CYRO guide tests ensure the Chronicle route is recognised and its advice stays evidence-led.
- CI validates public-source security scans, Supabase Edge Function types, TypeScript, application tests, dependency audit and production build.

## Data and deployment

No database migration, new table, secret content or external service is introduced. The Chronicle reads the existing progression and onboarding RPCs. Existing guest/local progress is labelled as local or partial rather than being presented as a fully synchronized account record.
