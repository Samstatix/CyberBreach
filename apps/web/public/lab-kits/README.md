# CyberBreach Offline Python Lab Kits

Python 3.10+; standard library only. These utilities operate on files supplied by the learner. They do not scan networks, execute payloads, download indicators, or contact external services.

## Tools

- `pcap_triage.py`: metadata-only parser for classic Ethernet PCAP files (IPv4/IPv6, TCP/UDP, VLAN). It does not export packet payloads and does not support PCAPNG.
- `jsonl_timeline.py`: converts JSON Lines event records into a UTC-sorted CSV timeline and redacts fields whose names look like secrets.
- `ioc_match.py`: exact offline matching of IPs, domains and SHA-256 strings against a local indicator list.
- `sbom_audit.py`: inventories CycloneDX JSON or SPDX JSON packages into CSV. It does not determine exploitability or legal compliance.
- `vuln_triage.py`: ranks a normalised CSV using CVSS, EPSS, a known-exploited flag, asset criticality and internet exposure. This transparent heuristic is not a risk verdict.

## Examples

```bash
python jsonl_timeline.py sample_auth_events.jsonl -o timeline.csv
python ioc_match.py sample_auth.log sample_iocs.txt
python sbom_audit.py sample.cdx.json -o inventory.csv
python vuln_triage.py sample_vuln_findings.csv -o ranked.csv
python pcap_triage.py capture.pcap --top 15
```

## Handling rules

Use synthetic, public, or explicitly authorised data. Preserve original files read-only and record hashes before analysis. PCAPs, memory images, logs and SBOMs may reveal personal data, internal hostnames, credentials or proprietary software details. Store evidence securely and redact secrets before sharing. A match is a lead for investigation, not proof of compromise.
