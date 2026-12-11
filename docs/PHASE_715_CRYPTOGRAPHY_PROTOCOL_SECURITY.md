# Phase 715 — Cryptography and Protocol Security Learning

## Objective

Add a dedicated cryptography resource category and practical pathways for understanding protocol behaviour, cryptographic test vectors and secure library use.

## Public knowledge and test-vector sources

- **Project Wycheproof** — community-maintained JSON test vectors for known cryptographic edge cases, specification inconsistencies and implementation bugs. The project states Apache-2.0 terms.
- **NIST CAVP** — official programme information, validation lists and test methods. Informal local vector testing is not formal NIST validation.
- **RFC 8446 / TLS 1.3** — normative IETF protocol specification.
- **Cryptopals** — progressive educational cryptography challenges for local learning.

## Open-source tools added

- OpenSSL — certificate, key and TLS diagnostics.
- libsodium — high-level modern cryptographic APIs.
- GnuPG — OpenPGP encryption, signatures and key management.
- age — simple file encryption for training and practical use.

## Learning pathways

1. **Validate cryptographic implementations with test vectors** — select trusted vectors, test positive and negative cases, inspect nonce/key handling and document validation limits.
2. **Understand and inspect a TLS 1.3 connection** — inspect a local test handshake, certificate chain, negotiated protocol and server configuration.

## Dedicated category

Added a first-class cryptography category to both the public dataset library and open-source toolbox filters.

## Safety and technical guidance

- Prefer maintained, established cryptographic libraries and high-level APIs.
- Never design custom cryptographic primitives for production.
- Passing test vectors is not a security certification or formal FIPS validation.
- Never reuse a nonce with the same key where the algorithm requires nonce uniqueness.
- Keep private keys and training keyrings separate from personal or production keys.
- Use disposable test certificates and local TLS services.
- Verify fingerprints out-of-band and protect key recovery material.
- Do not treat encryption without authentication as sufficient protection.

## Official references

- Project Wycheproof: https://github.com/C2SP/wycheproof
- NIST CAVP: https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program
- RFC 8446: https://www.rfc-editor.org/rfc/rfc8446
- Cryptopals: https://cryptopals.com/
- OpenSSL: https://docs.openssl.org/
- libsodium: https://doc.libsodium.org/
- GnuPG: https://gnupg.org/documentation/
- age: https://github.com/FiloSottile/age

## Verification

Regression tests cover the new dataset IDs, tools, dedicated category and both learning pathways. CI and security assurance workflows include this branch.
