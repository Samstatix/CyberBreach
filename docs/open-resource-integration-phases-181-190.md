# Open Resource Integration Strategy — Phases 181–190

## Product principle
CyberBreach should integrate existing free and open resources rather than reproduce mature platforms. Keep original ownership, accounts, completion state and licences with their providers. CyberBreach provides discovery, structured curricula, companion tasks, evidence references, skill mapping and its own assessment.

## Resource catalogue
The Resource Integration Hub currently indexes more than 20 providers and projects:
- **SOC / DFIR:** NIST CFReDS, CyberDefenders (selected free labs), KC7, Wazuh, Velociraptor, Loghub.
- **Detection engineering:** Atomic Red Team, SigmaHQ, YARA, MITRE ATT&CK.
- **Network security:** Zeek, Suricata, Security Onion, Malware-Traffic-Analysis.net.
- **Web / API:** PortSwigger Web Security Academy, OWASP Juice Shop, WebGoat and crAPI.
- **CTF / fundamentals:** picoCTF, OverTheWire and NIST NICE learning catalogue.
- **Research data:** CIC catalogue, UNSW ToN_IoT, Cybersecurity Dataset Observatory and Suricata's public PCAP index.

## Phases 181–190
- **181 Threat Hunting with KQL:** KC7 + Loghub.
- **182 Sigma Detection Engineering:** SigmaHQ YAML rules, authored benign fixtures, validation and false-positive tuning.
- **183 YARA Rule Workshop:** YARA rules tested against harmless synthetic corpora.
- **184 ATT&CK Coverage & Detection Gaps:** MITRE ATT&CK and Atomic Red Team; only authorised disposable lab systems.
- **185 Endpoint DFIR Collection:** Velociraptor and NIST CFReDS; scoped collection and chain of custody.
- **186 Network Detection Engineering:** Zeek logs and Suricata signatures validated offline against authorised captures.
- **187 Build a Mini Home SOC:** Wazuh or Security Onion in a local VM, ingest benign telemetry and triage an alert.
- **188 Web & API Security Practicum:** PortSwigger Academy or local OWASP crAPI/WebGoat.
- **189 CTF-to-Competency Bridge:** picoCTF and OverTheWire, mapped to CyberBreach competencies.
- **190 Integrated Blue-Team Capstone:** correlate NIST/CIC/OTRF evidence, create a detection artefact and submit an incident report.

## Integration rules
1. Link to original providers; do not scrape, mirror, rehost or redistribute their content without explicit permission.
2. Label access carefully: open-source, free platform, free tier/selected labs, or terms vary. A free account is not the same as an open licence.
3. Do not assume platform APIs or import user account data. External completion is recorded by learner evidence until an authorised integration exists.
4. Pin tool and dataset versions in each lab. Include provenance, licence, attribution and retrieval date.
5. Atomic Red Team is executed only on disposable, explicitly authorised lab machines. Use safe tests, prerequisites and cleanup.
6. YARA exercises use harmless fixtures; no live malware downloads or execution.
7. Suricata/Zeek exercises use offline PCAPs or isolated traffic. No unapproved inline deployment.
8. Wazuh/Security Onion/Velociraptor deployments are confined to owned or authorised systems; collected data is sensitive.
9. Hosted PortSwigger labs are used under the provider's rules; vulnerable OWASP apps are self-hosted and not publicly exposed.
10. Free-tier availability and dataset terms can change; recheck before every course release.

## Verified discovery sources
- NIST NICE free and low-cost cybersecurity learning catalogue: https://www.nist.gov/itl/applied-cybersecurity/nice/free-and-low-cost-online-cybersecurity-learning-content
- NIST CFReDS: https://cfreds.nist.gov/
- Canadian Institute for Cybersecurity dataset catalogue: https://www.unb.ca/cic/datasets/
- UNSW ToN_IoT: https://research.unsw.edu.au/projects/toniot-datasets
- Cybersecurity Dataset Observatory: https://traffic-arclab.github.io/observatory/
- Suricata public PCAP index: https://docs.suricata.io/en/latest/public-data-sets.html
- PortSwigger Web Security Academy: https://portswigger.net/web-security
