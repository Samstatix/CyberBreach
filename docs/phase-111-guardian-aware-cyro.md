# Phase 111 — Guardian-Aware CYRO

## Purpose

Deepen CYRO's role as the neutral learning companion by allowing the assistant to understand the learner's saved personal path and offer an optional Guardian perspective. The learner should feel that the story, guidance and learning experience connect without turning CYRO into a faction agent.

## Personal path and seasonal membership

- The client reads `preferred_path` through the authenticated `get_my_onboarding_state()` RPC.
- The Edge Function independently reads the same authenticated onboarding state before constructing its system context.
- CYRO does not infer a personal path from `get_faction_status()` or seasonal competition membership.
- A missing, invalid or unavailable personal path falls back to neutral CYRO guidance.
- The personal path is a narrative and learning preference only. It never restricts Academy, CTF, Labs, Operations, Research, Community or Battle Arena access.

## Guardian lenses

- **Sentinel / AEGIS — The Shieldbearer:** responsibility, stability, protection and resilience.
- **Phantom / VEX — The Challenger:** question assumptions, examine evidence and test only with permission.
- **Rogue / NULL — The Wayfinder:** explore unfamiliar technology with care and curiosity.

The floating CYRO panel displays the saved personal path and offers one optional Guardian-lens action. CYRO remains neutral, does not impersonate a Guardian and does not present a faction belief as established fact. Guardians remain mentors within the shared platform, not separate AI agents.

## Route-aware guidance

Add dedicated CYRO guidance for:
- `/factions`: compare the three perspectives, explain personal path selection and distinguish it from seasonal membership.
- `/hq`: plan an achievable objective, understand the headquarters and compare the open learning paths.
- `/battles`: prepare for team play, understand scoring and review responsible competition behaviour.

Existing Academy, CTF, Labs, Operations, Progression, Research, Community and Dashboard guides remain intact. The optional Guardian-lens action is appended to the existing route suggestions when a personal path is available.

## Server-side grounding

The Edge Function obtains the personal path from the authenticated learner's onboarding RPC. The browser does not submit a Guardian identity or faction prompt that the server must trust. The server maps the verified path to a fixed, allow-listed Guardian teaching lens and explicitly instructs the model to remain neutral.

No database migration or new table is required. The updated `cyro-assistant` Edge Function source must be deployed separately before the server-side Guardian lens becomes active in the connected environment.

## Validation

- Unit tests cover all three Guardian mappings, the optional Guardian action, the absence of inferred seasonal membership, the open-curriculum promise and the dedicated Factions, HQ and Battles guides.
- CI validates TypeScript, application tests, Supabase Edge Function types, security scans, dependency audit and production build.
- No browser automation, production Supabase deployment, Vercel configuration change or migration is performed by this phase.

## Deferred side task

Deploy the updated `cyro-assistant` Edge Function and verify its authenticated onboarding lookup. This is intentionally separate from feature development. The existing Phase 106 story-campaign PR remains separate; its database migration and private answer provisioning are also deferred.
