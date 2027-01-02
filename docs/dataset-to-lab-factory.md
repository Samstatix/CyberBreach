# Dataset-to-lab factory and 1,000-lab allocation

## What qualifies as one lab
A lab is counted only when it has:
1. A distinct scenario and learner-facing objective.
2. A reproducible, legally usable evidence pack or isolated environment.
3. A launch/reset path and resource requirements.
4. At least three meaningful investigation/decision steps, unless intentionally focused on one skill.
5. Expected findings and an independently checked scoring rubric.
6. A safe hint ladder and instructor debrief.
7. Provenance, version, licence, privacy and safety metadata.
8. Automated validation or documented human QA sign-off.

A dataset can support multiple labs only when each asks a genuinely different question, uses distinct evidence slices or skills, and has its own verified rubric. Do not inflate counts by splitting trivial questions.

## 1,000-lab target allocation

| Track | Target | Evidence / source families |
|---|---:|---|
| Digital forensics (disk, memory, mobile, cloud) | 200 | NIST CFReDS, Digital Corpora, cleared CTF evidence |
| Network forensics and IDS | 180 | UNB-CIC, BCCC, Zeek, Suricata, approved PCAPs |
| SOC operations and threat hunting | 150 | Synthetic SIEM logs, Sigma, ATT&CK, Wazuh, Elastic |
| Web application security | 120 | Original apps, OWASP VWAD discovery, Juice Shop/WebGoat |
| API and identity security | 80 | crAPI, synthetic OAuth/OIDC, API audit logs |
| Cloud and container security | 80 | NIST CDX Cloud, synthetic cloud audit trails, isolated containers |
| Malware triage and reverse engineering | 60 | Inert hashes/metadata, safe sandbox reports, approved evidence |
| Mobile and IoT security | 50 | CFReDS mobile, BCCC IoT, synthetic telemetry |
| OSINT and threat intelligence | 40 | Synthetic personas/domains, public threat-intel metadata; no real-person targeting |
| Governance, risk and incident response | 40 | CISA KEV, ATT&CK, synthetic asset/risk registers |
| **Total** | **1,000** | |

## 10,000 CTF task allocation

| Category | Target |
|---|---:|
| Web and API | 1,800 |
| Cryptography | 1,200 |
| Digital forensics | 1,600 |
| Reverse engineering | 1,000 |
| Binary exploitation (sandboxed, educational) | 1,000 |
| Miscellaneous / scripting / encoding | 1,000 |
| OSINT (synthetic or consented targets) | 800 |
| Cloud and containers | 600 |
| Blue team / detection / incident response | 700 |
| Mobile and IoT | 300 |
| **Total** | **10,000** |

## Dataset-to-task patterns

### Forensic image / disk
- Reconstruct a timeline from browser, filesystem and event artifacts.
- Identify a planted file using metadata and hash comparison.
- Correlate deleted-file remnants with a synthetic incident timeline.
- Attribute an artifact to an application or operating-system feature.
- Validate a conclusion against a second independent artifact.

### PCAP / network telemetry
- Reconstruct a protocol conversation.
- Identify suspicious DNS patterns in a bounded capture.
- Correlate a flow with a synthetic endpoint alert.
- Distinguish benign scanning from a staged incident using supplied context.
- Write a detection query and test it against labelled synthetic events.

### SOC / detection engineering
- Map alerts to ATT&CK techniques.
- Tune a Sigma rule against benign and malicious synthetic events.
- Build an incident timeline from endpoint, identity and network logs.
- Prioritise vulnerabilities using a synthetic asset inventory and CISA KEV metadata.
- Explain false positives and evidence limitations.

### Mobile / IoT
- Extract a timeline from a consented, synthetic device image.
- Correlate application activity with network events.
- Identify insecure device configuration from a supplied export.
- Compare expected and observed telemetry.

### Cloud / API
- Trace an identity event through synthetic audit logs.
- Detect an over-permissive role in an invented cloud environment.
- Find an API authorization flaw in an isolated toy application.
- Review a container manifest and identify risky configuration.

## Browser-first lab architecture
- Prefer static evidence packs (JSON, CSV, EVTX-export summaries, PCAP metadata, sanitised logs, SQLite copies) and in-browser parsers.
- Use containers/VMs only when execution is essential; isolate network, disable outbound access by default, use synthetic credentials and destroy on reset.
- Never publish malware samples, live credentials, real personal data or destructive payloads in the public browser runtime.
- Keep flags, canonical answers and full walkthroughs server-side; learner responses receive deterministic scoring.
- Give every lab a stable UUID, versioned manifest, artifact hashes and idempotent reset behaviour.

## Release gates
discovered -> rights_pending -> rights_cleared -> authored -> answer_verified -> safety_reviewed -> QA_passed -> published

Any failed rights, privacy or safety check moves the record to rejected or metadata_only. A public URL alone never clears a record.

## Minimum lab manifest example
    {
      "id": "lab-forensics-example-0001",
      "title": "Reconstruct a Synthetic Endpoint Timeline",
      "track": "digital_forensics",
      "difficulty": "beginner",
      "learning_objectives": ["parse event records", "correlate timestamps"],
      "source": {
        "name": "NIST CFReDS",
        "url": "https://cfreds.nist.gov/",
        "version": "record exact dataset version",
        "license": "verify dataset-specific terms",
        "attribution": "required creator and dataset citation"
      },
      "artifact": {
        "type": "sanitized_evidence_pack",
        "sha256": "required",
        "network_isolated": true
      },
      "tasks": [],
      "rubric": "server-side verified rubric",
      "hints": [],
      "reset": "restore immutable fixture",
      "safety_review": "pending",
      "rights_status": "pending"
    }
