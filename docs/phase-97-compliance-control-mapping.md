# Phase 97 — Compliance Control Mapping

## Overview
Phase 97 adds a workspace compliance control register for ISO 27001, NIST CSF, CIS Controls, SOC 2 and PCI DSS. Organizations can map their own control IDs and requirements, assign owners, record evidence references, assess implementation status and schedule reviews.

## Assessment states
- Not assessed
- Implemented
- Partially implemented
- Not implemented
- Not applicable

Every assessment records the previous and new status, note, evidence reference, actor and timestamp. Reassessments are retained as history.

## Security
Controls and assessment history are tenant-scoped, RLS-enabled and unavailable through direct browser table grants. Only owner, admin and security lead can create/update control assessments. Analysts and auditors can read the register.

## Boundaries
Framework control descriptions are user-entered and should be checked against the organization's licensed/current standard. This module does not certify compliance or provide legal attestation.

## Deployment
Apply `202612040013_company_compliance_control_mapping.sql` and run `033_company_compliance_control_mapping.sql` in staging.
