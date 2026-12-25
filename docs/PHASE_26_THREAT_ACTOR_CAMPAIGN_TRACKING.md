# Phase 26 — Threat Actor Intelligence & Campaign Tracking

## Objective
Build workspace-scoped threat actor profiles and evidence-led campaign investigations on top of the Phase 25 automated threat intelligence and IOC provenance layer.

## Data model
- `company_workspace_threat_actors`: actor/cluster profiles, aliases, category, motivation, sophistication, analyst summary, confidence and lifecycle status.
- `company_workspace_threat_campaigns`: campaign hypothesis, status, time bounds, optional actor association, attribution confidence and explicit rationale.
- `company_workspace_threat_campaign_indicators`: workspace-scoped links to existing IOC records, with relationship type, confidence and analyst evidence note.
- `company_workspace_threat_campaign_techniques`: ATT&CK technique IDs, tactic/name metadata, confidence and evidence note.
- `company_workspace_threat_campaign_events`: timestamped campaign observations and source references, optionally linked to an IOC.

Every relationship is tenant-scoped through composite workspace foreign keys. Actor attribution is not inferred from indicator overlap. A campaign can remain unattributed, and attribution strength is explicitly an analyst assessment with a rationale.

## User experience
- Company workspace route: `/company/threat-actors`.
- Actor register and campaign register.
- Create actor profiles and campaigns.
- Link existing workspace IOCs using a typed relationship (infrastructure, delivery, payload, callback, observed, associated or benign context).
- Map ATT&CK techniques with confidence and evidence notes.
- Add chronological observations, including optional linked indicators and source references.
- Update campaign lifecycle and attribution assessment with an audit event.
- Existing IOC library links to the new workbench.

## Security
- RLS is enabled on all five new tables; direct browser table access is revoked.
- Read RPC requires authenticated workspace membership in owner/admin/security_lead/analyst/auditor roles.
- Write RPCs require owner/admin/security_lead/analyst membership.
- Every mutation verifies the workspace membership from the current auth identity and writes to the workspace audit log, including IOC and ATT&CK relationship changes.
- Composite foreign keys prevent linking an actor, campaign or indicator across workspaces.
- No external threat actor attribution, live enrichment, automated blocking or response is performed.

## Analyst safeguards
- Actor profiles represent tracked entities or clusters, not confirmed identities.
- Campaigns are hypotheses until evidence supports stronger conclusions.
- Attribution levels are unassessed, possible, moderate or strong; assessed levels require a rationale of at least 20 characters and nonzero confidence.
- Campaign creation and updates enforce the same attribution rule in the database, not only in the browser.
- IOC and ATT&CK relationship links require an evidence note of at least 8 characters; confidence is recorded separately.
- Indicator and technique relationships carry their own confidence and evidence notes.
- Benign context is an explicit indicator relationship to reduce confirmation bias.
- ATT&CK technique IDs are syntactically validated; the analyst supplies the technique description and mapping evidence.

## Migration integrity
- The campaign update RPC uses a correctly dollar-quoted PL/pgSQL function body terminator (`end;$;`).
- A regression test checks the function terminator to prevent recurrence.
- The verification script performs fail-fast checks before emitting diagnostic summaries.

## Deployment sequence
1. Merge and deploy Phase 25 before Phase 26; Phase 25 creates the IOC history/provenance foundation.
2. Apply `202612230009_threat_actor_campaign_intelligence.sql`.
3. Deploy the web application containing the new route.
4. Verify role boundaries, workspace isolation, composite relationship constraints, campaign updates and timeline insertion.
5. Run `supabase/verification/032_threat_actor_campaign_tracking.sql`; it fails fast if table RLS, direct table grants, RPC execution grants, fixed function search paths or workspace foreign keys do not meet the expected security contract.
6. Confirm CI, production build and Vercel preview before merge.

## Out of scope
- Automatic actor attribution or claims that a campaign is operated by a named group.
- External vendor API lookups, DNS/WHOIS/reputation queries or scraping.
- Automatic containment, blocking, quarantine or response actions.
- STIX/TAXII import/export (candidate for a later phase).

