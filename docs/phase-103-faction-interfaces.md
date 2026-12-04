# Phase 103 — Three faction interfaces and dashboards

## Interface principles
Each faction has its own visual environment while sharing the same identity, authentication, curriculum, scoring services, labs, CTF, battles, community and permissions. A faction is a presentation and community identity, not an access-control boundary.

## Sentinel — established defensive command interface
- Preserves the existing CyberBreach dashboard and dark blue/cyan operational shell.
- Focuses on intelligence, defence, forensics, resilience and clear operational information hierarchy.

## Phantom — offensive operations console
- Red and charcoal visual identity with angular surfaces, compact mission labels and a tactical radar motif.
- Home dashboard includes authorised offensive-security training, recon, validation and battle entry points.
- Safety note reinforces permission-based practice and responsible disclosure.

## Rogue — independent exploration workspace
- Violet visual identity with a softer, open workspace, orbit motif and modular exploration cards.
- Home dashboard foregrounds self-directed learning, guided labs, AI security research and community discovery.
- Independence does not remove access to teams, battles or community.

## Shared behavior
- AppShell obtains the signed-in user's faction through get_faction_status and applies the relevant shell identity.
- DashboardPage uses the same membership status to choose the Sentinel (existing), Phantom or Rogue dashboard.
- No fabricated player counts, progress statistics or live operation statuses are displayed.
- Existing Sentinel dashboard markup remains unchanged.
- Responsive breakpoints collapse mission/exploration cards and hero layouts for smaller screens.

## Validation
- factionSystem.test.ts checks faction identity, seasonal contribution rules, shell themes and the three dashboard render paths.
- TypeScript typecheck, application tests, dependency audit and production build run in GitHub Actions.