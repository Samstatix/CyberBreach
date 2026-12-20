# Phase 6 — Dataset Intelligence and Acquisition Engine

Status: development branch. This phase creates a controlled metadata intake layer; it does not download or redistribute third-party data.

## Why
A list of URLs is not an acquisition pipeline. Before a dataset can become a CyberBreach lab, the project needs repeatable records for source identity, version, rights, privacy, malware risk, integrity, acquisition method and review history.

## Intake states
- `discovered`: source page found; no terms or data validated.
- `metadata_review`: publisher, canonical page and dataset identity are being confirmed.
- `rights_pending`: licence/terms are unclear or not yet reviewed. No redistribution.
- `privacy_pending`: privacy and sensitive-data assessment is incomplete. No ingestion.
- `security_pending`: malware/active-content risk is not assessed. No execution.
- `approved_reference_only`: link and metadata may be shown; source files remain upstream.
- `approved_transform`: documented derivative permitted under reviewed terms and safety controls.
- `approved_mirror`: exact redistribution permission and technical controls verified.
- `rejected` / `retired`: do not ingest; preserve audit trail.

## Mandatory controls
1. Default every new source to metadata-only, reference-only and rights pending.
2. Record exact dataset page and publisher, not just a platform homepage.
3. Store licence/terms URL and evidence, reviewer, decision date and permitted use. A repository licence does not automatically cover datasets, screenshots, PCAPs, binaries or third-party files.
4. Record privacy status and malware/active-content status separately. Unknown is not safe.
5. Pin version/date and SHA-256 after lawful acquisition. Keep large datasets out of Git; use controlled object storage with access logging and retention rules.
6. Use allowlisted acquisition connectors, conservative rate limits, checksums, quarantine and malware scanning. Never execute a downloaded artifact during intake.
7. Transform only after rights, privacy and safety gates pass. Prefer synthetic/minimised derivatives when raw data is not suitable.
8. Link each derivative lab to source ID, version, checksum, transformation script commit and reviewer.
9. Retire stale, withdrawn, broken or newly restricted sources; preserve the decision history.
10. Keep source discovery counts separate from hosted challenges and labs.

## Dataset intake record
The JSONL registry under `data/datasets/source-registry.jsonl` is metadata-only. Its entries are leads, not verified dataset assets. All entries begin with rights/privacy/security pending and are not countable as CyberBreach content.

## Acceptance gates
- Metadata: canonical HTTPS page, publisher, stable ID and dataset family.
- Rights: explicit dataset-specific licence/terms evidence; permitted-use decision and reviewer.
- Privacy: documented PII/sensitive-data review and minimisation plan.
- Security: file types, active content and malware risk classified; quarantine and scan evidence.
- Integrity: pinned version, acquisition timestamp and SHA-256 for each acquired artifact.
- Transformation: reproducible script, source lineage and original task design.
- QA: independent answer verification, rubric, accessibility and safety review.
- Release: approved status and auditable release record.

## Phase 6 deliverables
- Machine-readable source registry and JSON Schema.
- Validator that rejects missing/unsafe approvals and prevents discovery records from entering content totals.
- Regression tests for duplicate IDs, unreviewed rights, missing privacy/security checks and invalid mirror decisions.
- CI enforcement for registry changes.
- Initial metadata-only research leads; all remain pending review.
