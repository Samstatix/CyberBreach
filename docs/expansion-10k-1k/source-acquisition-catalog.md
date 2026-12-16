# CyberBreach 10K CTF / 1K Labs — Source Acquisition Catalog

Updated: 2026-12-16. Discovery catalog only; no source is automatically cleared for copying.

## Acquisition rules
1. Publicly reachable does not mean reusable. Check repository, challenge, artifact, dataset and platform terms separately.
2. Prefer explicitly licensed source repositories. Preserve license notices and attribution.
3. Where reuse is unclear or prohibited, import only minimal catalogue metadata and link to the provider. Do not mirror prompts, binaries, flags, walkthroughs or proprietary course material.
4. CTFtime's API is for data analysis and mobile applications, not CTFtime clones. Use event metadata only within its stated terms.
5. Runnable content must be original, explicitly licensed or individually permission-cleared. Build new exercises from public standards and synthetic fixtures when rights are unclear.
6. Keep offensive exercises in isolated, intentionally vulnerable targets. No real third-party targets, live credentials, weaponized malware or dangerous payloads.
7. Keep answer keys and flags server-side.

## Tier A — archives and CTF challenge sources

| Source | Potential material | Acquisition / rights gate |
|---|---|---|
| [pwn.college CTF Archive](https://github.com/pwncollege/ctf-archive) | Historical competition modules; public site reports 861 challenges | Inspect module manifests and per-challenge rights; archive credits original authors |
| [pwn.college challenges](https://github.com/pwncollege/challenges) | Pwn, Linux, assembly and exploitation | Verify repository and per-module terms |
| [Hackropole](https://hackropole.fr/) | French CTF archive and runnable challenges | Official export/API if offered; otherwise permission-based |
| [Google CTF](https://github.com/google/google-ctf) | Competition challenge sources and build files | Verify repository and challenge-folder licenses |
| [Sajjadium CTF Archives](https://github.com/sajjadium/ctf-archives) | Multi-event archive index | Follow original source; verify event/author rights |
| [ctfhoard](https://github.com/own2pwn-fr/ctfhoard) | Normalized provenance- and license-aware aggregation | Reuse schema/discovery ideas; tool license does not license challenge data |
| [CryptoHack](https://cryptohack.org/) | Cryptography challenges and CTF archive | Link or obtain explicit reuse permission |
| [DEF CON CTF Archive](https://archive.ooo/) | Historical CTF challenges | Index and verify author/event rights |
| [picoCTF / picoGym](https://picoctf.org/) | Beginner-to-advanced practice | Platform referral; no copying absent permission |
| [Exploit Education](https://exploit.education/) | Binary exploitation and Linux targets | Verify project license |
| [OverTheWire](https://overthewire.org/wargames/) | Linux, networking and security wargames | Referral + original parallel tasks; do not clone levels |
| [Root-Me](https://www.root-me.org/) | Broad security challenge categories | Referral / authorized partnership |
| [Hack This Site](https://www.hackthissite.org/) | Web and general security practice | Referral / original exercises |
| [Crackmes.one](https://crackmes.one/) | Reverse-engineering binaries | Per-author permission for binaries |
| [W3Challs](https://w3challs.com/) | Web, crypto, reversing and exploitation | Referral / terms review |

## Tier B — intentionally vulnerable applications and lab platforms

| Source | Potential material | Acquisition / rights gate |
|---|---|---|
| [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) | 100+ CTF challenges; software is MIT licensed | MIT covers code; companion guide is CC BY-NC-ND and must not be copied/adapted |
| [OWASP WebGoat](https://github.com/WebGoat/WebGoat) | Guided web security lessons | Verify current repo and dependency licenses |
| [OWASP crAPI](https://github.com/OWASP/crAPI) | Vulnerable API practice | Verify repo license |
| [OWASP VWAD](https://vwad.owasp.org/) | Directory of vulnerable web/mobile applications | Discovery index only; each app has separate terms |
| [OWASP Security Shepherd](https://github.com/OWASP/SecurityShepherd) | Web/mobile training | Verify current license and dependencies |
| [DVWA](https://github.com/digininja/DVWA) | Deliberately vulnerable web application | Verify current repository license |
| [bWAPP](https://sourceforge.net/projects/bwapp/) | Large set of web vulnerability exercises | Verify distribution terms |
| [VAmPI](https://github.com/erev0s/VAmPI) | Vulnerable REST API | Verify repo license |
| [NodeGoat](https://github.com/OWASP/NodeGoat) | Node.js application security | Verify current license |
| [RailsGoat](https://github.com/OWASP/railsgoat) | Rails application security | Verify current license |
| [IoTGoat](https://github.com/OWASP/IoTGoat) | IoT firmware security | Verify firmware and component licenses |
| [Damn Vulnerable DeFi](https://github.com/theredguild/damn-vulnerable-defi) | Smart-contract security challenges | Verify repo and dependency terms |
| [EntraGoat](https://github.com/azurekid/EntraGoat) | Cloud identity misconfiguration | Verify repo and cloud-provider terms |
| [Metasploitable](https://sourceforge.net/projects/metasploitable/) | Vulnerable VM practice | Reference only; verify redistribution terms |

## Tier C — blue-team, DFIR and incident response

| Source | Potential material | Acquisition / rights gate |
|---|---|---|
| [CyberDefenders](https://cyberdefenders.org/) | DFIR / blue-team scenarios | Link and seek permission / partnership |
| [Blue Team Labs Online](https://blueteamlabs.online/) | SOC, investigation and DFIR | Link / permission-based |
| [LetsDefend](https://letsdefend.io/) | SOC analyst workflows | Link / original simulations |
| [KC7 Cyber](https://kc7cyber.com/) | Browser-based threat-hunting missions | Verify content licensing |
| [Splunk Boss of the SOC](https://github.com/splunk/botsv3) | SIEM datasets and scenarios | Verify repo/data terms |
| [Security Onion PCAP collection](https://securityonionsolutions.com/) | Network forensic captures | Verify each capture source |
| [Malware-Traffic-Analysis.net](https://www.malware-traffic-analysis.net/) | PCAP-based malware traffic exercises | Verify archive terms; never execute samples |
| [Wireshark Sample Captures](https://wiki.wireshark.org/SampleCaptures) | Protocol and packet-analysis examples | Check each capture's terms |
| [Netresec PCAP files](https://www.netresec.com/?page=PcapFiles) | Network forensic captures | Check each capture's terms |
| [Stratosphere IPS](https://www.stratosphereips.org/) | Malware / botnet traffic datasets | Dataset-specific citation and license |

## Tier D — research datasets and authoritative references

| Source | Potential material | Acquisition / rights gate |
|---|---|---|
| [NIST CFReDS](https://cfreds.nist.gov/) | Documented forensic evidence images | Terms vary by dataset; cite source |
| [Digital Corpora](https://digitalcorpora.org/) | Digital forensic corpora | Dataset-specific terms |
| [Canadian Institute for Cybersecurity](https://www.unb.ca/cic/datasets/) | CICIDS2017, CSE-CIC-IDS2018, DDoS and malware datasets | Follow dataset citation / terms |
| [BCCC datasets](https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets-cds/) | IoT, network, malware and protocol datasets | Per-dataset terms |
| [UNSW-NB15](https://research.unsw.edu.au/projects/unsw-nb15-dataset) | Labeled network traffic | Verify research-use terms |
| [CTU-13](https://www.stratosphereips.org/datasets-ctu13) | Botnet traffic | Dataset terms |
| [IoT-23](https://www.stratosphereips.org/datasets-iot23) | IoT malware / benign traffic | Dataset terms |
| [MAWI Traffic Archive](https://mawi.wide.ad.jp/mawi/) | Backbone traffic traces | Follow usage policy |
| [MIT Lincoln Laboratory datasets](https://www.ll.mit.edu/r-d/datasets) | Network security research data | Dataset-specific terms |
| [NIST SP 800](https://csrc.nist.gov/publications/sp800) | Security controls, IR, identity, crypto, cloud | Create original tasks; attribute references |
| [MITRE ATT&CK](https://attack.mitre.org/) | Tactics, techniques and detection mappings | Follow ATT&CK terms and attribution |
| [MITRE CWE](https://cwe.mitre.org/) | Weakness taxonomy | Follow site terms |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) | Secure coding and defensive guidance | Check project license and attribute |
| [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) | Public vulnerability metadata | Cite and respect API terms |
| [NVD](https://nvd.nist.gov/) | CVE and CVSS metadata | NIST policies; third-party enrichment may differ |
| [CVE Program](https://www.cve.org/) | Public vulnerability records | Check CVE terms / attribution |

## Counting rule
A platform is not a challenge. A course page is not a lab. A writeup is not a runnable CTF. A dataset row, PCAP, disk image, CVE or event page is not automatically a challenge. Record source ID, URL, commit/version/date, license decision, content type, verified record count, import/link/adapt/reject status and dedupe report. This catalogue is a discovery backlog, not an import-completion claim.

## Newly mined repository archives (Phase 2)

The following repositories have now been inspected through their official Git trees. Their challenge candidates are indexed in the dated JSONL snapshots; none are automatically cleared for redistribution.

| Repository | Snapshot candidates | Repository license | Rights / duplication notes |
|---|---:|---|---|
| [j00ru/ctf-tasks](https://github.com/j00ru/ctf-tasks) | 15 | Apache-2.0 | Verify challenge-level artifacts and dependencies |
| [uclaacm/lactf-archive](https://github.com/uclaacm/lactf-archive) | 10 | MIT | Verify third-party challenge assets and attribution |
| [corCTF 2023 archive](https://github.com/Crusaders-of-Rust/corCTF-2023-public-challenge-archive) | 39 | AGPL-3.0 | Review source-distribution obligations and dependencies |
| [corCTF 2022 archive](https://github.com/Crusaders-of-Rust/corCTF-2022-public-challenge-archive) | 45 | AGPL-3.0 | Review source-distribution obligations and dependencies |
| [ImaginaryCTF 2022 challenges](https://github.com/ImaginaryCTF/ImaginaryCTF-2022-Challenges) | 55 | No repository-level license declared | Reference-only until item-level permission is established |

Batch 2 contains 164 records. Twenty titles overlap with the first batch under a simple normalized-title heuristic and are flagged for human review. These are discovery records, not additional playable CyberBreach content.

