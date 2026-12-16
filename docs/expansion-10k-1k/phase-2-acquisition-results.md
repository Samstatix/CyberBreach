# Phase 2 — Official archive mining results

Date: 2026-12-16  
Branch: `expansion-10k-ctf-1k-labs-phase-1`

## What was mined

Recursive Git tree snapshots were fetched from the official GitHub APIs and parsed locally within the workflow.

| Archive | Verified tree candidates | Selection rule |
|---|---:|---|
| [pwncollege/ctf-archive](https://github.com/pwncollege/ctf-archive) | 869 | One record for each challenge directory containing `REHOST.md` |
| [google/google-ctf](https://github.com/google/google-ctf) | 280 | One record for each challenge README directly under a year/quals, finals or beginners folder |
| **Total source candidates** | **1,149** | Machine-readable discovery leads |

### Source snapshots
- pwn.college commit: `f18e469a0d04537a8672ac286bcfae107b348b1e`
- Google CTF commit: `3aae686bc6fc976304c7d50b9c3b6b6ada3613a7`

### Rights findings
- GitHub repository metadata returns no repository-level license for pwncollege/ctf-archive. Its archive instructions emphasize credit to individual challenge authors, but that is not a redistribution grant. All 869 candidates remain rights-pending.
- Google/google-ctf has an Apache-2.0 repository license. That license does not automatically clear third-party dependencies, contributed artifacts or every challenge component. All 280 candidates remain rights-pending pending folder/artifact review.
- A filename-based same-leaf-name comparison found zero matches across the two snapshots. This is only a preliminary check; semantic deduplication is still required.

## Candidate-index controls

The 1,149 records are stored in `data/source-candidates/ctf-archive-candidates-2026-12-16.jsonl`. Each record includes:
- unique source-local candidate ID;
- upstream path and canonical file URL;
- immutable source commit;
- title and tentative discipline hint;
- rights-pending status and discovery-only status;
- explicit false values for both CyberBreach content counters.

A dedicated validator and automated tests have been added. It rejects duplicate IDs, missing provenance, non-HTTPS source URLs, malformed commit SHAs, rights-cleared discovery records and candidates incorrectly counted as CyberBreach content.

## Existing platform inventory inspected

From the current base branch source:
- 30 published CTF challenges are documented in the learning standard.
- 48 challenge metadata entries are present in the browser catalogue (36 direct entries plus 12 beginner-batch entries); draft records are not published counts.
- The Labs landing page contains 33 internal lab launch entries and five external platform referrals.
- The guided lab self-check file contains six exercises.

These are different measures and must not be added into one inflated total. The database and deployment should be queried separately for authoritative published totals.

## What this phase does not claim

- No upstream challenge artifact has been copied or rehosted.
- No external platform prompt, flag or walkthrough has been imported.
- The 1,149 candidates do not count toward the 10,000 CTF target or 1,000 practical-lab target.
- No 1,000-lab completion claim is made.

## Next acquisition work

1. Inspect each candidate's README, description, REHOST instructions, author and artifact inventory.
2. Identify exact license and dependency status per challenge.
3. Deduplicate against the current CyberBreach catalogue and other source archives.
4. Select records with a clear redistribution basis; retain link-only records separately.
5. Build original browser-first equivalents where reuse is not authorized.
6. Run artifact, answer, safety and schema verification before promotion.
