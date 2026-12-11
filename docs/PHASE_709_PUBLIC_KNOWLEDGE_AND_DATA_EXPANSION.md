# Phase 709 — Public Knowledge, Dataset and DFIR Expansion

## Purpose

Expand CyberBreach from a link catalogue into a searchable, curated public cybersecurity knowledge library with practical learning pathways and a live public vulnerability-intelligence lookup.

## Resource-centre expansion

Current catalogue totals on this branch:
- 56 curated open-source tools across networking, application security, detection/SOC, forensics, threat intelligence, cloud/DevSecOps and AI security.
- 24 public knowledge references including NIST, OWASP, MITRE, CISA, FIRST, RFC Editor, Cloud Security Alliance and PortSwigger.
- 42 public datasets and research sources across vulnerabilities, attack frameworks, threat intelligence, network research, forensics, training labs, AI security, cloud and OT/ICS.
- 16 guided learning pathways from beginner to advanced.

New open-source tools include Velociraptor, Timesketch, Plaso, Hayabusa, Chainsaw, TheHive, DFIR IRIS, osquery, Nuclei, Dependency-Track, OpenSSF Scorecard, Greenbone Community Edition, Security Onion and DefectDojo.

New public data sources include FIRST EPSS, OSV, GitHub Advisory Database, CWE, CAPEC, SigmaHQ rules, Elastic detection rules, OTRF Security-Datasets, Digital Corpora, CTU-13, CICIoT2023 and the CERT Insider Threat Dataset.

Knowledge resources include NIST CSF 2.0, NICE Framework, NIST SP 800-61 Rev. 3, OWASP WSTG, ASVS 5.0, OWASP Cheat Sheet Series, PortSwigger Web Security Academy, MITRE D3FEND, ATT&CK, ATLAS, CISA Secure by Design, CSA research, NIST AI RMF, NIST CSRC and RFC Editor.

Additional tools include MobSF, JADX, Frida, Lynis, OpenSCAP, Fleet, IntelOwl, Shuffle SOAR, Grype and Dockle.

Additional public datasets include CIC-DDoS2019, CIC-MalMem-2022, NETRESEC PCAP files, Malware-Traffic-Analysis exercises, ThreatFox and CISA Cybersecurity Advisories.

Additional learning references include OWASP MASVS and MASTG, NIST SP 800-82 Rev. 3, CIS Controls, NIST's free/low-cost learning directory, Hacker101, Labtainers, Roppers Academy, CyberDefenders and Cisco Skills for All. Availability and licence conditions vary; the catalogue links to original publishers.

## New live FIRST EPSS lookup

- Added a browser-side CVE lookup using the official FIRST API.
- Validates CVE identifiers before sending a request.
- Uses credentials omission, no-store caching, a 10-second timeout and a 128 KB response limit.
- Validates returned CVE, score and percentile values before rendering.
- Explains that EPSS is a 30-day exploitation probability estimate and should be combined with CVSS, KEV status and asset context.
- Requests go directly to the public API; no API key or CyberBreach account credential is sent.

## Learning pathway expansion

Added practical, evidence-oriented pathways for:
- Windows event hunting.
- Threat intelligence lifecycle and IOC provenance.
- Vulnerability prioritisation using CVSS, KEV, EPSS and asset context.
- Collaborative forensic timeline analysis.
- Software supply-chain assurance with SBOMs, vulnerability data and signing.
- Mobile application security review using OWASP MASVS/MASTG.
- Safe OT network monitoring using offline traffic and public guidance.
- GRC control evidence and assurance.

## Licence and safety rules

- Public data is not automatically public domain or redistributable. Each source includes publisher, format, update cadence where known, handling guidance and licence review status.
- Detection rules and third-party software retain their original licences. CyberBreach links to official sources and does not copy or rehost third-party content.
- Training datasets are used offline or with synthetic data; no live third-party targets are required.
- Public indicators are untrusted and should be defanged. Malware samples must not be executed on learner devices.
- EPSS scores, scanner findings and benchmark labels are signals requiring context, not proof of compromise.

## Regression coverage

- Tool, dataset and knowledge-resource ID uniqueness and source-link coverage.
- Learning-pathway structure and assessment requirements.
- Public knowledge tab discoverability and filtering.
- EPSS request validation, response size/time bounds, credentials omission and score validation.
- Existing public data and resource-centre tests remain in the CI suite.

## Official references

- FIRST EPSS data: https://www.first.org/epss/data
- FIRST EPSS API: https://api.first.org/epss/
- OSV: https://osv.dev/
- SigmaHQ: https://github.com/SigmaHQ/sigma
- Elastic Detection Rules: https://github.com/elastic/detection-rules
- OWASP WSTG: https://owasp.org/www-project-web-security-testing-guide/
- OWASP ASVS: https://asvs.owasp.org/
- PortSwigger Web Security Academy: https://portswigger.net/web-security/
- NIST NICE free learning resources: https://www.nist.gov/itl/applied-cybersecurity/nice/free-and-low-cost-online-cybersecurity-learning-content
- Velociraptor: https://docs.velociraptor.app/
- Timesketch: https://github.com/google/timesketch

## Verification

The changes are committed to the Phase 708 development branch and are subject to fresh application CI, security assurance and Vercel preview review. The Phase 708 stacked PR still depends on Phase 707 being merged first.
