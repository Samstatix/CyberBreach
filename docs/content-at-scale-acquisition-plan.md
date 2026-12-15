# CyberBreach Content at Scale — Acquisition and Release Plan

## North-star inventory

The product requirement is a large, useful and legally reusable learning library:

- 10,000 original, assessed CTF challenges.
- 1,000 guided practical labs.
- Ten disciplines, each with beginner-to-expert progression.
- Every item has provenance, source rights, difficulty, learning outcomes, evidence, hints or steps, a validation record and a private answer/walkthrough.
- Published totals count only reviewed and released records. Raw source rows, generated candidates, duplicates, external links and unreviewed drafts do not count.

The current source and target files are planning inputs, not a claim that the target inventory has already been populated.

## Ten CTF disciplines

1. Web, API and application security.
2. Cryptography.
3. Reverse engineering.
4. Binary and systems security.
5. Digital forensics.
6. OSINT and threat intelligence.
7. Network and protocol analysis.
8. Cloud, containers and DevSecOps.
9. ICS, IoT and embedded security.
10. AI, LLM and model security.

The CTF Arena, category guides, learning-path titles, beginner warm-ups and progression skill trees now recognize all ten disciplines. The original six-discipline catalogue remains intact.

## Public source register

content/sources/registry.json is the authoritative source inventory. It now records 30 sources and platforms, including:
- CISA Known Exploited Vulnerabilities (KEV).
- CISA President's Cup and Cyber Skills Challenge.
- MITRE ATT&CK STIX data.
- Atomic Red Team.
- NIST NICE Framework and CFReDS.
- NIST NVD and CWE.
- OTRF Security Datasets.
- OWASP Juice Shop, crAPI and Security Shepherd.
- pwn.college, picoCTF, CTFtime and OverTheWire.
- Hack The Box Academy, TryHackMe, PortSwigger Web Security Academy, LetsDefend, CyberDefenders and Blue Team Labs Online.

The register separates commercial reuse, redistribution, source links, attribution, safety and per-subcollection license conditions. A source appearing in the register is not automatic permission to copy it.

### Link-only platforms

Some of the best-known commercial platforms explicitly restrict scraping, copying, derivative content, training datasets or commercial reuse. They are benchmark and learner-destination links only:
- Hack The Box Academy.
- TryHackMe.
- PortSwigger Web Security Academy.
- LetsDefend.
- CyberDefenders (until a reusable license is verified).
- Blue Team Labs Online.
- OverTheWire.

Do not scrape, reproduce, adapt, or generate derivative challenge packs from these platforms. In particular, HTB's platform rules prohibit using its content to create datasets or to train, evaluate or develop AI/ML systems. TryHackMe also restricts systematic collection and commercial reuse. Link learners to the original platform instead.

CISA President's Cup is handled per season/subfolder. PC5 is non-commercial and must remain link-only for a commercial CyberBreach product. PC6/PC7 content requires file-level provenance and rights evidence. Do not infer a blanket license from the repository root.

## Implemented content factory

### CISA KEV candidate generator

scripts/generate-cisa-kev-candidates.mjs

- Downloads the official KEV JSON feed or accepts a local snapshot.
- Checks the official CISA license file for CC0 1.0 before marking rights cleared.
- Builds one original four-record vulnerability-triage candidate per unique CVE where it can construct a unique multi-field clue.
- Uses synthetic case framing and public metadata; it does not fetch exploit code, visit vulnerability URLs or contact targets.
- Creates a private answer pack separately from public metadata.
- Adds a reproducible SHA-256 flag step.
- Skips records where the target cannot be uniquely distinguished.

Run:
npm run content:generate:cisa-kev

Output:
- content/generated/cisa-kev-ctf-candidates.json
- supabase/private-content.cisa-kev.json (gitignored)

The actual candidate count must be read from the generated pack's stats; it is not assumed to equal the feed record count.

### Atomic Red Team detection-lab generator

scripts/generate-atomic-red-team-labs.mjs

- Reads the MIT-licensed atomics/Indexes/Indexes-CSV/index.csv.
- The reviewed source snapshot contained 2,468 test-index rows and 355 technique YAML files.
- Creates one original static detection-lab candidate per valid unique test GUID.
- Includes technique mapping, synthetic telemetry, a detection hypothesis, false-positive reasoning and a defensive validation step.
- Does not import or expose Atomic test commands, scripts, binaries or payloads.
- Verifies the repository's MIT license file before marking rights cleared.
- Creates a separate private answer pack.

