# Acquisition batch 01 — dataset metadata leads

Captured: 2026-12-16
Status: metadata-only discovery; no dataset files downloaded, copied, hosted or counted as CyberBreach tasks/labs.

## Rights and safety decision

- BCCC UCS datasets: the provider's current terms permit non-commercial research/education with attribution, but prohibit redistribution, resale or public hosting of original or modified datasets without prior written authorisation. Commercial use requires separate written authorisation. CyberBreach must not mirror these datasets. Keep catalogue metadata only; seek written permission before any platform-hosted use. Source terms: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/
- NIST CFReDS: the catalogue is a discovery source; terms, privacy and author conditions must be reviewed for each individual dataset. Do not infer a blanket redistribution licence.
- Dataset file size / record count is not a challenge count. Any exercise proposed below is a future original task, contingent on rights and evidence availability.
- Malware and vehicle-network evidence must remain inert/offline. Never run malware or replay CAN traffic on a real vehicle.

## A. BCCC dataset leads (20 catalogue entries)

| # | Dataset | Year | Area | Potential original CyberBreach exercise | Status |
|---:|---|---:|---|---|---|
| 1 | BCCC-DeFiFraudTrans-2025 — DeFi Fraud Transactions | 2025 | Blockchain / fraud analytics | Trace synthetic transaction clusters and explain anomaly evidence | metadata_only; permission required |
| 2 | BCCC-SCsVuls-2024 — Smart Contracts Vulnerabilities | 2024 | Smart contract security | Classify supplied synthetic contract findings against a weakness taxonomy | metadata_only; permission required |
| 3 | BCCC-VulSCs-2023 — Vulnerable Smart Contracts | 2023 | Smart contract security | Review a toy contract and validate defensive fixes in a local test chain | metadata_only; permission required |
| 4 | BCCC-IoT-APT-ZWave-2026 — Multi-Source IoT APT Detection | 2026 | IoT / APT / multi-source telemetry | Correlate synthetic IP, MQTT, Z-Wave and device-log timelines | metadata_only; permission required |
| 5 | BCCC-CAN-IDS-2026 — Controller Area Network IDS | 2026 | Automotive / CAN | Analyse pre-labelled offline CAN traces; no vehicle connectivity | metadata_only; permission required |
| 6 | BCCC-IoT-IDS-ZWave-2025 — Large-scale IoT-Zwave IDS | 2025 | IoT / network detection | Compare benign and malicious smart-home telemetry | metadata_only; permission required |
| 7 | BCCC-IoT-MQTT-IDS-2025 — IoT MQTT IDS | 2025 | IoT / MQTT | Build a detection rule from synthetic MQTT events | metadata_only; permission required |
| 8 | BCCC-Aposemat-IoT-BoT-2024 — IoT Bot Dataset | 2024 | IoT / botnet | Identify bot-like behaviour in sanitised flow summaries | metadata_only; permission required |
| 9 | CIC-BCCC-NRC TabularIoTAttack-2024 | 2024 | IoT / ML | Evaluate a classifier and explain false-positive trade-offs using synthetic samples | metadata_only; permission required |
| 10 | BCCC-cPacket-IDS-2026 — Enterprise Network IDS | 2026 | Enterprise / PCAP / cloud | Investigate a synthetic enterprise incident across traffic and flow summaries | metadata_only; permission required |
| 11 | BCCC-DLLayer-IDS-2025 — Data Link Layer IDS | 2025 | Network / data-link | Classify a controlled synthetic frame anomaly set | metadata_only; permission required |
| 12 | BCCC-UDP-QUIC-IDS-2025 — UDP-QUIC Network Threats | 2025 | Network / QUIC | Compare synthetic encrypted-flow metadata and identify anomalous sessions | metadata_only; permission required |
| 13 | BCCC-cPacket-Cloud-DDoS-2024 — Cloud DDoS Attacks | 2024 | Cloud / network defence | Prioritise mitigations using synthetic traffic and service-impact evidence | metadata_only; permission required |
| 14 | BCCC-CSE-CIC-IDS2018 — Large-Scale IDS | 2018 | Network IDS | Validate an analyst's benign/malicious flow classification | metadata_only; permission required |
| 15 | BCCC-CIC-IDS2017 — Intrusion Detection Dataset | 2017 | Network IDS | Compare detection metrics across a synthetic held-out sample | metadata_only; permission required |
| 16 | BCCC-DarkNet-2025 — Encrypted Traffic | 2025 | Encrypted traffic / classification | Explain limits of classifying anonymised encrypted traffic | metadata_only; permission required |
| 17 | BCCC-CIC-Bell-DNS-2024 — Malicious DNS and Attacks | 2024 | DNS / threat detection | Investigate synthetic DNS logs and distinguish suspicious from benign patterns | metadata_only; permission required |
| 18 | BCCC-CIRA-CIC-DoHBrw-2020 — DNS over HTTPS | 2020 | DNS / encrypted traffic | Compare resolver telemetry and identify visibility limitations | metadata_only; permission required |
| 19 | BCCC-Mal-NetMemLog-2026 — Malware Network, Memory and Logs | 2026 | Malware triage / DFIR | Correlate inert sandbox reports, synthetic PCAP summaries and Windows event logs | metadata_only; permission required |
| 20 | BCCC-Mal-NetMem-2025 — Malware Network and Memory | 2025 | Malware triage / memory forensics | Correlate sanitised memory findings with network indicators | metadata_only; permission required |
| 21 | BCCC-MalMem-SnapLog-2025 — Malware Memory and Behaviour Logs | 2025 | Memory forensics | Identify process anomalies from synthetic memory-analysis output | metadata_only; permission required |
| 22 | BCCC-SFU-SQLInj-2023 — SQL Injection Attack | 2023 | Application security / SQLi | Classify evasive query patterns and write parameterised-query remediations | metadata_only; permission required |
| 23 | YU-SCAA-2022 — Source Code Authorship Attribution | 2022 | Code analysis / attribution | Compare synthetic code snippets and discuss attribution uncertainty | metadata_only; permission required |

