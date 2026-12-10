# Phases 171–180 — Data-Backed Advanced Lab Suite

## Exact challenge briefs
- **CB-171 — Evidence Intake & Provenance:** record dataset version, publisher, URL, checksum and reuse decision.
- **CB-172 — PCAP Investigation: DNS Beacon Reconstruction:** export packet summaries; group DNS queries; investigate repeated intervals and NXDOMAIN patterns.
- **CB-173 — Network Flow Hunt: Scan or Service Discovery?:** analyse labelled flows, unique destinations, ports, durations and byte ratios; document benign alternatives.
- **CB-174 — SOC Search: Reconstruct the Incident:** search multi-source event exports and build a timestamped cross-source narrative.
- **CB-175 — Windows Event Forensics: Account Misuse:** review Event IDs 4624, 4625, 4688, 4720 and 4728 where present; correlate account and host context.
- **CB-176 — Linux Forensics: SSH and Privilege Review:** review auth.log for failed/accepted SSH and subsequent sudo/su activity.
- **CB-177 — Static Malware Triage: No Execution:** inspect hash, metadata, strings and PE metadata from harmless fixtures; never execute malware.
- **CB-178 — Web App Security: Juice Shop Local Challenge:** complete Score Board, DOM XSS and Exposed Credentials tutorials in a local Juice Shop instance.
- **CB-179 — Flag Validation & Evidence Grading:** validate authored flags, require evidence references and return deterministic feedback.
- **CB-180 — Enterprise SOC Capstone: Multi-Source Incident:** correlate network, endpoint and identity evidence; submit an executive summary and technical appendix.

## Public source attribution and reuse rules
- CIC-IDS2017: Canadian Institute for Cybersecurity, University of New Brunswick. Cite Sharafaldin, Lashkari & Ghorbani (2018). The provider offers PCAP and labelled flow data; review current terms before redistribution.
- UNSW-NB15: UNSW Canberra Cyber Range Lab. The source lists PCAP, Bro/Zeek, Argus and CSV artefacts. No blanket redistribution licence is inferred from the project page.
- OTRF Security Datasets: Open Threat Research Forge contributors. Repository states GPL-3.0; individual artefacts may have separate terms.
- Splunk BOTS: Splunk and release-specific contributors. Availability and terms differ by release; some official release downloads may be locked.
- Wireshark Sample Captures: Wireshark community and individual capture authors. Check each capture page for its licence and attribution.
- OWASP Juice Shop: OWASP Juice Shop contributors, MIT licence. Keep upstream notices; use only a locally deployed authorised instance.

## Technical limits and safeguards
- Raw PCAP/PCAPNG and EVTX binaries are not parsed directly. Export packet summaries using Wireshark/tshark and Windows events to XML first.
- File parsing and SHA-256 calculation occur locally in the browser. No file upload endpoint is called.
- Linux and Windows parsers are starter parsers, not complete forensic parsers; timezone, locale and field variations require review.
- The built-in answer validator is a demo. Real flags and scoring secrets must be stored and validated server-side.
- Do not download or execute malware samples. Static analysis uses harmless fixtures or metadata only.
- Public vulnerable apps are not targets. Juice Shop challenges must run in a local, authorised instance.