## Phase 26.2 — Investigation cases and evidence ledger

### Data model
- `company_workspace_threat_cases`: workspace-scoped cases with lifecycle status, severity, priority, optional assignee and closure timestamp.
- `company_workspace_threat_case_campaigns`: explicit case-to-campaign relationships with relationship type, confidence and analyst rationale.
- `company_workspace_threat_case_evidence`: evidence metadata with type, source reference, optional SHA-256 digest, reliability, confidence and collection time.

### Workflow and safeguards
- Case creation, status/severity/priority changes, campaign linking and evidence additions are performed through membership-checked RPCs.
- Assignees must be members of the same workspace.
- Case-to-campaign and case-to-evidence relationships use composite workspace foreign keys.
- Evidence SHA-256 values are format-validated; evidence reliability is explicitly labelled and defaults to unverified.
- Case creation, updates, campaign links and evidence additions write workspace audit events.
- No binary file upload or evidence storage bucket is created in this migration; evidence entries store metadata and references only.

### Deployment
1. Apply Phase 25 migration 008.
2. Apply Phase 26 migration 009.
3. Apply Phase 26.2 migration 010.
4. Run `supabase/verification/032_threat_actor_campaign_tracking.sql` and `supabase/verification/033_threat_investigation_cases.sql`.
5. Run focused tests, typecheck and production build before merge.

The Phase 26.2 database and RPC foundation is implemented; a dedicated case-management interface and real attachment storage are follow-on work.

## Phase 26.3 — Investigation case management interface

- Added the company route `/company/threat-cases` and a dedicated investigation case queue/detail workspace.
- Dashboard metrics summarize open cases, critical open cases, evidence records and related campaigns.
- Analysts with write-capable workspace roles can create cases, assign workspace members, update status/severity/priority, add evidence metadata and link campaigns.
- Read-only workspace roles can inspect case and evidence records.
- Campaign relationships display relationship type, rationale and confidence.
- Evidence records display provenance references, reliability, confidence and optional SHA-256 digest.
- The threat actor/campaign workbench links directly to the case queue.
- Evidence upload is not yet implemented: this interface manages evidence metadata and references. A private object-storage bucket, signed upload/download URLs, malware scanning and retention controls must be designed before enabling binary uploads.

### Phase 26.3 validation status
- UI contract tests have been added for route registration, workspace-scoped RPC use, case workflow, evidence metadata and campaign linking.
- Run the full Vitest suite, TypeScript typecheck and production build before merge.
- Apply migrations 008–010 and run verification scripts 032 and 033 in staging before deployment.

## Phase 27.1 — Explainable threat intelligence correlation

### Correlation signals
- Shared enabled, unexpired IOC linked to two or more campaigns, excluding links explicitly marked `benign_context`.
- Repeated SHA-256 digest recorded in two or more distinct investigation cases.
- Each finding stores the contributing campaign/case references and the relevant link/evidence metadata.
- The shared-indicator heuristic score is the rounded mean of the IOC confidence and the campaign-link confidence values.
- The repeated-hash heuristic score is the rounded mean of the contributing evidence confidence values.
- Scores are triage hints, not probabilities, proof of common control, or automatic threat-actor attribution.

### Analyst review workflow
- New findings can be marked reviewed, dismissed or reopened.
- Each review transition is workspace-audited.
- Each scan marks previous findings as not current, then refreshes the matching findings. Reviewed/dismissed states are preserved when a finding reappears.
- The UI separates current findings from historical findings no longer produced by the latest scan.

### Security and deployment
- Added RLS-protected correlation records with direct browser table access revoked.
- Added three workspace-membership-checked SECURITY DEFINER RPCs with fixed search paths.
- Added fail-fast verification at `supabase/verification/034_threat_intelligence_correlations.sql`.
- Apply migrations 008–011 in order, then run verification scripts 032–034.
- Run the web Vitest suite, typecheck and production build before merging. Database execution and CI are not claimed complete until confirmed in staging.

