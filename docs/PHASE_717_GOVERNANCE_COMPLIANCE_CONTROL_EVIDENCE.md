# Phase 717 — Governance, Compliance and Control Evidence

## Objective

Expand CyberBreach from technical testing into security governance and assurance, with public frameworks, structured control artefacts and tools that support evidence-led assessment.

## Public knowledge sources added

- **NIST CSF 2.0** — risk-management outcomes organised around Govern, Identify, Protect, Detect, Respond and Recover.
- **NIST SSDF** — secure software development practices. SP 800-218 v1.1 is the final baseline; SP 800-218 Rev. 1 is a draft and must be labelled accordingly.
- **NIST OSCAL** — machine-readable models and schemas for security control catalogues, profiles, implementation statements and assessment artefacts.
- **CIS Controls v8.1** — prioritised safeguards and implementation groups.
- **OWASP SAMM** — software assurance maturity model.
- **CISA Secure by Design** — guidance on product security ownership, transparency and secure defaults.

## Open-source tools added

- **OpenSCAP** — SCAP-based configuration and compliance evaluation.
- **Compliance Trestle** — OSCAL authoring, validation and compliance-as-code workflows.
- **DefectDojo** — vulnerability finding consolidation, ownership and remediation tracking.

## Practical learning pathway

**Map security controls to implementation evidence** teaches learners to:
- Define scope, system boundary and assessment objective.
- Select and record exact framework versions.
- Write implementation statements for selected controls.
- Attach dated evidence with source, owner and assessor notes.
- Separate design intent, implementation status and tested effectiveness.
- Track gaps, compensating controls and retest criteria.
- Produce a management summary without claiming compliance from checklist completion alone.

## Dedicated category

Added a first-class Governance & Compliance category to both the public dataset library and open-source toolbox filters.

## Assurance principles

- A framework is a reference model, not an automatic certification.
- A control being documented does not mean it is implemented.
- An implementation statement does not prove effectiveness.
- Evidence must be current, scoped, attributable and reproducible.
- Draft standards must be labelled and not presented as final.
- Vulnerability reports and assessment evidence can expose sensitive architecture; restrict access and redact before sharing.

## Official references

- NIST CSF 2.0: https://www.nist.gov/cyberframework
- NIST SSDF: https://csrc.nist.gov/Projects/ssdf
- NIST OSCAL: https://pages.nist.gov/OSCAL/
- CIS Controls: https://www.cisecurity.org/controls
- OWASP SAMM: https://owaspsamm.org/
- CISA Secure by Design: https://www.cisa.gov/securebydesign
- OpenSCAP: https://github.com/OpenSCAP/openscap
- Compliance Trestle: https://github.com/oscal-compass/compliance-trestle
- DefectDojo: https://github.com/DefectDojo/django-DefectDojo

## Verification

Regression tests cover new framework resources, tools, category filters and the evidence-based learning pathway. CI and security assurance workflows include this branch.
