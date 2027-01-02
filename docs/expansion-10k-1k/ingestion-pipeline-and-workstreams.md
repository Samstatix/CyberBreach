# Scalable Ingestion Pipeline and Workstreams

## Pipeline
1. Discover official source URLs, APIs, repositories, datasets and terms.
2. Classify source type and discipline.
3. Review rights at repository, folder, artifact and dataset level. Unknown means reference-only.
4. Acquire through official APIs or downloads, respecting rate limits and terms.
5. Normalize to CyberBreach schema; preserve upstream IDs and versions.
6. Deduplicate using identifiers, hashes, canonical URLs and human semantic review.
7. Transform permitted concepts and public evidence into original browser-based tasks.
8. Validate scoring, hints, safety, accessibility and mobile layout.
9. Publish staged imports with attribution and clear status.
10. Monitor source changes, broken links and license changes.

## Recommended adapters
- GitHub: repository metadata, license, tree, commit SHA and per-folder files.
- CTF archive: challenge directory, author, event, category, artifact hash.
- Dataset: version, file manifest, schema, labels, citations and derived-use terms.
- External platform: metadata/link only unless API terms or written permission allow more.
- Vulnerable app: version, license, challenge taxonomy and isolated deployment requirements.
- Standards: NIST / MITRE / OWASP / CISA references for original scenarios.

## Workstream A — 10K catalogue
Count individually verified unique original CTFs, permission-cleared archive challenges, external catalogue listings explicitly marked external, and original tasks derived from public datasets and standards. A source can produce multiple records only when each has a distinct task/evidence/answer objective. Never count every file, writeup, event, CVE or dataset row.

## Workstream B — 1K practical activities

| Workstream | Target |
|---|---:|
| Web application security | 160 |
| Network analysis | 130 |
| Digital forensics | 120 |
| SOC / SIEM / threat hunting | 120 |
| Linux / Windows / identity | 100 |
| Cloud / container / DevSecOps | 90 |
| Cryptography | 70 |
| Reverse engineering / secure code | 70 |
| OSINT / threat intelligence | 50 |
| Malware analysis (static / inert only) | 40 |
| API / mobile / IoT | 30 |
| Governance / risk / incident response | 20 |
| **Total** | **1,000** |

## Workstream C — dataset-to-lab factory

### Network data
CICIDS2017, CSE-CIC-IDS2018, UNSW-NB15, CTU-13, IoT-23, ToN-IoT and BoT-IoT can support browser-based tasks: suspicious flow clustering, benign/anomalous feature comparison, false-positive analysis, ATT&CK mapping and detection-rule writing against synthetic schemas. Each task needs its own evidence subset and rubric.

### Forensic evidence
NIST CFReDS and Digital Corpora can support timelines, file metadata, browser-history excerpts, email headers and artifact-location questions. Minimize and redact evidence; do not expose personal data.

### Threat intelligence and vulnerability data
MITRE ATT&CK, CWE, CVE/NVD, CISA KEV, OWASP and NIST publications can support original prioritization, control mapping, secure-code review and incident-response scenarios. Version external records and distinguish current facts from historical snapshots.

### Blue-team exercises
Permitted PCAPs, logs and SIEM datasets can support alert triage, hunting, incident scoping, detection engineering and reporting. Never execute malware; use static metadata and synthetic behavior reports.

## Browser-only implementation pattern
Use simulated terminal output, simulated SIEM query interface, pre-rendered packet summaries, synthetic browser/email/registry/filesystem artifacts, code-review snippets, safe web/API simulations and server-side flag verification. Learners must not install software.

## Delivery batches
1. Schema, source registry, rights labels, import manifest and quality checks.
2. Archive metadata and permission-cleared open-source challenges.
3. First 100 browser-first labs from public datasets, standards and synthetic evidence.
4. Scale practical labs to 500 using versioned evidence manifests.
5. Expand unique CTF catalogue records using official archives and link-only platform listings.
6. Human-review variants, deduplicate, verify counts and publish only QA-passed records.

## Exit criteria
Do not declare completion until database queries return at least 10,000 unique eligible CTF items and 1,000 practical activities, with reproducible count reports, no unresolved rights violations and published records passing QA.