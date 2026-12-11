# Phase 720 — Live NVD CVE Enrichment

## Objective

Extend the live vulnerability workbench with direct National Vulnerability Database (NVD) CVE API 2.0 lookups. The workbench now queries FIRST EPSS, OSV.dev and NVD.

## NVD integration

- Uses the official NVD CVE API 2.0 endpoint.
- Uses the current cveIds parameter with resultsPerPage=1.
- Displays the NVD record status, English description, publication and modification dates, available CVSS base score/severity/vector and CWE classifications.
- Supports CVSS v4.0, v3.1, v3.0 and v2 metrics when present.
- Handles no-record results separately from transport and schema errors.
- Uses the same user-initiated request controls as other public sources: credentials omitted, 10-second timeout and 1 MB streaming response cap.
- No NVD API key is stored or required for the single user-initiated lookup; the public service may rate-limit unauthenticated requests.

## Interpretation guidance

- NVD may not yet have processed or fully analysed every CVE. Record status and timestamps, and check the CVE List/CNA record for newer information.
- Missing CVSS data is not a zero score; it means no score was returned in the selected NVD record.
- CVSS severity is not the same as exploit probability (EPSS) or known exploitation (CISA KEV).
- NVD's CPE applicability and CVSS data must be matched to the actual product, version, configuration and vendor backport before making remediation decisions.
- External API data is untrusted and rendered as plain text.

## Quality

- Added regression checks for NVD endpoint scope, cveIds query, supported CVSS versions and integration.
- Existing EPSS, OSV and CISA KEV features remain available.
- Added Phase 720 documentation and CI/security workflow triggers.

## Official reference

- NVD CVE API 2.0: https://nvd.nist.gov/developers/vulnerabilities
- NVD API status and updates: https://www.nist.gov/itl/nvd
