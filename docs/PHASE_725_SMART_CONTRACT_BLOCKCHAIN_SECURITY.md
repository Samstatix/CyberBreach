# Phase 725 — Smart Contract and Blockchain Security

## Objective

Add blockchain and smart-contract security as a distinct learning domain, using current OWASP knowledge, public research corpora, intentionally vulnerable local challenges and open-source analysis/fuzzing tools.

## Public knowledge and training resources

- **OWASP Smart Contract Top 10 (2026)** — a forward-looking awareness list based on incidents and practitioner input collected during 2025. The project page states CC BY-NC-SA 4.0 licensing.
- **OWASP SCWE** — smart-contract weakness enumeration.
- **SmartBugs Curated** — research corpus of vulnerable Solidity contracts and labels.
- **OpenZeppelin Ethernaut** — browser-based smart-contract security wargame.
- **Damn Vulnerable DeFi** — local DeFi security challenge suite.
- **DeFiHackLabs** — local incident reproduction tests.
- **Solidity Security Considerations** — official compiler-language security guidance.

## Open-source tools added

- **Slither** — Solidity/Vyper static analysis.
- **Mythril** — EVM bytecode symbolic analysis.
- **Echidna** — property-based smart-contract fuzzing.
- **Foundry** — local EVM development, fuzzing and invariant testing.
- **Medusa** — stateful smart-contract fuzzing.
- **Aderyn** — Solidity static analysis.

## Learning pathway

**Review and test a smart contract safely** covers:
- Source, compiler, commit and licence provenance.
- Local Anvil EVM with test-only tokens and no real keys.
- OWASP weakness mapping and trust-boundary review.
- Static analysis with Slither/Aderyn.
- Bounded symbolic analysis with Mythril.
- Invariant and property-based testing with Foundry, Echidna and Medusa.
- Defensive remediation and regression testing.
- Separation of confirmed findings, hypotheses and residual risk.

## Dedicated category

Added Blockchain & Smart Contracts to the public data library and open-source toolbox filters.

## Safety and financial boundaries

- All exercises use local EVMs, test-only tokens and disposable accounts.
- Never enter a real seed phrase, private key or production wallet into a lab, repository or CI.
- Do not deploy vulnerable challenge contracts to public networks.
- Do not interact with live contracts holding real funds as part of beginner training.
- Reproduction scripts must run against local forks or isolated local chains; never broadcast exploit transactions to mainnet or public testnets.
- Static analysis, symbolic execution and fuzzing are complementary techniques, not proof of security.
- Review licensing before redistributing OWASP Top 10 or third-party challenge material.

## Official references

- OWASP Smart Contract Top 10 2026: https://scs.owasp.org/sctop10/
- OWASP SCWE: https://scs.owasp.org/SCWE/
- SmartBugs Curated: https://github.com/smartbugs/smartbugs-curated
- Ethernaut: https://ethernaut.openzeppelin.com/
- Damn Vulnerable DeFi: https://github.com/theredguild/damn-vulnerable-defi
- DeFiHackLabs: https://github.com/SunWeb3Sec/DeFiHackLabs
- Solidity security considerations: https://docs.soliditylang.org/en/latest/security-considerations.html
- Slither: https://github.com/crytic/slither
- Mythril: https://github.com/Consensys/mythril
- Echidna: https://github.com/crytic/echidna
- Foundry: https://book.getfoundry.sh/
- Medusa: https://github.com/crytic/medusa
- Aderyn: https://github.com/Cyfrin/aderyn

## Verification

Regression tests cover new public resources, tools, category filters and the local EVM learning pathway. CI and security assurance workflows include this branch.
