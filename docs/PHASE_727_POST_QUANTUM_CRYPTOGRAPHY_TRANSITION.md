# Phase 727 — Post-Quantum Cryptography Transition

## Objective

Add post-quantum cryptography (PQC) standards and open-source prototyping tools, and teach learners to inventory quantum-vulnerable cryptography and plan a careful transition.

## Public NIST standards and guidance

- **FIPS 203 / ML-KEM** — standardized key-encapsulation mechanism for establishing shared secrets.
- **FIPS 204 / ML-DSA** — standardized module-lattice digital signature algorithm.
- **FIPS 205 / SLH-DSA** — standardized stateless hash-based digital signature algorithm.
- **NIST IR 8547** — October 2026 transition guidance for moving from quantum-vulnerable public-key cryptography to post-quantum standards.

NIST has published errata/planning notes for FIPS 203 and FIPS 204. Check current errata and implementation guidance before adopting any algorithm.

## Open-source tools added

- **liboqs** — C library for prototyping and benchmarking post-quantum KEM and signature algorithms.
- **oqs-provider** — OpenSSL 3 provider for PQC and hybrid protocol experimentation.
- **pqm4** — benchmarking framework for post-quantum implementations on ARM Cortex-M4.

These are research and migration-evaluation tools. Check current algorithm support tiers, standardisation status and production guidance.

## Learning pathway

**Plan and test a post-quantum cryptography transition** covers:
- Cryptographic asset inventory across TLS, certificates, key exchange, signatures, firmware updates, identity and stored data.
- Purpose, lifetime, sensitivity and vendor dependency classification.
- FIPS 203/204/205 and NIST IR 8547 interpretation.
- Local Open Quantum Safe test setup.
- Synthetic key and certificate interoperability tests.
- Performance, message-size and compatibility evaluation.
- Certificate chains, HSM/KMS, key backup, rollback and downgrade considerations.
- Phased migration plan and revalidation.

## Dedicated category

Added Post-Quantum Cryptography to the public data library and open-source toolbox filters.

## Security and migration principles

- Do not invent or implement custom cryptographic algorithms.
- Use vetted, maintained libraries and verify standardisation status.
- A successful local prototype is not proof of production readiness.
- Check errata, parameter sets, interoperability, performance, certificate and protocol support.
- Preserve cryptographic agility and a controlled rollback path.
- Do not use production keys or credentials in prototype integrations.
- Avoid blanket claims that an application is “quantum safe” after one algorithm upgrade; inventory all public-key dependencies and trust chains.

## Official references

- FIPS 203 / ML-KEM: https://csrc.nist.gov/pubs/fips/203/final
- FIPS 204 / ML-DSA: https://csrc.nist.gov/pubs/fips/204/final
- FIPS 205 / SLH-DSA: https://csrc.nist.gov/pubs/fips/205/final
- NIST IR 8547: https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf
- Open Quantum Safe: https://openquantumsafe.org/
- liboqs: https://github.com/open-quantum-safe/liboqs
- oqs-provider: https://github.com/open-quantum-safe/oqs-provider
- pqm4: https://github.com/mupq/pqm4

## Verification

Regression tests cover the new standards, tools, category and migration pathway. CI and security assurance workflows include this branch.