Run:
npm run content:generate:atomic-labs

Output:
- content/generated/atomic-red-team-labs.json
- supabase/private-content.atomic-red-team.json (gitignored)

The expected candidate ceiling is the number of valid unique test GUIDs, not the raw CSV row count. Every candidate remains pending technical validation and publication review.

## Bulk import and provenance

- scripts/validate-content-source-registry.mjs checks source metadata and the 10,000/1,000 allocation.
- scripts/sync-content-source-registry.mjs upserts provenance and license metadata into content_source_catalog.
- scripts/import-content-pack.mjs validates a public pack and its separate private answer pack, then imports candidates in batches.
- npm run content:import -- public-pack.json private-pack.json --dry-run validates a pack without database writes.
- npm run content:import -- public-pack.json private-pack.json imports only draft/candidate rows and private answer hashes/walkthroughs.
- The importer checks exact public/private slug sets, canonical content hashes, rights evidence, category mapping, unique slugs, unique content hashes and answer separation.
- The importer is idempotent. It does not overwrite an existing answer or walkthrough with conflicting material.
- All imported CTF records remain draft; all imported labs remain candidate.

## Database release controls

Migration 202612160001_content_at_scale_foundation.sql:
- Expands the database to ten CTF disciplines.
- Adds structured content payloads, source lineage, canonical hashes, rights evidence and validation status.
- Adds full-text and catalogue indexes for larger inventories.
- Adds a separate practical-lab catalogue.
- Keeps private lab answer hashes and walkthroughs outside public read policies.
- Requires source rights evidence and technical validation before a source-based challenge or lab can be published.
- Adds idempotent lab completion, XP awarding and post-completion walkthrough access.

PostgreSQL 16 CI verifies:
- Ten category records.
- Rights and validation publication gates.
- File-level rights evidence requirements.
- Lab answer verification and idempotent XP awards.
- Private answer/walkthrough tables are not directly readable by authenticated browser roles.
- Public lab/source catalogue read grants.

## Candidate-to-publication quality gates

Every generated item must pass:

1. Rights: commercial use, redistribution, attribution, source path and file-level evidence are verified. Link-only and non-commercial content is not imported as reusable content.
2. Originality: the scenario, task, artifact and solution are materially distinct. A renamed copy, changed flag or changed number is not a new challenge.
3. Technical correctness: the intended answer is uniquely derivable from the evidence; private walkthrough agrees with the evidence; canonical hash is verified.
4. Pedagogy: objectives, prerequisites, progressive hints or structured lab steps, a rubric and an after-solve explanation are present.
5. Safety: no live target, unauthorized account, destructive command, malware payload, credential theft or unsafe execution is required. Static labs use synthetic data.
6. Privacy: no personal information, real victim data, leaked secrets or private user records.
7. Release: staging validation passes before an administrator promotes a record. Only published records count toward the target.

## Additional acquisition streams to build next

- MITRE ATT&CK STIX: technique/sub-technique mapping, tactic reasoning and defensive analytic challenges.
- NIST NVD and CWE: vulnerability triage, weakness identification, patch prioritization and secure-code review exercises.
- NIST CFReDS: forensic labs built from approved reference datasets, with each dataset's terms reviewed separately.
- OTRF Security Datasets: synthetic/demonstration telemetry investigations and detection-engineering labs, with each dataset license checked.
- CISA President's Cup PC1-PC4, PC6-PC7 and skilling labs: use only exact subpaths whose license and attribution requirements have been checked.
- OWASP intentionally vulnerable applications: build original tasks using the MIT-licensed application fixtures; do not copy third-party challenge prompts.
- NIST NICE: map tasks, knowledge and skills to CyberBreach learning paths and assessment rubrics.

## Current state and honest counting

The branch contains the ten-discipline UI taxonomy, 30-source register, rights-aware CISA KEV and Atomic Red Team generators, a bulk pack importer, private answer separation, a scalable database foundation and CI tests.

It does not yet contain 10,000 published challenges or 1,000 published labs. The generators have not been run against the complete external source snapshots or imported into a Supabase staging database from this environment. Candidate counts must be measured from the generated packs, then deduplicated, reviewed, validated and released. Never present source records or generated candidates as published learner content.
