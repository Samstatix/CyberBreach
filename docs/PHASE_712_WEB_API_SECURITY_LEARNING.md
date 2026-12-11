# Phase 712 — Web and API Security Learning

## Objective

Add structured OWASP knowledge and intentionally vulnerable local applications so learners can progress from basic HTTP inspection to evidence-based web and API security verification.

## Public resources added

- OWASP Web Security Testing Guide (WSTG) — a repeatable testing methodology for web applications and services.
- OWASP Application Security Verification Standard (ASVS) — verifiable security requirements for design, development and testing.
- OWASP API Security Top 10 — an API-specific risk taxonomy.
- OWASP WebGoat — guided intentionally vulnerable web application lessons.
- OWASP crAPI — intentionally vulnerable API training application.
- OWASP WrongSecrets — secret-management anti-pattern training application.

## Tools added

- Nuclei — template-driven vulnerability validation; templates must be reviewed and only run on authorised targets.
- testssl.sh — TLS/SSL configuration assessment for systems the learner owns or is authorised to test.

## Learning pathway

**Verify web and API security controls** includes:
- Scope and rules of engagement for local labs.
- WSTG/ASVS versioned checklists.
- Object-level and property-level authorization reasoning.
- Request/response evidence collection.
- Passive-first inspection and narrowly scoped active validation.
- Server-side fixes and negative regression tests.
- Evidence-backed findings and retesting.

## Safety and quality boundaries

- WebGoat, crAPI and WrongSecrets are deliberately vulnerable. Run them locally or in isolated disposable environments only.
- Do not deploy intentionally vulnerable applications on public networks.
- Do not run Nuclei or active scanners against arbitrary internet targets.
- A scanner result is a lead, not a confirmed vulnerability. Manually validate scope, evidence and impact.
- An API security check must test both authorised and denied access paths. Client-side UI hiding does not enforce authorization.
- Record the exact OWASP guide/standard version and tool/template version used.

## Official references

- OWASP WSTG: https://wstg.owasp.org/
- OWASP ASVS: https://asvs.owasp.org/
- OWASP API Security: https://owasp.org/www-project-api-security/
- OWASP WebGoat: https://github.com/WebGoat/WebGoat
- OWASP crAPI: https://github.com/OWASP/crAPI
- OWASP WrongSecrets: https://github.com/OWASP/wrongsecrets
- Nuclei: https://github.com/projectdiscovery/nuclei
- testssl.sh: https://github.com/testssl/testssl.sh

## Verification

Regression tests check the new OWASP resource IDs, tools and web/API verification pathway. CI and security assurance workflows include this branch.
