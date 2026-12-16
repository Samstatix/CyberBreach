# Content corpus baseline and progress

Updated 16 December 2026. This is a conservative baseline; only items visible in the current learner-facing catalogue are counted. Public-source discoveries are not counted as CyberBreach content.

| Measure | Current verified baseline | Target |
|---|---:|---:|
| Published CTF challenges | 30 | 10,000+ CTF tasks |
| New beginner CTF records awaiting private release | 12 drafts | Included only after release |
| Existing expert CTF drafts | 6 | Not published |
| Guided browser practice rooms | 16 | Part of 1,000+ challenges/labs |
| Academy courses | 17 | Supporting learning library |
| Academy lessons | 55 | Supporting learning library |
| Imported, rights-cleared CTF tasks in new corpus pipeline | 0 | 10,000+ |
| Imported, rights-cleared labs in new corpus pipeline | 0 | 1,000+ |
| Original CTF candidate records awaiting private answer provisioning and QA | 30 | 10,000+ |
| Original synthetic evidence-lab candidates awaiting QA | 20 | 1,000+ |
| External dataset metadata leads in acquisition batch 01 | 38 | Acquisition queue only |

## Important count distinctions

- The current 30 published challenges are not the same as 30,000 CTF tasks.
- A CTFtime event is an event record, not a challenge.
- A writeup is a learning reference, not a runnable task.
- A public dataset is source material; it becomes a lab only after a documented scenario, evidence, expected findings, answer rubric, safety review and rights record are added.
- External links are useful discovery resources but do not count as hosted CyberBreach content.
- A multi-question dataset may produce several distinct tasks only when each has a distinct evidence target, verified answer and learning objective.

## First discovered scale signals

- A public CTFtime dataset reports 2,478 historical events from 2015–2025. This is a discovery index, not 2,478 challenge files.
- pwn.college exposes a historical CTF archive with 110 modules in its surfaced catalogue.
- A public CTF collection repository reports 3,499+ curated resource entries, including writeups and links. These must be classified before any count is used.
- NIST CFReDS has documented forensic datasets, including past CTF and simulated incident data; dataset-specific terms and author rights still need review.
- OWASP Juice Shop is MIT-licensed and built for security training/CTFs; its repository can be evaluated for a self-hosted lab integration. Its challenge count should be measured from the actual versioned scoreboard, not inferred from marketing copy.

## Next technical milestone

Build a reproducible acquisition pipeline with one connector per source, immutable source snapshots, license/attribution records, content hashing, deduplication, malware/safety screening, answer verification and an approval queue. Generate separate dashboards for hosted tasks, hosted labs, original content and reference-only links.


## Phase 2 work delivered on expansion branch (not yet production)

- Added 38 metadata-only dataset leads: 23 BCCC catalogue entries and 15 NIST CFReDS leads. No external dataset files are redistributed.
- Added 10 original CTF candidate records. They remain needs_review; private answer keys, scoring integration and independent QA are outstanding.
- Added 20 original synthetic evidence-lab candidate records across forensics, network, SOC, web, API, cloud, DevSecOps, AI security, IoT and GRC.
- Added a lab corpus validator and tests for evidence presence, minimum workflow steps, rubric, hints, reset, duplicate IDs, network isolation and approval gates.
- Added a browser-first interactive investigation library route at /labs/original-evidence. It is a local-session preview; it does not yet persist progress or award points.
- Added GitHub Actions workflow content-corpus-validation.yml. A workflow run has not yet been observed for the latest branch commit.
- These candidates do not change the learner-facing published baseline. Do not count them as published until review, answer verification, staging and release gates pass.