## Phase 27.2 — MITRE ATT&CK campaign mapping and coverage

- Added workspace-authorized RPC `get_company_workspace_attack_coverage` to aggregate campaign-to-technique mappings across the canonical 14 Enterprise ATT&CK tactics.
- Reports mapped tactics, unique techniques, campaigns with mappings, technique frequency and average analyst-recorded mapping confidence.
- Separates unknown/unrecognized tactic labels rather than silently assigning them to a canonical tactic.
- Added `/company/attack-coverage` with tactic matrix, technique-to-campaign detail and workspace selector.
- Added ATT&CK Navigator layer JSON export. Navigator technique scores represent recorded mapping confidence only, not detection effectiveness, likelihood or probability.
- Added fail-fast RPC permission verification at `supabase/verification/035_mitre_attack_coverage.sql`.
- This phase reports observed campaign mappings. It does not claim that an organization detects or can prevent a technique; detection coverage requires separate control-to-technique evidence.
- Apply migrations 008–012 in order and run verification scripts 032–035. Execute the web tests, typecheck and production build before merge.

## Phase 27.3 — Defensive detection coverage and validation

- Added workspace-scoped detection-rule-to-ATT&CK technique mappings with rationale and bounded mapping confidence.
- Added analyst-recorded validation states: not tested, passed, failed and needs tuning.
- Validation outcomes include test notes, timestamp and validating user, and are written to the workspace audit log.
- Added a coverage RPC that joins observed campaign techniques with enabled/disabled detection rules and validation outcomes.
- Technique status distinguishes validated, mapped-but-untested, failed, needs tuning, disabled-only and unmapped.
- Added `/company/detection-coverage` with governance-only mapping and validation actions. Read-only roles can inspect coverage.
- Mapping and validation RPCs are restricted to owner, admin and security lead roles; table access is revoked from browser roles and RLS is enabled.
- Added fail-fast security verification at `supabase/verification/036_detection_coverage_validation.sql`.
- A passed state means an authorized analyst recorded a passing validation. It is not proof of continuous detection, universal effectiveness or prevention.
- Apply migrations 008–013 in order and run verification scripts 032–036. Run web tests, typecheck and production build before merge.

## Phase 28.1 — SOAR approval lifecycle hardening

- Added a 24-hour expiry window to pending and approved playbook runs; legacy records are backfilled from their request timestamps.
- Expired runs are transitioned to `expired` with run-event, alert-event and workspace-audit records.
- A database trigger blocks expired runs from being approved or executed, even if an older client calls an RPC directly.
- Run requests for the same workspace/playbook/alert are serialized with a transaction-scoped advisory lock. Stale requests are expired before duplicate checks.
- Requesters and governance roles can cancel pending or approved, not-yet-executed runs with a required reason.
- The queue displays expiry timestamps and supports cancellation. The UI expires stale requests before loading the queue.
- Added fail-fast verification at `supabase/verification/037_soar_run_lifecycle_hardening.sql`.
- This phase retains the existing internal-action allow-list and four-eyes approval. It adds no shell, endpoint isolation or external vendor execution.
- Apply migrations 007, 008 and 014 in order; run verification 027 and 037 and execute the focused web tests before merge.

## Phase 28.2 — Automated Incident Enrichment & Risk Prioritization

- Adds an analyst-triggered enrichment workflow to each SOC alert profile.
- Correlates the selected alert with enabled, unexpired IOC matches, related threat campaigns, campaign ATT&CK techniques, enabled detection-rule matches and current shared-indicator correlation findings.
- Calculates a transparent, bounded risk score using the alert's existing severity baseline and capped contributions from recorded intelligence evidence.
- Produces an evidence confidence value, factor breakdown, evidence snapshot and practical analyst recommendations.
- Preserves historical enrichment snapshots and records each run in alert activity and the workspace audit log.
- Does not automatically alter alert severity, declare compromise or actor attribution, create incidents, ingest telemetry or execute SOAR playbooks.
- Workspace isolation, RLS, revoked direct table access and membership-checked RPCs are retained. Auditors may view the latest snapshot but cannot trigger enrichment.
- Verification: `supabase/verification/038_alert_enrichment_risk_prioritization.sql`.
- Focused regression tests: `apps/web/src/features/company/companyAlertEnrichment.test.ts`.
- Apply migration `202612230015_alert_enrichment_risk_prioritization.sql` after migrations 006, 009, 011 and the preceding Phase 28.1 migration 014.


