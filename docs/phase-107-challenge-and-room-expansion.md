# Phase 107 — Challenge and Mission Room Expansion

## Goal

Strengthen the core learner experience with more original CTF material and practical rooms that require evidence-based reasoning. Preserve the existing six CTF disciplines, the server-authoritative scoring model and the browser-only safety boundary.

## Interactive Mission Room: 12 investigations

The six existing foundation rooms remain:
- Linux Access Review
- Network Service Exposure
- Web API Authorization
- SOC Alert Correlation
- Digital Forensics Timeline
- Python Log Triage

Six advanced rooms have been added:
1. **Cloud Access Review** — identify anonymous bucket access, remove an excessive IAM action and restore the public-access boundary.
2. **Directory Trust Review** — trace nested group privilege, review unconstrained delegation and apply least privilege to a service identity.
3. **Pipeline Trust Review** — identify an unsafe pull-request workflow trust boundary, reduce token permissions and pin third-party actions immutably.
4. **Connected Device Review** — assess wireless onboarding, exported mobile components and firmware signature verification.
5. **Safe Malware Triage** — interpret a synthetic process tree, identify a registry persistence clue and preserve evidence before cleanup.
6. **Incident Containment Room** — correlate suspicious identity events, scope the endpoint and choose a session-revocation action.

Each advanced room contains three sequential checkpoints. The learner must verify the current checkpoint before the next becomes available. Each checkpoint includes synthetic evidence, a focused task, three progressive hints, an explanation and a professional takeaway. Room answers and hints remain available while the learner switches rooms in the current browser session.

These rooms are practice-only. They do not award XP or competitive CTF points. No real host, network, account, device, binary or external website is contacted. A completed room is not a certification or proof of professional mastery.

## Six expert CTF challenge drafts

One expert draft has been authored for each agreed discipline:

| Discipline | Draft |
|---|---|
| Web Exploitation | The Tenant Boundary |
| Cryptography | The Nonce Ledger |
| Reverse Engineering | The Relocation Trace |
| Binary Exploitation | The Mitigation Audit |
| Forensics | The Evidence Ledger |
| OSINT & Misc | The Mirror Provenance |

The browser-safe catalogue contains each prompt, evidence artifact, task, prerequisites, hints and safety boundary. The entries are marked `draft`, so they are excluded from published category counts and direct challenge routes. The existing learner-facing catalogue remains at 30 published challenges.

The migration `202612060001_phase107_expert_challenge_drafts.sql` inserts the same six records into the database with `status = 'draft'`. It contains no expected flags, hashes or walkthroughs.

## Private-answer release gate

Do not promote these drafts to `published` until all of the following are complete:
- Create a fresh high-entropy flag for each challenge; never reuse historical flags.
- Write a reproducible private walkthrough and defensive notes.
- Independently solve each prompt using only the public evidence and hints.
- Add the six entries to the ignored administrator-owned `supabase/private-content.json` file.
- Apply the draft metadata migration to the intended Supabase project.
- Promote the records to published only as part of the same controlled release.
- Run `npm run private:load` from a trusted administrator environment.
- Test authenticated flag submission, rate limiting, first-solve scoring and post-solve walkthrough reveal.

The private-content loader expects an exact match between published database challenge IDs and the administrator-owned private file. Do not add these draft slugs to the private file while they remain drafts, and do not weaken the loader's exact-ID check.

## Automated validation

Tests cover:
- Twelve unique mission IDs.
- Three checkpoints in each of the six advanced rooms.
- Evidence, accepted answers, three progressive hints and debriefs for every checkpoint.
- Normalized answer checking and bounded hint progression.
- CYRO receives only the selected room's first-checkpoint context, never answer keys or hints.
- Six unique expert drafts, one per category.
- Drafts remain absent from published category lists and direct challenge routes.
- Published CTF counts remain unchanged at 30.

## Scope and non-goals

This phase does not change Supabase production data, publish the six draft challenges, alter CTF scoring, add XP to practice rooms, create a live shell, execute malware, scan networks or deploy real cloud/device resources. The database migration is versioned in Git and must be reviewed and applied separately when the backend release is ready.
