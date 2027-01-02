# CyberBreach source expansion catalogue — December 2026

This is an acquisition queue, not a claim that external items are imported or licensed for redistribution.

## Counting rules
- CTF task: distinct independently solvable prompt, verified answer, category, difficulty, hints, provenance and rights basis.
- Challenge/lab: multi-step exercise with reproducible artifact or isolated environment, learning objective, expected findings, rubric, reset path, safety review.
- Reference-only links never count toward either target.
- Public data is evidence, not a lab. Author original scenarios, questions and scoring; verify dataset terms and remove secrets/PII.
- Do not count mirrors, writeups or event archives as separate tasks.

## Newly prioritised source families

| Source | Contribution | Rights / ingestion rule | URL |
|---|---|---|---|
| OWASP Vulnerable Web Applications Directory | Discovery index for vulnerable web/mobile apps | Directory is not blanket permission; verify each app's licence and terms. | https://vwad.owasp.org/ |
| NIST CFReDS | Forensic images, simulated incidents, CTF datasets and evidence bundles | Review terms on each dataset detail page and contributor terms. | https://cfreds.nist.gov/all |
| York University BCCC datasets | IoT, IDS, encrypted traffic, DNS, malware and source-code datasets | BCCC's published terms allow non-commercial research/education but prohibit redistribution, resale or public hosting of original or modified datasets without prior written authorisation; commercial use requires separate written authorisation. Treat as metadata/reference and build original tasks only after confirming terms. | https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/ |
| pwn.college CTF Archive | Historical CTF challenge source | Per-challenge dependencies, author rights and licence review required. | https://github.com/pwncollege/ctf-archive |
| Google CTF | Competition challenge repositories | Verify repository and per-challenge dependencies; retain attribution. | https://github.com/google/google-ctf |
| Hackropole | Runnable French CTF archive | Verify original author/licence; otherwise reference-only. | https://hackropole.fr/ |
| picoCTF / CyLab Security Academy | Challenge ecosystem and learning progression | Reference-only unless explicit reuse permission; create original analogues. | https://picoctf.org/ |
| Root-Me | Broad challenge taxonomy | Reference-only absent permission; use categories for original content. | https://www.root-me.org/ |
| OverTheWire | Linux, networking and application wargames | Link to original service; don't clone levels or solutions without permission. | https://overthewire.org/wargames/ |
| PortSwigger Web Security Academy | Web and API vulnerability taxonomy | Curriculum reference; do not reproduce proprietary prompts/solutions. | https://portswigger.net/web-security |
| CyberDefenders | Blue-team / DFIR investigations | Reference-only unless written permission is secured. | https://cyberdefenders.org/ |
| Blue Team Labs Online | SOC, threat hunting and DFIR | Reference-only absent permission. | https://blueteamlabs.online/ |
| Digital Corpora | Digital forensic corpora and disk-image evidence | Verify dataset-specific licence, privacy and redistribution terms. | https://digitalcorpora.org/ |
| Malware-Traffic-Analysis.net | Packet captures and network investigation | Review archive terms; treat captures as inert, untrusted evidence. | https://www.malware-traffic-analysis.net/ |
| UNB Canadian Institute for Cybersecurity | IDS, IoT, malware and network datasets | Record exact dataset version, citation, licence and conditions. | https://www.unb.ca/cic/datasets/ |
| SigmaHQ | Detection engineering rules | Check repository/rule-level licensing; author synthetic log fixtures and original questions. | https://github.com/SigmaHQ/sigma |
| Atomic Red Team | ATT&CK-mapped security validation tests | Isolated disposable environments only; prefer simulated telemetry for browser labs. | https://github.com/redcanaryco/atomic-red-team |
| MITRE ATT&CK | Enterprise/mobile/ICS TTP taxonomy | Cite version and IDs; techniques alone are not challenges. | https://attack.mitre.org/ |
| CISA KEV Catalog | Vulnerability metadata for triage exercises | Use official catalogue terms; create synthetic asset inventories. | https://www.cisa.gov/known-exploited-vulnerabilities-catalog |
| OWASP Juice Shop | Self-hostable vulnerable web app and CTF scoreboard | OWASP project page identifies MIT licence; pin version and retain notices. | https://owasp.org/projects/juice-shop |
| OWASP WebGoat | Guided Java web security lessons | Verify repository licence/version; isolate deployment. | https://owasp.org/www-project-webgoat/ |
| OWASP crAPI | API security practice application | Verify repository licence; use isolated containers and synthetic data. | https://owasp.org/projects/crapi |
| Exploit Education | Binary/Linux learning environments | Check project licences and VM safety; isolate and reset. | https://exploit.education/ |
| CyberChef | Encoding/decoding and data transformation tool | Check project licence; use as optional learner tool, not challenge source. | https://github.com/gchq/CyberChef |
| Zeek | Network security monitoring and protocol logs | Use sample logs under their terms; write original analysis tasks. | https://github.com/zeek/zeek |
| Suricata | IDS/NSM rules and packet analysis | Verify rule/data licensing; use synthetic PCAPs or cleared captures. | https://suricata.io/ |
| Wazuh | SIEM/XDR telemetry and detection engineering | Verify release licence and data rights; create original alert-triage labs. | https://github.com/wazuh/wazuh |
| Elastic detection rules | Detection content and rule logic | Check rule-level licence and references; create synthetic event fixtures. | https://github.com/elastic/detection-rules |
| Security Onion | SOC monitoring platform and telemetry workflows | Reference architecture; lab deployment must be isolated and resource-bounded. | https://securityonionsolutions.com/ |
| KC7 Cyber | Blue-team investigation game and scenario design inspiration | Platform scenarios remain reference-only absent permission. | https://kc7cyber.com/ |

