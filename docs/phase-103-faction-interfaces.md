# Three faction interfaces

The existing CyberBreach dark operational interface is retained for **Sentinel**. The three paths share the same application routes, learning content, account, XP, and permission model; faction selection changes the visual interface, not access to learning features.

## Sentinel — existing defensive command interface
- Retains the established dark operational shell, left navigation, sticky top bar and dashboard composition.
- Blue/cyan palette, precise information hierarchy and familiar operational-console styling.
- Identity: intelligence, defence, forensics and resilience.
- The original shell is intentionally the baseline rather than a new redesign.

## Phantom — offensive operations console
- Dark charcoal and deep burgundy base with signal red highlights.
- Sharper, angular controls, compact uppercase navigation and higher-contrast active states.
- Red-lit cards, command surfaces and tactical operations styling.
- Identity: ethical offensive security, penetration testing, vulnerability research and adversary simulation.

## Rogue — independent exploration workspace
- Deep ink and violet palette.
- Floating rounded navigation rail and softer, more open modular surfaces.
- More spacious card treatment and a less militarized visual language.
- Identity: independent learning, experimentation and self-directed mastery.

## Shared platform behavior
- The shell reads the signed-in user's current seasonal faction from the existing get_faction_status RPC.
- The selected identity applies to the shared shell and all existing platform routes.
- The same account, Academy, labs, CTF, battles, teams and progression remain available to all three factions.
- ECHO and guardian art can be refined independently of these shell themes.
- On mobile, all three interfaces preserve responsive navigation; Rogue's floating rail returns to a full-height drawer.

## Implementation
- apps/web/src/components/layout/AppShell.tsx selects and renders the faction interface.
- apps/web/src/features/factions/FactionCommandPage.tsx handles path selection and ECHO onboarding.
- apps/web/src/features/factions/factionSystem.test.ts checks the three interface variants and their selection logic.