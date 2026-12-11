# Phase 722 — Wireless, 5G and Telecom Security

## Objective

Add wireless networking, cellular security and 5G lab resources with a strict separation between passive research, isolated simulation and any radio activity requiring explicit legal authority.

## Public knowledge and data sources

- **CRAWDAD** — wireless and mobile network trace archive. The archive announced migration of its collection to IEEE DataPort; learners must follow current links and each dataset's terms.
- **5G-NIDD** — 5G network intrusion-detection research dataset captured on a University of Oulu research test network, with PCAPNG and CSV data.
- **5G Open RAN IDS** — research dataset with network flows and UE radio metrics from a physical Open RAN testbed.
- **3GPP TS 33.501** — 5G security architecture and procedures.
- **NIST SP 800-187** — LTE security guidance, included as 4G architectural context rather than a current 5G standard.

## Open-source tools added

- **Kismet** — passive wireless and device monitoring.
- **Aircrack-ng** — Wi-Fi security auditing in a dedicated lab.
- **Open5GS** — private 4G/5G core implementation.
- **UERANSIM** — software-based 5G UE/RAN simulation.
- **srsRAN Project** — open-source RAN software for research and private labs.

## Learning pathway

**Investigate wireless and 5G networks safely** covers:
- Wireless scope, authorisation and privacy.
- Public capture and dataset provenance.
- Wireshark analysis and passive Kismet monitoring.
- Dedicated Wi-Fi configuration validation.
- Isolated Open5GS and UERANSIM topology.
- 5G registration and authentication log review.
- Defensive reporting and RF regulatory boundaries.

## Dedicated category

Added Wireless, 5G & Telecom to the public data library and open-source toolbox filters.

## Safety and legal boundaries

- Use only owned or explicitly authorised Wi-Fi networks and client devices.
- Prefer public sample captures and passive monitoring for beginner exercises.
- Do not capture traffic from private spaces or collect device/location identifiers without authority and consent.
- Aircrack-ng exercises require a dedicated isolated test access point; no neighbours, public hotspots or third-party networks.
- Open5GS and UERANSIM should use synthetic subscriber identities on a closed host-only network.
- Any SDR or radio transmission requires lawful spectrum authority, suitable RF controls and a shielded lab where appropriate. Never transmit on public operator frequencies.
- Research testbed traffic is not representative of every carrier deployment.

## Official references

- CRAWDAD: https://crawdad.org/
- 5G-NIDD and 5G-ORAN-IDD research catalogue: https://netslab.ucd-cs.ie/
- 3GPP TS 33.501: https://www.3gpp.org/dynareport/33501.htm
- NIST SP 800-187: https://csrc.nist.gov/pubs/sp/800/187/final
- Kismet: https://github.com/kismetwireless/kismet
- Aircrack-ng: https://github.com/aircrack-ng/aircrack-ng
- Open5GS: https://github.com/open5gs/open5gs
- UERANSIM: https://github.com/aligungr/UERANSIM
- srsRAN: https://github.com/srsran/srsRAN_Project

## Verification

Regression tests cover the new sources, tools, category and wireless/5G pathway. CI and security assurance workflows include this branch.