## Phase 28.3 — Threat Feed Quarantine & Analyst Approval

- Extends the existing normalized threat feed import workflow rather than introducing a duplicate feed registry.
- Feed observations are staged in a tenant-scoped quarantine table and deduplicated by workspace, source, indicator type and normalized value.
- Confidence is capped by the registered source trust score. Invalid records are rejected individually; valid records continue through the batch.
- Each batch is recorded in a feed ingestion history table. Repeated pending observations refresh last-seen time without reopening reviewed records.
- Only workspace governance roles can approve or reject observations. Approval promotes an indicator into the canonical IOC library with a default 30-day expiry; rejection never activates it.
- Existing manually disabled indicators remain disabled when a duplicate feed observation is approved. Existing source provenance is preserved.
- Auditors and analysts can read the review queue; only owner/admin/security lead roles can approve or reject.
- Phase 28.3 introduced operator-supplied normalized JSON quarantine. The fixed-host OTX, URLhaus and ThreatFox collectors and scheduler were already delivered in Phases 24–25; Phase 28.4 now routes their observations through this same quarantine. Generic user-configurable TAXII URL fetching remains deferred until a controlled egress proxy can enforce destination policy.
- Verification: `supabase/verification/039_threat_feed_quarantine_review.sql`.
- Regression tests: `apps/web/src/features/company/companyThreatFeedGovernance.test.ts`.
- Apply migration `202612230016_threat_feed_quarantine_review.sql` after the existing threat source registry and IOC indicator migrations.


## Phase 28.4 — Quarantined Live Connector Ingestion & Edge Hardening

- Corrects the Phase 24/25 connector ingestion path: automated OTX, URLhaus and ThreatFox observations now enter the Phase 28.3 quarantine queue instead of being promoted directly into the active IOC library.
- Revokes the legacy service-role connector RPC that directly invoked active IOC ingestion. A replacement service-role-only wrapper records connector runs and calls the authenticated, membership-checked Phase 28.3 staging RPC using the verified connector actor identity.
- Preserves provider-supplied expiry timestamps in quarantined observations. Expired records are rejected during staging; observations that expire while awaiting review are marked expired rather than promoted.
- Approved indicators receive a bounded expiry (provider expiry when present, otherwise 30 days, capped at 90 days) and create multi-source provenance records only after approval.
- Keeps existing manually disabled indicators disabled when an approved feed observation duplicates them.
- Hardens the sync Edge Function: exact configured browser origin, strict Bearer authentication, JSON-only bounded request bodies, UUID validation, bounded provider response streaming (5 MB), 20-second provider timeout and redirect rejection.
- Provider endpoints remain fixed in server code; arbitrary user-supplied fetch URLs are not accepted. Generic TAXII endpoint configuration is intentionally deferred until a controlled egress proxy can enforce DNS/IP destination policy.
- The connector UI now reports staged-for-review counts rather than implying that collection activates IOCs.
- Migration: `202612260001_phase_28_4_quarantined_connector_ingestion.sql`.
- Verification: `supabase/verification/040_quarantined_connector_integration.sql`.
- Regression tests: `apps/web/src/features/company/companyQuarantinedConnectorIntegration.test.ts`.
- Apply Phase 28.3 migration 016 before Phase 28.4 migration 001. The migration keeps the old Edge Function RPC name as a safe quarantine-delegating alias, so apply the migration first and then deploy the updated `sync-threat-connector` Edge Function and set `CONNECTOR_ALLOWED_ORIGIN` to the exact production origin. Existing Phase 25 Cron/Vault scheduler configuration remains the scheduling mechanism.
