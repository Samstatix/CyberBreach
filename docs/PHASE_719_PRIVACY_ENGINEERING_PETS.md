# Phase 719 — Privacy Engineering and Privacy-Enhancing Technologies

## Objective

Expand CyberBreach to teach privacy engineering as part of defensive security, especially when handling security logs, threat intelligence, research datasets and AI/ML analytics.

## Public knowledge sources added

- **NIST Privacy Framework 1.1** — final version published December 8, 2026. It is voluntary privacy risk-management guidance.
- **NIST SP 800-226** — final 2025 guidance for evaluating differential privacy guarantees and deployment hazards.
- **NIST Privacy Risk Assessment Methodology (PRAM)** — worksheets for data mapping, risk assessment and control selection.
- **W3C Data Privacy Vocabulary (DPV)** — structured vocabulary for describing data processing and privacy measures.

## Open-source tools added

- **Microsoft Presidio** — PII detection and anonymisation for text and images.
- **OpenDP** — open-source differential privacy ecosystem.
- **PySyft** — privacy-preserving data science and controlled data access.
- **ARX** — statistical disclosure control and de-identification analysis.

## Learning pathway

**Protect personal data in security analytics** covers:
- Data maps, purposes, data subjects, recipients and retention.
- Direct identifiers, quasi-identifiers and sensitive fields.
- Data minimisation and access control before de-identification.
- PII detection and redaction evaluation.
- Suppression, generalisation, aggregation and differential privacy.
- Privacy parameters, unit of privacy, composition and utility loss.
- Re-identification risk and auxiliary information.
- Retention, deletion, access review and incident response.

## Dedicated category

Added a first-class Privacy Engineering & PETs category to the public data library and open-source toolbox.

## Critical interpretation and safety guidance

- Automated PII detection can miss sensitive values and produce false positives.
- Redaction or pseudonymisation is not automatically anonymisation.
- Differential privacy does not protect raw data while it is collected, stored or analysed.
- A DP claim depends on the mechanism, privacy parameters, unit of privacy, composition, implementation correctness and deployment context.
- More privacy noise can reduce utility; document this trade-off.
- Use synthetic data in beginner labs. Do not upload real personal records to public tools or external services without explicit approval and a lawful basis.
- A completed privacy risk worksheet is not legal advice or proof of legal compliance.

## Official references

- NIST Privacy Framework 1.1: https://www.nist.gov/privacy-framework/privacy-framework
- NIST SP 800-226: https://csrc.nist.gov/pubs/sp/800/226/final
- NIST PRAM: https://www.nist.gov/itl/applied-cybersecurity/privacy-engineering/resources
- W3C DPV: https://github.com/w3c/dpv
- Microsoft Presidio: https://github.com/microsoft/presidio
- OpenDP: https://github.com/opendp/opendp
- PySyft: https://github.com/OpenMined/PySyft
- ARX: https://github.com/arx-deidentifier/arx

## Verification

Regression tests cover privacy sources, tools, category filters and the privacy-aware analytics pathway. CI and security assurance workflows include this branch.