## High-value CFReDS leads surfaced in the December 2026 catalogue

These are dataset leads, not approved imports or challenge counts:
- 2026 MSAB CTF — Android and iOS collections.
- 2026 MVS CTF — Android, iOS and Mac collections.
- The TechHive Scenario (2026).
- LOTL APT Red Team Dataset (2026).
- Cyber Attack Detection & Network Traffic (2026).
- Real Time Internet of Things (RT-IoT2022).
- IoT Botnet Traffic Dataset.
- Cellebrite 2025 CTF and 2025 MVS CTF.
- Forensic Toolkit Dataset.
- Compromised Windows Server 2022 (simulation).
- Defaced web server, Ubuntu 22.04 (simulation).
- 2025 CDX Cloud Datasets v1.1.
- DFRWS 2023 Challenge.

For each, capture detail-page URL, creator, year, terms, file list, SHA-256 hashes, privacy review and provenance snapshot before acquisition.

## Immediate acquisition order
1. Parse CFReDS metadata and approved manifests; prioritise CTF-labelled collections and simulated incident images.
2. Parse BCCC dataset catalogue; prioritise IDS, IoT, DNS, malware and encrypted-traffic corpora.
3. Snapshot OWASP VWAD as a discovery index; map each app to upstream project and licence.
4. Audit pwn.college and Google CTF candidate inventories already in phase-1 PR.
5. Build original synthetic SOC, web/API, cloud and forensics tasks using Sigma/ATT&CK/CISA references.
6. Keep platform-only material reference-only; never copy prompts, flags, writeups or proprietary lab content.

## Required source record fields
source_id, upstream_id, title, category, difficulty, source_url, source_commit_or_version, creator, publication_date, repository_license, artifact_license, redistribution_basis, attribution_text, artifact_sha256, normalized_title, semantic_duplicate_group, safety_status, privacy_status, import_status, reviewer.

Allowed import_status values: discovered, metadata_only, rights_pending, rights_cleared, imported_unpublished, verified, rejected, retired.