Note: the current BCCC catalogue lists 23 named entries across its categories, not 20. This batch includes all 23 entries shown on the provider page.

Provider catalogue: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/

### Individually inspected BCCC detail pages

- Multi-Source IoT APT Detection: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/multi-source-iot-apt-detection-dataset-bccc-iot-apt-zwave-2026/
- Controller Area Network IDS: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/controller-area-network-intrusion-detection-dataset-bccc-can-ids-2026/
- Enterprise Network IDS: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/enterprise-network-intrusion-detection-dataset-bccc-cpacket-ids-2026/
- Encrypted Traffic: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/encrypted-traffic-dataset-bccc-darknet-2025/
- Malware Network/Memory/Logs: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/multi-source-malware-analysis-dataset-using-network-traffic-memory-and-logs-bccc-mal-netmemlog-2026/
- SQL Injection: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/sql-injection-attack-bccc-sfu-sqlinj-2023/

## B. NIST CFReDS catalogue leads (15 named entries)

| # | Dataset | Provider / author shown | Year shown | Potential original exercise | Status |
|---:|---|---|---:|---|---|
| 1 | Cellebrite 2026 CTF | Joshua Hickman / Cellebrite | 2026 | Mobile-device forensic investigation | metadata_only; terms review |
| 2 | The TechHive Scenario | Mark Spencer | 2026 | Windows disk-image incident timeline | metadata_only; terms review |
| 3 | 2026 MSAB CTF — iOS | MSAB | 2026 | iOS artifact analysis | metadata_only; terms review |
| 4 | 2026 MSAB CTF — Android | MSAB | 2026 | Android artifact analysis | metadata_only; terms review |
| 5 | Cyber Attack Detection & Network Traffic | Pavan | 2026 | Network traffic triage | metadata_only; terms review |
| 6 | MedSec-25: IoMT Cybersecurity Dataset | Muhammad Abdullah | 2026 | Medical IoT telemetry analysis using non-sensitive synthetic derivatives | metadata_only; terms review |
| 7 | Cyber Attacks on Real-Time Internet of Things | Joakim Arvidsson | 2026 | IoT cloud/network anomaly investigation | metadata_only; terms review |
| 8 | LR-HR DDoS 2024 Dataset for SDN-Based Networks | Abdussalam Ahmed | 2026 | SDN traffic anomaly analysis | metadata_only; terms review |
| 9 | Real Time Internet of Things (RT-IoT2022) | Rohini Nagapadma | 2026 | IoT traffic classification | metadata_only; terms review |
| 10 | LOTL APT Red Team Dataset | Sunny Thakur | 2026 | Windows event and living-off-the-land investigation | metadata_only; terms review |
| 11 | 2026 MVS CTF — Mac | Hexordia | 2025 | macOS forensic challenge | metadata_only; terms review |
| 12 | 2026 MVS CTF — iOS | Hexordia | 2025 | iOS forensic challenge | metadata_only; terms review |
| 13 | 2026 MVS CTF — Android | Hexordia | 2025 | Android forensic challenge | metadata_only; terms review |
| 14 | IoT Botnet Traffic Dataset | Dyuti Dasmahaptra | 2025 | Offline botnet traffic analysis | metadata_only; terms review |
| 15 | Cellebrite 2025 CTF | Cellebrite | 2025 | Mobile forensic investigation | metadata_only; terms review |

The CFReDS catalogue is a discovery index, not a blanket licence. The year shown may differ from the event title year. Obtain the individual detail page and record dataset-specific terms, creator, hashes and privacy review before any use.

Catalogue: https://cfreds.nist.gov/all
Newest collection page: https://cfreds.nist.gov/FileCarving/index.html

## C. Batch accounting

- BCCC catalogue entries recorded: 23.
- CFReDS leads recorded: 15.
- Total metadata leads in this batch: 38.
- Dataset files imported: 0.
- Rights-cleared imports: 0.
- CyberBreach CTF tasks added: 0.
- CyberBreach labs added: 0.

This is deliberate. These 38 leads expand the acquisition queue, but the task/lab counters move only after permission, artifact acquisition, original exercise authoring, answer validation and QA.

## D. Immediate follow-up work

1. Request written BCCC authorisation for CyberBreach use, including public hosting and commercial-platform status. Until granted, use metadata only.
2. Inspect every CFReDS detail page and save its actual licence/terms, download manifest, creator and hashes.
3. Prefer NIST collections explicitly designed for CTF/training and simulation, subject to rights.
4. Build original synthetic fixtures for the 23 BCCC topic families while permission is pending.
5. Add an acquisition manifest validator and prevent metadata-only records from entering published counters.
