# CyberBreach Synthetic Evidence Pack Manifest

These files are original synthetic training records created for CyberBreach. They do not represent real people, organisations, incidents, credentials or infrastructure. IP addresses use documentation ranges (RFC 5737); domains use the reserved .example namespace.

## Packs

### Authentication sequence
- sample_auth_events.jsonl: structured login and MFA events, including intentionally redacted secret-like fields.
- sample_auth.log: text log for offline IOC matching.
- sample_iocs.txt: synthetic IP, domain and SHA-256 indicators.

### Web access investigation
- sample_web_access.log: synthetic HTTP access events with normal requests, denied paths, authentication failures and rate limiting.
- sample_web_iocs.txt: reserved documentation IP and .example domain.

### Cloud identity audit
- sample_cloud_audit.jsonl: fictional sign-in, role assumption and denied policy/key operations.

### Endpoint process triage
- sample_process_events.jsonl: fictional process creation telemetry with parent/child relationships.

### DNS behaviour review
- sample_dns_queries.csv: fictional DNS queries with A/AAAA records and response codes.

### Vulnerability exposure prioritisation
- sample_vuln_findings.csv: synthetic vulnerability findings with CVSS, EPSS, KEV flag, asset criticality and exposure context. Identifiers are synthetic labels, not real CVEs.

### Threat intelligence correlation
- sample_stix_bundle.json: fictional STIX 2.1 bundle with two synthetic indicators, one synthetic malware object and one relationship. Indicators use documentation IP ranges and .example domains.

### Software inventory
- sample.cdx.json: small synthetic CycloneDX component inventory.

## Suggested investigation questions

1. Which events are unusual, and what benign explanations remain plausible?
2. Which records corroborate each hypothesis? Separate observations from assumptions.
3. What additional telemetry would increase confidence?
4. Which actions were denied, and what can you infer (or not infer) from a denied event?
5. What privacy, time-zone, source-integrity and completeness limitations apply?

## Provenance and handling

- Source: generated synthetic data authored for this training repository.
- Collection method: fictional scenario construction; no external telemetry collected.
- Data status: synthetic; no live indicators or real credentials.
- Redistribution: follow the repository's applicable licence and any future changes to these files.
- Preserve source files unchanged, record SHA-256 hashes and write analysis outputs separately.
