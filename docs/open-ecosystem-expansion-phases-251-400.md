# Phases 251–400 — Open Ecosystem, Real-Data Challenges and Competency Progression

## 251–300 — Free and open resource ecosystem
- Add an expanded curated catalogue of 25+ resources spanning detection, DFIR, network analytics, application security, cloud, identity, supply chain and CTF hosting.
- Add provider-domain, access classification, intended use, attribution and licence caveat fields to every entry.
- Add resource search and category filters.
- Export attribution/citation records for source credits.
- Preserve original provider links; do not scrape gated platforms or mirror third-party content.
- Access labels are discovery hints, not a guarantee that every feature or dataset is free.

## 301–350 — Real public dataset challenge forge
- Add ten original investigation challenges linked to CIC-IDS2017, UNSW-NB15, CTU-13, MAWI, Wireshark Sample Captures, Malware-Traffic-Analysis.net, NIST CFReDS, EVTX-ATTACK-SAMPLES, Splunk BOTS and CISA KEV / OSV.
- Tasks require source/version provenance, repeatable analysis, evidence references and explicit limitations.
- Add learner answer fields, evidence reference collection, explicit limitations-reflection criterion, transparent rubric scoring and JSON submission export.
- Do not copy upstream challenge answers or bundle datasets; learners retrieve source files under provider terms.
- Dataset labels are not absolute ground truth; benchmark results do not imply production detection performance.

## 351–400 — Specialist pathways and assessment
- Add six competency tracks: SOC & Detection Engineering, DFIR, Network Security Analytics, Application/API Security, Cloud & Identity Defence, and Software Supply Chain Security.
- Each pathway combines public tools, datasets, defensive tasks and evidence-based deliverables.
- Add rubric-based progress scoring, source citation export and reusable learner submissions.
- The score is an internal practice rubric, not a certification or external platform completion record.

## Official/public source links used
- Microsoft Security Datasets: https://github.com/OTRF/Security-Datasets
- CIC-IDS2017: https://www.unb.ca/cic/datasets/ids-2017.html
- UNSW-NB15: https://research.unsw.edu.au/projects/unsw-nb15-dataset
- CTU-13: https://www.stratosphereips.org/datasets-ctu13
- MAWI: https://mawi.wide.ad.jp/mawi/
- Wireshark Sample Captures: https://wiki.wireshark.org/SampleCaptures
- NIST CFReDS: https://cfreds.nist.gov/
- EVTX-ATTACK-SAMPLES: https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES
- Splunk BOTS: https://github.com/splunk/botsv3
- SigmaHQ: https://github.com/SigmaHQ/sigma
- Hayabusa Rules: https://github.com/Yamato-Security/hayabusa-rules
- MITRE ATT&CK: https://attack.mitre.org/
- MITRE D3FEND: https://d3fend.mitre.org/
- CISA KEV: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- OSV: https://osv.dev/
- CALDERA: https://caldera.mitre.org/
- Velociraptor: https://docs.velociraptor.app/
- Wazuh: https://wazuh.com/
- Security Onion: https://securityonionsolutions.com/software
- MISP: https://www.misp-project.org/
- CTFd: https://github.com/CTFd/CTFd
- Apache Guacamole: https://guacamole.apache.org/

## Licensing and operating model
- Link to original sources; never assume a platform's free tier grants redistribution rights.
- Record provider, source URL, retrieval date, release/version, attribution and terms URL before importing data.
- Review licence at repository, release, folder, file and plugin level where applicable.
- Some tools are open-source software, some are hosted free services, and some have variable access or dataset terms; do not describe them all as universally free.
- Do not automate access to paid TryHackMe/HTB content, bypass access controls, scrape gated challenges or republish proprietary flags/solutions.
- Original CyberBreach worksheets, task prompts and rubrics are authored separately from upstream material.

## Not implemented / future work
- No direct integrations with hosted CyberDefenders, TryHackMe, Hack The Box, Splunk or other user accounts.
- No automated dataset download, mirror or licence verification.
- No production Docker/VM provisioning or live sensor connection is enabled by this milestone.
- No malware samples are executed or distributed.
- Real infrastructure work still requires authenticated backend services, resource quotas, network isolation, signed images, secrets handling, cleanup watchdogs, audit and security review.
