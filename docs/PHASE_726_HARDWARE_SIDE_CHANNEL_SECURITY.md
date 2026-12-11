# Phase 726 — Hardware and Side-Channel Security

## Objective

Add hardware security and side-channel research as a distinct domain, with public trace datasets, open-source toolchains and defensive learning paths that do not target real third-party devices.

## Public datasets and knowledge sources

- **ASCAD** — ANSSI/CEA side-channel benchmark traces for masked AES implementations on AVR and STM32 platforms. The GitHub repository was archived in January 2026; data files are hosted separately.
- **Side-Channel Analysis Dataset Index** — community metadata catalogue for ASCAD, DPA and other trace datasets.
- **AISyLab datasets** — AES_HD and other trace collections with profiling/attack partitions.
- **NIST Hardware-Enabled Security resources** — hardware roots of trust, platform integrity and firmware protection.

## Open-source tools added

- **ChipWhisperer** — open hardware/software toolchain for side-channel measurement and evaluation.
- **OpenOCD** — on-chip debugging and programming.
- **Renode** — embedded system simulation.
- **OpenTitan** — open-source silicon root-of-trust reference project.
- **Verilator** — Verilog/SystemVerilog simulation and verification.

## Learning pathways

1. **Evaluate cryptographic side-channel leakage using public traces** — inspect provenance, analyse trace metadata and evaluate countermeasure concepts using published datasets.
2. **Review a hardware root of trust and secure boot design** — map the trust chain, keys, signatures, rollback protection, debug access and firmware lifecycle using open reference designs and simulation.

## Dedicated category

Added Hardware & Side-Channel Security to the public dataset library and open-source toolbox filters.

## Safety and interpretation boundaries

- Use published benchmark traces or your own dedicated development board with explicit authority.
- Do not target commercial devices, third-party hardware or private keys.
- Side-channel and fault-injection experiments can expose secrets or damage hardware; physical testing requires dedicated lab equipment, safety controls and explicit authorisation.
- OpenOCD debug access can expose firmware and secrets; do not connect to deployed devices without owner/manufacturer approval.
- Simulation does not prove physical silicon behaviour or resistance to side channels.
- A leakage indicator is not necessarily a successful key recovery; report assumptions and evidence precisely.
- The archived ASCAD repository is read-only; record dataset version and source.

## Official references

- ASCAD: https://github.com/ANSSI-FR/ASCAD
- ASCAD v2 details: https://github.com/ANSSI-FR/ASCAD/tree/master/STM32_AES_v2
- Side-channel dataset index: https://github.com/ITSC-Group/sca-datasets
- AISyLab datasets: https://aisylabdatasets.ewi.tudelft.nl/
- ChipWhisperer documentation: https://chipwhisperer.readthedocs.io/
- OpenOCD: https://openocd.org/doc/html/
- Renode: https://renode.readthedocs.io/
- OpenTitan: https://opentitan.org/book/
- Verilator: https://verilator.org/guide/latest/
- NIST Hardware-Enabled Security: https://csrc.nist.gov/projects/hardware-enabled-security

## Verification

Regression tests cover datasets, tools, category filters and both hardware-security learning pathways. CI and security assurance workflows include this branch.
