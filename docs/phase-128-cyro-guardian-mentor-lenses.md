# Phase 128 — CYRO Guardian Mentor Lenses

## Goal

Make the three Guardians useful as distinct learning perspectives inside CYRO without turning faction identity into a permission system, changing seasonal membership or presenting one faction as objectively right.

## Canonical perspectives

### Sentinel — AEGIS, the Shieldbearer
- Start with the asset and the people who depend on it.
- Identify risk from evidence, preserve information and choose proportionate defensive controls.
- Reflection: what is protected, what evidence supports the risk, and what control reduces harm?
- Boundary: protect privacy and avoid disruptive changes before understanding their impact.

### Phantom — VEX, the Challenger
- Challenge assumptions through disciplined, authorised testing.
- State a hypothesis, confirm scope, collect reproducible evidence and explain impact responsibly.
- Reflection: which assumption could fail, what is authorised, and what evidence would make a finding reproducible?
- Boundary: test only where permission is explicit; never turn learning into unauthorised access or disruption.

### Rogue — NULL, the Wayfinder
- Follow curiosity while separating observation from interpretation.
- Map what is known and unknown, then choose a safe observation that reduces uncertainty.
- Reflection: what is known directly, what remains unknown, and what safe observation could help?
- Boundary: respect privacy and keep experiments inside controlled environments.

The identities and philosophies remain consistent with the existing CyberBreach lore. These are different approaches to thinking, not hero/villain alignments.

## Learner experience

The CYRO adaptive learning plan now includes an interactive Guardian Mentor Lenses panel:
- Three selectable Guardian perspectives.
- A short teaching approach for each Guardian.
- Three reflection questions.
- One practice prompt.
- An explicit safety boundary.
- A link back to Guardian HQ.
- A clear distinction between the saved personal path and a temporary lens.

A learner's saved personal path is loaded through the existing authenticated `get_my_onboarding_state()` RPC. Selecting a different lens adds a temporary `mentor` query parameter to the current page. Removing that parameter returns to the saved path. The selection does not call the onboarding write RPC and does not change seasonal faction membership.

## CYRO integration

The web client sends only the allowlisted Guardian path identifier to the Edge Function. The server validates it against `sentinel`, `phantom` and `rogue`, then derives the actual teaching context from server-owned definitions.

CYRO receives the philosophy, learning approach, reflection questions, practice prompt and safety boundary. It should apply one useful question or prompt when relevant rather than repeating the full checklist in every answer.

CYRO remains one neutral assistant:
- It does not impersonate AEGIS, VEX or NULL.
- It distinguishes faction beliefs from established facts.
- It never treats a temporary lens as a change to saved identity.
- It never limits access to Academy subjects, labs, CTF categories or research areas.
- It does not determine guilt, canon or story outcomes from a Guardian perspective.

## Security and privacy

- No new database table, migration or RPC is introduced.
- Saved path reads use the existing authenticated onboarding RPC.
- The Edge Function accepts only a fixed Guardian identifier, never client-supplied free-text teaching instructions.
- Temporary selection is represented in the current page URL; it is not persisted as a profile change.
- The feature does not alter seasonal membership, access controls, XP, achievements, leaderboard scores or assessment results.

## Tests

- `guardianMentorLenses.test.ts` checks the three canonical Guardians, distinct lens data, reflection prompts, safe boundaries and identifier allowlisting.
- `pageGuide.test.ts` checks saved-path use, temporary override, same-as-saved selection, invalid query rejection and absence of inferred identity when no saved path exists.
- CI runs TypeScript, application tests, security scanning, Edge Function validation, dependency audit and production build.

## Deployment

No database migration is required. Deploy the frontend and updated `cyro-assistant` Edge Function after the Phase 127 dependency chain is merged and deployed.

The Phase 128 implementation is authored in this branch and has not been deployed to production.
