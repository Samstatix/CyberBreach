# Phase 721 — Firmware and Embedded Device Security

## Objective

Expand the public learning library into firmware and embedded-device security, covering device security baselines, firmware extraction, component analysis, SBOM and isolated emulation.

## Public knowledge sources added

- **NISTIR 8259A** — technical IoT device cybersecurity capability core baseline.
- **NISTIR 8259B** — non-technical manufacturer and third-party supporting capability baseline.
- **NIST IoT Device Cybersecurity Capabilities Catalog** — more detailed capability statements for technical and non-technical requirements.

## Open-source tools added

- **Binwalk** — firmware structure identification and extraction.
- **EMBA** — firmware extraction, static analysis, emulation, SBOM and vulnerability reporting.
- **FACT Core** — firmware analysis and comparison.
- **FirmAE** — Linux-based IoT firmware emulation.
- **unblob** — file and container extraction.
- **QEMU** — architecture and system emulation.

## Learning pathway

**Analyse embedded firmware safely** covers:
- Firmware source, device ownership, version and hash provenance.
- Disposable unprivileged analysis VM setup.
- File-system and firmware structure extraction.
- Component inventory, SBOM and vulnerability triage.
- Manual validation of scanner findings.
- Isolated dynamic emulation with FirmAE or QEMU.
- Mapping observed device capabilities to NISTIR 8259A/8259B.
- Reproducible reporting and retest criteria.

## Dedicated category

Added Firmware & Embedded Security to the public data library and open-source toolbox filters.

## Safety and technical boundaries

- Firmware may contain proprietary code, private keys, credentials and network configuration.
- Analyse only firmware you own or are authorised to inspect.
- Preserve the original firmware image and its SHA-256 hash.
- Run extractors in disposable, unprivileged environments; never execute extracted binaries on the host.
- Do not upload vendor firmware or extracted files to public scanners.
- Emulate only in host-only or tightly isolated networks. Do not bridge emulated vulnerable devices to production or public networks.
- Emulation does not prove how the physical device behaves; hardware, peripherals and safety systems may differ.
- Scanner matches are leads; verify package versions, backports and applicability manually.

## Official references

- NISTIR 8259 series: https://www.nist.gov/itl/applied-cybersecurity/nist-cybersecurity-iot-program/nistir-8259-series
- NISTIR 8259A: https://csrc.nist.gov/pubs/ir/8259/a/final
- NISTIR 8259B: https://csrc.nist.gov/pubs/ir/8259/b/final
- NIST IoT capability catalogue: https://pages.nist.gov/IoT-Device-Cybersecurity-Requirement-Catalogs/
- Binwalk: https://github.com/ReFirmLabs/binwalk
- EMBA: https://github.com/e-m-b-a/emba
- FACT Core: https://github.com/fkie-cad/FACT_core
- FirmAE: https://github.com/pr0v3rbs/FirmAE
- unblob: https://github.com/onekey-sec/unblob
- QEMU: https://www.qemu.org/docs/master/

## Verification

Regression tests cover new NIST sources, firmware tools, category filters and the isolated analysis pathway. CI and security assurance workflows include this branch.
