# Phase 709 — Open SOC, DFIR and Public Dataset Expansion

## Goal

Expand the public learning library with higher-quality data discovery, SOC event telemetry, Windows forensic tooling and evidence-led learning pathways. Prefer original publishers and official repositories. Link to datasets rather than mirroring large files or silently redistributing third-party material.

## Public datasets and knowledge sources added

- **Cybersecurity Dataset Observatory** — an actively maintained discovery index for network-security datasets. Its December 2026 v1.3 release reports 398 indexed datasets across enterprise, IoT/IIoT, ICS/OT, malware, DNS, cloud, wireless, automotive, 5G and other domains. It is an index, not a licence to redistribute the underlying datasets.
- **WitFoo Precinct6 Cybersecurity Dataset** — SOC event records, incident context and provenance graph material. The publisher describes both a smaller edition and a very large 114-million-event edition; the large edition is not suitable for automatic downloads from CyberBreach.
- **BCCC Cybersecurity Research Datasets** — university research collection covering enterprise intrusion, IoT/IIoT, cloud, DNS, malware, memory and other domains. Some resources require requests and are not guaranteed open downloads.
- **Splunk Attack Data** — curated event data and telemetry for detection development and validation. Git LFS and large data downloads may be involved; learners should select small samples.
- **Sigma Detection Rules** — community detection-rule knowledge base. Rules are hypotheses that require validation against relevant telemetry.
- **MITRE ATT&CK Flow** — structured analytic representation of sequences and relationships between adversary behaviours.
- **Atomic Red Team** — mapped validation tests. Tests may execute actions on the host and require careful review, authorisation and disposable environments.

## Open-source tools added

- Velociraptor — endpoint collection and investigation.
- Timesketch — collaborative forensic timeline analysis.
- Plaso/log2timeline — forensic super-timeline generation.
- Hayabusa — Windows event log threat hunting and timeline generation.
- Chainsaw — Windows event-log and forensic artefact hunting.
- Security Onion — network security monitoring and SOC investigation platform.
- OpenSearch Security Analytics — open-source log security analytics.
- MITRE ATT&CK Navigator — technique coverage visualisation and analytic overlays.

Volatility 3 was already in the catalogue; its existing entry is retained without duplication.

## Learning pathways added

1. **SOC alert triage with public event data** — source validation, event normalisation, correlation, timeline building, false-positive analysis and analyst handover.
2. **Windows DFIR timeline and memory triage** — evidence hashing, EVTX parsing, timestamp caveats, memory artefact triage and reproducible forensic reporting.

## Licence and data-handling rules

- Catalogue inclusion does not imply CyberBreach owns or may redistribute a dataset.
- Keep original publisher links, source/version, retrieval date, licence state and access requirements.
- Treat threat indicators and malware references as untrusted. Do not auto-open suspicious URLs or automatically download and execute malware.
- Large datasets are not automatically fetched into the browser or application backend.
- Memory dumps, event logs and packet captures can contain credentials, personal data or confidential information even when presented as research material.
- Use synthetic data or authorised samples in the browser. Heavy analysis belongs in a disposable, isolated learner environment.
- Do not run Atomic Red Team, endpoint collection or active security tools on production systems as a beginner exercise.

## Verification

- Added catalogue regression checks for the new data sources, unique IDs, HTTPS URLs and handling guidance.
- Added toolbox regression checks for SOC and DFIR tools.
- Added learning-path regression checks for the two new pathways.
- CI and production preview checks must pass before merging.

## Official references

- Cybersecurity Dataset Observatory: https://traffic-arclab.github.io/observatory/
- Observatory FAQ: https://traffic-arclab.github.io/observatory/faq.html
- Observatory paper: https://arxiv.org/abs/2611.20812
- WitFoo Precinct6 dataset card: https://huggingface.co/datasets/witfoo/precinct6-cybersecurity
- BCCC research datasets: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/
- Splunk Attack Data: https://github.com/splunk/attack_data
- Hayabusa: https://github.com/Yamato-Security/hayabusa
- Timesketch: https://github.com/google/timesketch
- Velociraptor: https://github.com/Velocidex/velociraptor
- Suricata public PCAP dataset index: https://docs.suricata.io/en/latest/public-data-sets.html
