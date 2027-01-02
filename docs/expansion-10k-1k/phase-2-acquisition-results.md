# Phase 2 — Official archive mining results

Date: 2026-12-16  
Branch: `expansion-10k-ctf-1k-labs-phase-1`

## Source snapshots

| Source | Candidate records | Selection basis | Repository license status |
|---|---:|---|---|
| [pwncollege/ctf-archive](https://github.com/pwncollege/ctf-archive) | 869 | Challenge directories containing `REHOST.md` | No repository-level license declared |
| [google/google-ctf](https://github.com/google/google-ctf) | 280 | Challenge README directly under year/quals, finals or beginners | Apache-2.0 |
| [j00ru/ctf-tasks](https://github.com/j00ru/ctf-tasks) | 15 | Challenge README path filter | Apache-2.0 |
| [uclaacm/lactf-archive](https://github.com/uclaacm/lactf-archive) | 10 | Challenge README path filter | MIT |
| [Crusaders-of-Rust/corCTF-2023-public-challenge-archive](https://github.com/Crusaders-of-Rust/corCTF-2023-public-challenge-archive) | 39 | Challenge README path filter | AGPL-3.0 |
| [Crusaders-of-Rust/corCTF-2022-public-challenge-archive](https://github.com/Crusaders-of-Rust/corCTF-2022-public-challenge-archive) | 45 | Challenge README path filter | AGPL-3.0 |
| [ImaginaryCTF/ImaginaryCTF-2022-Challenges](https://github.com/ImaginaryCTF/ImaginaryCTF-2022-Challenges) | 55 | Challenge README path filter | No repository-level license declared |
| **Total** | **1313** | **Discovery records across seven repositories** | Per-challenge review required |

## Immutable source commits
- pwncollege/ctf-archive: `f18e469a0d04537a8672ac286bcfae107b348b1e`
- google/google-ctf: `3aae686bc6fc976304c7d50b9c3b6b6ada3613a7`
- j00ru/ctf-tasks: `9c1549c71aa5fc876f3a46751de226320dc879af`
- uclaacm/lactf-archive: `3379d4a7b36680764a34e7dc817cc3c94c244764`
- Crusaders-of-Rust/corCTF-2023-public-challenge-archive: `629aa7a7ddc2ded5bd9ff18b0bf03de228588362`
- Crusaders-of-Rust/corCTF-2022-public-challenge-archive: `2eaff37d7337fcf6c8a221b415e2f6eed5fafafb`
- ImaginaryCTF/ImaginaryCTF-2022-Challenges: `ac2f0aa796a651e0eb730db12c3550e4470d4e9c`

## Deduplication status
- Batch 1: 1,149 records with unique source-local IDs.
- Batch 2: 164 additional records with unique source-local IDs.
- 20 Batch 2 records share a normalized title with Batch 1 and are flagged for human review.
- Exact title matching is only a screening heuristic; semantic deduplication remains pending.
- The combined raw index contains 1313 discovery candidates, not 1313 CyberBreach challenges.

## Rights status
- pwncollege/ctf-archive: no repository-level license declared; author attribution is not redistribution permission.
- Google CTF: Apache-2.0 at repository level; inspect individual challenge folders, third-party dependencies and artifacts.
- j00ru/ctf-tasks: Apache-2.0 at repository level; inspect challenge-level components and attribution.
- uclaacm/lactf-archive: MIT at repository level; inspect third-party components and attribution.
- corCTF 2022 and 2023 archives: AGPL-3.0 at repository level; assess source-distribution and network-use obligations and dependencies.
- ImaginaryCTF 2022: no repository-level license declared; retain as reference-only until permission or per-item rights evidence is found.

All records remain rights-pending and are explicitly excluded from the hosted CTF and practical-lab counts. No challenge artifacts, flags or walkthroughs were copied.

## Existing CyberBreach source inventory
- 30 published CTF challenges are documented in the learning standard.
- 48 challenge metadata entries exist in the browser catalogue (36 direct entries plus 12 beginner-batch entries); drafts are not published counts.
- Labs landing page: 33 internal launch entries and five external platform referrals.
- Guided lab self-checks: six exercises.
- These are different measures; query production database for authoritative totals.

## Files
- Batch 1: `data/source-candidates/ctf-archive-candidates-2026-12-16.jsonl` (1,149 records)
- Batch 2: `data/source-candidates/ctf-archive-candidates-batch-02-2026-12-16.jsonl` (164 records)
