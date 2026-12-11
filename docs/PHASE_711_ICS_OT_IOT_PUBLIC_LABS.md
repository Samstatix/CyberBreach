# Phase 711 — ICS/OT and IoT Public Research Expansion

## Objective

Bring industrial control systems and operational technology into the public data and practical learning programme, while making access restrictions and safety boundaries explicit.

## Datasets added

- **SWaT** — iTrust secure water-treatment testbed data. Access is controlled by the publisher and may require an academic request; this is not an unrestricted direct download.
- **WADI** — iTrust water-distribution testbed data. Check the exact release, revised labels and publisher access terms.
- **Edge-IIoTset** — IoT/IIoT testbed data with network, system and alert-related features and labelled attack categories. The authors state free academic use and request permission for commercial use.
- **TON_IoT** — heterogeneous IoT/IIoT network, telemetry and operating-system research datasets from UNSW Canberra Cyber.
- **CICIoT2023** — large-scale IoT cybersecurity benchmark from the Canadian Institute for Cybersecurity.

## Tools added

- **Conpot** — an ICS/SCADA honeypot for controlled defensive learning.
- **OpenPLC Runtime** — a PLC runtime/simulator for a closed, harmless training process.

## Learning pathway

**Monitor an industrial control system safely** covers OT security priorities, dataset provenance, process baselines, protocol awareness, anomaly interpretation, detection hypotheses and safety-preserving validation.

## Safety boundaries

- Never connect the lab to real PLCs, actuators, pumps, water treatment, power, building management or safety systems.
- Keep all simulated Modbus, PLC, SCADA and honeypot services on an isolated local network.
- Do not expose Conpot or OpenPLC to the public internet as a beginner activity.
- Dataset access can be request-based or restricted to academic/non-commercial use. Catalogue inclusion is not an access grant.
- Process anomalies can be faults, maintenance, sensor drift or attacks. Do not equate an anomaly with malicious activity.
- Do not execute test actions against live industrial infrastructure.

## Official references

- iTrust datasets: https://itrust.sutd.edu.sg/itrust-labs_datasets/
- SWaT dataset characteristics: https://itrust.sutd.edu.sg/itrust-labs_datasets/dataset-characteristics/swat/
- Edge-IIoTset paper and repository details: https://napier-repository.worktribe.com/output/2969370
- TON_IoT: https://research.unsw.edu.au/projects/toniot-datasets
- CICIoT2023: https://www.unb.ca/cic/datasets/iotdataset-2023.html
- Conpot: https://github.com/mushorg/conpot
- OpenPLC: https://github.com/thiagoralves/OpenPLC_v3

## Verification

Regression tests now check the OT datasets, tool catalogue and safety-aware learning pathway. CI and security assurance workflows are configured to run for this branch.
