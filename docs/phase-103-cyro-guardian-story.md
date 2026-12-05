# Phase 103 — CYRO, The Breach and Guardian onboarding

## Purpose
Establish one consistent narrative foundation across the public landing page, first-run onboarding, faction command interface, faction headquarters and CYRO learning assistant.

## Canonical world
- **The Protocol** was a shared framework of rules and safeguards that kept the connected digital world coordinated and trusted.
- **The Breach** fractured the Protocol-governed world, compromised systems and identities, and exposed how fragile the digital order had become.
- **Cloudfall** appeared in the aftermath of The Breach. It is an unknown domain shaped by unfamiliar technology that no faction fully understands.

## Faction perspectives
- **Sentinel** protects the Protocol and values responsibility, stability and resilience. Many Sentinels believe the Phantoms helped cause The Breach. This is a faction belief, not established fact.
- **Phantom** distrusts restrictions that go unquestioned, challenges assumptions through authorised testing and investigates the truth about The Breach. Phantom is not a villain.
- **Rogue** follows curiosity toward Cloudfall to understand unfamiliar technology, not to gain power or control it.

The disagreement is ideological. No faction is automatically right, no faction is inherently evil, and no faction has the complete truth.

## Character identities
- **CYRO:** neutral central guide and narrator. CYRO helps learners understand the setting, cybersecurity concepts and the platform without taking a faction's side.
- **AEGIS:** Sentinel / The Shieldbearer.
- **VEX:** Phantom / The Challenger.
- **NULL:** Rogue / The Wayfinder.

Guardians are path mentors inside the shared CyberBreach platform, not separate AI agents or separate accounts.

## Learner promise
A selected path changes narrative identity and guidance only. It never restricts curriculum access. Every learner can use every Academy subject, lesson, lab, CTF category, competition and research area.

## Public first contact
Before account creation, visitors can open a public CYRO channel from the landing-page hero. This short, scripted briefing answers three introductory questions: what the platform offers, what happened to the network, and whether a beginner can start. It requires no account and does not pretend to be a live AI conversation. Visitors can close it, continue exploring or enter the sign-up flow.

The landing page uses a story-led hero, responsive navigation and clear routes into the platform, world history, CYRO and the Guardians. The public hero communicates both the fictional setting and the real cybersecurity-learning purpose.

## First-run transmission
After successful sign-up and authentication, the onboarding gate verifies the current user before rendering the dashboard. This prevents a new account from briefly seeing the workspace before onboarding begins.

CYRO's orientation is delivered as four short, progressive transmissions:
1. CYRO's neutral role.
2. The Protocol.
3. The Breach and Cloudfall.
4. The three faction perspectives and the open-learning promise.

The learner can reveal a message immediately, continue through the sequence or skip to Guardian discovery. The sequence respects reduced-motion settings. After path confirmation, the learner reads a Guardian-specific welcome and first objective, then explicitly chooses when to enter the workspace. No automatic timeout advances past the welcome.

## First-run experience
1. **Arrival:** initialize the secure channel and CYRO visual identity.
2. **CYRO transmission:** introduce the Protocol, The Breach and Cloudfall, then explain the three ideological perspectives.
3. **Guardian discovery:** present AEGIS, VEX and NULL with their beliefs, motivations and distinct guidance.
4. **Path confirmation:** let the learner select a personal learning path and confirm it.
5. **Guardian welcome:** the selected Guardian gives a tailored welcome and a first objective.
6. **Personal workspace:** open the existing dashboard, themed by the saved `preferred_path`. CYRO remains available platform-wide for general learning support.

The learner can skip the introductory transmission and continue to Guardian discovery. Reduced-motion preferences must be respected.

## Data and application boundaries
- `profiles.preferred_path` stores the personal learning preference.
- `profiles.onboarding_version`, `cyro_intro_seen_at` and `onboarding_completed_at` record first-run completion.
- `complete_my_onboarding` saves the authenticated learner's preference. It does not enrol the learner in seasonal faction competition.
- `choose_faction` remains the separate seasonal competition membership operation.
- Existing learner accounts are not forced through first-run onboarding again.
- Dashboard and application-shell theming use the saved personal preference, falling back to seasonal membership where appropriate.

## Implementation scope
- Shared canonical lore lives in `apps/web/src/features/story/cyberBreachLore.ts`.
- Public landing page introduces the world and Guardian philosophies.
- `OnboardingGate` uses the shared Guardian profiles and displays a Guardian-specific welcome and first objective.
- Faction command and headquarters interfaces use CYRO terminology, not the retired ECHO identity.
- The CYRO Edge Function receives the same canon and must distinguish faction beliefs from established story facts.
- Tests assert Guardian names, neutral CYRO behaviour, open curriculum access and absence of retired ECHO branding in active interfaces.

## Release notes
- Continue development on `feature/public-landing-cyro-onboarding` and PR #102.
- Keep PR #103 (the separate story-campaign implementation) out of this release path; it is not required for the narrative foundation.
- Apply the onboarding migration `202612050001_cyro_guardian_onboarding.sql` to the connected Supabase project before deploying the PR.
- The historical Phase 102 migration filename is retained for migration history; it does not determine the current guide identity.
