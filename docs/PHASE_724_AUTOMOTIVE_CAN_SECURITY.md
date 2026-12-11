# Phase 724 — Automotive and Vehicle Network Security

## Objective

Add vehicle-network security as a distinct learning domain, using public CAN intrusion-detection research data and virtual CAN simulation only.

## Public datasets added

- **HCRL Car-Hacking Dataset** — CAN traces with normal and labelled DoS, fuzzy and spoofing scenarios.
- **HCRL OTIDS** — CAN traces with DoS, fuzzy, impersonation and attack-free segments. Some labels are segment-level rather than per-frame.
- **HCRL In-Vehicle Network Intrusion Detection Challenge 2019** — multi-vehicle and multi-session CAN traffic.
- **ROAD CAN Intrusion Dataset** — automotive CAN research data from ORNL.
- **SynCAN** — synthetic CAN traces and generation resources.
- **TU/e Automotive CAN Bus Intrusion Dataset v2** — research data from Eindhoven University of Technology.

## Open-source tools added

- **ICSim** — virtual instrumented CAN and vehicle simulator.
- **can-utils** — Linux SocketCAN utilities.
- **SavvyCAN** — graphical CAN trace and signal analysis.
- **CaringCaribou** — CAN research and testing framework for controlled virtual labs.

## Learning pathway

**Analyse vehicle CAN security using public data and simulation** covers:
- Dataset provenance, vehicle model, capture context and licence.
- CAN identifiers, timestamps, DLC and payload structure.
- Label granularity and train/test split limitations.
- Normal traffic baselines and vehicle-specific variation.
- Virtual CAN simulation with ICSim.
- Defensive detection hypotheses and reproducible reporting.

## Dedicated category

Added Automotive & Vehicle Security to the public data library and open-source toolbox filters.

## Critical safety boundaries

- This pathway is offline research and virtual simulation only.
- Never connect ICSim, can-utils or CaringCaribou exercises to a physical vehicle, OBD-II adapter, safety controller or road-going system.
- Never replay dataset frames on real vehicle networks.
- CAN messages can affect steering, braking, powertrain, airbags and other safety-critical functions.
- Use synthetic or published traces and virtual CAN interfaces only.
- Record dataset label limitations; some datasets label attack intervals rather than individual frames.
- Research dataset performance does not establish safety or reliability in a real vehicle.

## Official references

- HCRL Car-Hacking: https://ocslab.hksecurity.net/Datasets/car-hacking-dataset/
- HCRL datasets index: https://ocslab.hksecurity.net/Datasets
- HCRL OTIDS: https://sites.google.com/hksecurity.net/hcrl/Dataset/CAN-intrusion-dataset
- HCRL 2019 challenge: https://ocslab.hksecurity.net/Datasets/datachallenge2019/car
- ROAD CAN dataset: https://zenodo.org/records/10462796
- SynCAN: https://github.com/etas/SynCAN
- TU/e Automotive CAN v2: https://data.4tu.nl/articles/dataset/Automotive_Controller_Area_Network_CAN_Bus_Intrusion_Dataset/12696950/2
- ICSim: https://github.com/zombieCraig/ICSim
- can-utils: https://github.com/linux-can/can-utils
- SavvyCAN: https://github.com/collin80/SavvyCAN
- CaringCaribou: https://github.com/CaringCaribou/caringcaribou

## Verification

Regression tests cover new automotive datasets, tools, category filters and the virtual CAN learning pathway. CI and security assurance workflows include this branch.
