# CyberBreach: 10,000 CTF challenges and 1,000 practical labs

**Status:** content-scale programme and source acquisition register  
**Reviewed:** 15 December 2026  
**Development branch:** \`content-factory-10k\`

## Non-negotiable targets

- **10,000 published CTF challenges.**
- **1,000 additional standalone practical challenges and labs.**
- Expand the Academy and progression map alongside the challenge library.
- Keep a live source-provenance and license record for every imported or derived item.

The target is a count of independently playable, rights-cleared, tested records, not a count of titles, links, cosmetic variants or generated placeholders.

The machine-readable allocation is in \`content/plan/target-allocation.json\`. The public-source register is in \`content/sources/registry.json\`.

## Current development-branch baseline

| Metric | Current baseline | Target | Remaining |
|---|---:|---:|---:|
| Published CTF challenges | 30 | 10,000 | 9,970 |
| CTF drafts (not counted) | 18 | — | — |
| Guided practice rooms | 16 | — | — |
| Scored Linux investigations | 7 | — | — |
| Academy courses | 17 | — | — |
| Academy lessons | 55 | — | — |
| Standalone labs/practical exercises | 23 known experiences | 1,000 | 977 |

The 12 beginner CTF drafts and six expert drafts are not published and must not be counted. The 13-module simulated workbench is tracked separately and is not counted as 13 labs until each module has a distinct assessment, reset path and practical outcome.

## Public-source acquisition findings

### 1. Large challenge collections

| Source | Verified scale / contents | Acquisition approach |
|---|---|---|
| CISA President's Cup | 374 direct challenge directories across PC1–PC7 in the repository tree; 19 named skilling-lab modules; official Practice Area page reports 290+ challenges | Rehost only eligible files under the exact season/subfolder license. PC5 is non-commercial. Preserve source attribution and third-party terms. |
| pwn.college CTF Archive | 110 modules advertised by the archive | Link to the original challenge or obtain per-challenge permission. No repository-wide license file was found in this review. |
| Sajjadium CTF Archives | Broad historical event index with challenge directories and CTFtime/writeup links | Use as discovery metadata. The repository MIT license does not automatically cover third-party challenge artifacts. |
| picoCTF | Problem-development guides, primer and archived examples | Use problem-development methodology. Check each example repository's license before copying any problem or solution. |
| CISA President's Cup official Practice Area | More than 290 challenges across offensive and defensive tracks and NICE work roles | Use the public GitHub repository for eligible content; external practice-area access may be restricted. |

### 2. Detection and adversary-emulation material

| Source | Verified scale / contents | Acquisition approach |
|---|---|---|
| MITRE ATT&CK STIX | Machine-readable Enterprise, Mobile and ICS technique knowledge base | Use under MITRE's commercial-use terms; reproduce its copyright and license statement. |
| Atomic Red Team | 355 technique YAML files found in the repository tree; files may contain multiple atomic tests | MIT licensed. Convert selected tests into defensive exercises or run only in isolated disposable ranges. |
| SigmaHQ | More than 3,000 detection and hunting rules | DRL 1.1 applies to the rules. Do not copy the rule corpus into a commercial product until legal review/permission; author original rules and synthetic logs. |
| OTRF Security Datasets | Portable benign and malicious event datasets for detection and threat research | Repository LICENSE is MIT; verify the rights of every included dataset and third-party artifact. |
| Apache CALDERA | Open-source adversary-emulation and incident-response platform | Apache-2.0 platform code. Use only inside a private, controlled cyber range. |

### 3. Vulnerability and workforce data

- **NVD:** use CVE, CPE, CVSS, CWE and affected-product metadata to create original vulnerability-triage, prioritization, remediation and secure-code-review tasks. Respect current API guidance and include the NVD non-endorsement statement.
- **CISA KEV:** use the official JSON/CSV feed for known-exploited-vulnerability prioritization. Re-check and archive the official license file at every ingestion.
- **NIST NICE Framework:** use the current v2.2.0 structured work-role, competency, task, knowledge and skill components to map challenge outcomes and build professional skill paths. Author original teaching material and labs.
- **MITRE ATT&CK:** map each challenge to techniques and defensive mitigations. The ATT&CK STIX data is machine-readable and licensed for commercial use with the required notice.

### 4. Forensics and network datasets

| Source | Useful material | Potential exercise families |
|---|---|---|
| NIST CFReDS | Documented disk, memory, mobile, cloud and IoT forensic datasets; multiple public CTF collections | Evidence acquisition, timeline reconstruction, file carving, mobile and cloud forensics |
| CIC-IDS2017 | Labeled traffic and PCAPs | Network detection, flow analysis, incident triage |
| UNSW-NB15 | Labeled traffic, PCAP, Argus, Bro and CSV files | Intrusion classification and network investigation |
| Stratosphere CTU-13 / CTU-SME-11 | Labeled botnet and enterprise network traffic | C2 analysis, botnet detection, enterprise hunting |
| OTRF Security Datasets | Re-playable event data and adversary-technique datasets | SIEM queries, alert triage, detection validation |
| Wireshark Sample Captures | Protocol and application captures | Protocol analysis and packet reconstruction |

Dataset portals are not blanket redistribution licenses. Every raw dataset, capture, image, payload and contributor file needs its own terms check. Where commercial redistribution is not explicitly permitted, use external links or create new synthetic data based on facts that may lawfully be used.

### 5. Vulnerable applications and learning platforms

- **OWASP Juice Shop (MIT):** host an isolated application and write original challenge objectives.
- **OWASP crAPI (Apache-2.0):** build API-security and business-logic labs.
- **OWASP Security Shepherd (GPL-3.0):** use only with GPL compliance.
- **OWASP WebGoat:** link or obtain license confirmation; GitHub metadata returned NOASSERTION in this review.
- **OWASP VWAD:** use as a discovery directory, then check the individual application's license.
- **PortSwigger Web Security Academy:** excellent external learning destination, but its website terms reserve content rights and restrict commercial reuse without a separate license. Link to it; do not copy its lab content.

## License policy

A public repository, an open-source platform and an open dataset are three different things.

1. **Repository license is not automatically a dataset license.** Inspect the exact challenge, capture, image, writeup and embedded third-party dependency.
2. **Commercial use is assumed.** Non-commercial licenses such as CC BY-NC 4.0 cannot be used in the commercial CyberBreach content library without written permission.
3. **Linking is not rehosting.** A source may be included as an external learning link while its content remains outside CyberBreach.
4. **Derived exercises must be genuinely original.** Do not copy prompts, answer keys, flags, walkthrough prose or screenshots. Preserve attribution and citations for facts and source data.
5. **Keep a provenance manifest.** Every asset needs source ID, exact path, license, version/revision, retrieval date, attribution, transformations and reviewer.
6. **Quarantine uncertain assets.** Unclear, mixed, absent or conflicting rights move the item to \`rights_review\`; it cannot enter a production release.

The detailed decisions and URLs are recorded in \`content/sources/registry.json\`.

## How we reach 10,000 CTF challenges

The target distribution is deliberately broad:

| Discipline | Target |
|---|---:|
| Web, API and application security | 1,600 |
| Cryptography | 1,000 |
| Reverse engineering | 1,000 |
| Binary and systems security | 1,000 |
| Digital forensics | 1,700 |
| Network and protocol analysis | 1,200 |
| OSINT and threat intelligence | 1,000 |
| Cloud, containers and DevSecOps | 700 |
| ICS, IoT and embedded security | 400 |
| AI, LLM and model security | 400 |
| **Total** | **10,000** |

### CTF production streams

1. **Rights-cleared source adaptation:** import eligible CISA President's Cup artifacts and other expressly licensed materials, with notices and attribution.
2. **Vulnerability intelligence:** generate original triage, prioritization and remediation challenges from NVD and KEV metadata. A CVE record is a source fact, not a ready-made challenge.
3. **ATT&CK technique investigations:** create original log-analysis, detection, response and technique-mapping tasks from ATT&CK and NICE structures.
4. **Detection engineering:** use permitted Atomic Red Team tests and source-cleared event datasets to build synthetic logs, Sigma-like original rules and detection-evaluation challenges.
5. **Forensics factories:** derive multiple distinct investigation objectives from rights-cleared datasets: timeline, artifact identification, deleted-file recovery, metadata integrity, network pivots and evidence handling.
6. **Application security ranges:** use permitted vulnerable applications as isolated targets and author new tasks, scoring logic, hints and walkthroughs.
7. **Original competition content:** author new crypto, reverse, binary, OSINT, cloud, ICS and AI-security tasks where public source material does not provide reusable content.

### Variant-counting rule

A generated variant counts as a separate challenge only when it has:
- A materially distinct question or learning objective.
- A distinct evidence artifact and a reproducible solve path.
- A unique answer and private solution.
- A passing automated test that proves the artifact resolves to the intended answer.
- A different reasoning step or meaningful concept combination.

Changing only a username, hostname, number, flag or title does not create a new challenge. The canonical blueprint and each generated instance must both be tracked so catalogue counts cannot be inflated by cosmetic variations.

## How we reach 1,000 practical labs

| Lab discipline | Target |
|---|---:|
| Web, API and application security | 150 |
| Digital forensics and DFIR | 150 |
| Network, SOC and detection | 150 |
| Cryptography, reverse engineering and binary | 120 |
| Linux and Windows administration | 80 |
| Cloud, containers and Kubernetes | 80 |
| Vulnerability management and threat intelligence | 80 |
| ICS, IoT and OT security | 70 |
| Safe malware analysis | 50 |
| AI, LLM and application security | 40 |
| Governance, secure SDLC and risk | 30 |
| **Total** | **1,000** |

A lab must be a practical experience, not a lesson with a question at the end. It needs an environment or evidence pack, a learner workflow, expected outputs, a reset/recovery path, assessment rubric, hints, solution, and a safety boundary.

## Required platform changes for this scale

The existing CTF Arena reads a local TypeScript challenge catalogue. That is acceptable for a small initial library but is not an acceptable architecture for 10,000 challenges.

Before bulk publication, the platform needs:

- Database-backed challenge metadata and server-side pagination.
- Search, category, difficulty, tags, source and skill filters.
- A public metadata/content endpoint that never returns flags or unrevealed solutions.
- Private answer hashes and post-solve walkthroughs isolated from public reads.
- Bulk, idempotent content-pack imports with per-item source lineage.
- A content review queue and explicit publication state transitions.
- Duplicate detection using normalized text, artifact hashes and semantic similarity.
- Per-challenge automated artifact-to-answer tests and staging playthrough checks.
- Lab orchestration, quotas, reset, cleanup, timeout and egress controls.
- Separate candidate, validated, staging and published counters.

The content pipeline must never place plaintext flags, private walkthroughs, API keys or real malware samples in the public browser bundle.

## Release gates

Every imported or generated item moves through:

\`candidate → rights_review → content_review → technical_validation → staging → published\`

A challenge is publishable only if:
- Source rights are cleared or the material is independently authored.
- All required metadata and learning objectives exist.
- Evidence and answer are reproducibly connected.
- The private flag is unique and stored only as a hash in the database.
- The walkthrough is private until solve.
- The challenge has a safety review and automated tests.
- A human reviewer completes a staging solve.

A lab additionally needs a working reset, isolation, resource limits and cleanup verification.

## First acquisition priorities

1. CISA President's Cup: perform a file-level license audit of the 374 challenge directories and 19 skilling modules; begin with the clearly MIT-licensed lab collection and eligible seasons.
2. Atomic Red Team + ATT&CK + OTRF: create the first large detection-engineering and threat-hunting content stream.
3. NIST CFReDS + CIC-IDS2017 + UNSW-NB15 + CTU: build forensic and network investigation pipelines, subject to dataset-level rights review.
4. NVD + CISA KEV + NICE: build a structured vulnerability and professional-skills challenge generator.
5. Juice Shop + crAPI + compliant Security Shepherd deployments: build repeatable AppSec/API lab environments.
6. pwn.college, CTFtime, Sajjadium archives and PortSwigger: use as external discovery and learning links until specific reuse rights are verified.

## Operational commitment

Do not announce the target as reached based on generated records. Report four separate numbers in every release:
- Candidate CTF items.
- Rights-cleared and technically validated CTF items.
- Published playable CTF challenges.
- Published standalone labs.

The target is reached only when the published counts are at least 10,000 and 1,000 respectively, and the release gates continue to pass.
