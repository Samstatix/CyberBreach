# Supabase verification scripts

Run these scripts in the Supabase SQL Editor as the database owner after applying the numbered migrations in order.

- `008_community_teams.sql` checks team-table RLS, direct table privileges, RPC grants and the CTF-only public team ranking rule.
- `009_competition_events.sql` checks event-table RLS, moderator-only event management, protected profile roles and verified event-scoring logic.
- `010_security_hardening.sql` checks private answer-table RLS and grants, removal of legacy answer columns, service-role-only answer provisioning, authenticated answer checking, bcrypt verification, attempt logging, per-user locking, event-window scoring, team-score deduplication and roster snapshot locking.

Run scripts 008–010 after migrations 001–010 and after loading newly rotated private challenge content. Run script 013 after migration 013 has been applied. These scripts are structural smoke checks: they inspect database definitions and privileges but do not replace live tests with separate anon and authenticated users, concurrency tests, account deletion tests or end-to-end staging journeys.

Do not run these scripts against production as a substitute for a reviewed release procedure. Validate migrations and verification SQL in a disposable or staging Supabase project first.


- `011_012_cyro_learning_data.sql` checks private learner-preference and activity history RLS, anonymous denial, read/write privileges and authenticated-only activity recording.\n- `013_cyro_rate_limits.sql` checks the private CYRO rate-limit table, direct table privileges, authenticated-only RPC grants, identity derivation and both request windows.


- Migration 014: company workspace RLS, direct browser privilege denial, authenticated RPC grants, invitation digest storage, email binding, member listing and owner-only ownership transfer. Run 014_company_workspaces.sql after migration 202612010014 in staging.


## Phase 80 — Company evidence register

Run `016_company_evidence_register.sql` after applying migration `202612020002_company_evidence_register.sql`. Confirm RLS is enabled, direct table reads are unavailable to anon/authenticated roles, and only authenticated users can execute the role-checked RPCs.


## Phase 81 — Company incident management

Run `017_company_incident_management.sql` after applying migration `202612020003_company_incident_management.sql`. Confirm all three tenant-scoped tables have RLS enabled and no direct SELECT is available to anon/authenticated roles. Confirm only authenticated users can execute the role-checked incident RPCs.


## Phase 82 — Company asset inventory

Run `018_company_asset_inventory.sql` after applying migration `202612030001_company_asset_inventory.sql`. Confirm all three tenant-scoped tables have RLS enabled and direct SELECT is unavailable to anon/authenticated roles. Confirm only authenticated users can execute the role-checked RPCs.


## Phase 83 — Vulnerability and remediation

Run `019_company_vulnerability_remediation.sql` after applying migration `202612030002_company_vulnerability_remediation.sql`. Confirm the three tenant-scoped tables have RLS enabled and direct SELECT is unavailable to anon/authenticated roles. Confirm only authenticated users can execute the role-checked RPCs.


## Phase 84 — SOC alert management

Run `020_company_soc_alert_management.sql` after applying migration `202612030003_company_soc_alert_management.sql`. Confirm both tenant-scoped tables have RLS enabled and direct SELECT is unavailable to anon/authenticated roles. Confirm only authenticated users can execute the role-checked RPCs.


## Phase 85 — Secure event ingestion

Run `021_company_secure_event_ingestion.sql` after applying migration `202612040001_company_secure_event_ingestion.sql`. Confirm both tenant-scoped tables have RLS enabled and direct SELECT is unavailable to anon/authenticated roles. Confirm event-source administration RPCs are authenticated-only and the ingestion RPC is service-role-only.


## Phase 86 — SIEM integration framework

Run `022_company_siem_integration_framework.sql` after migration `202612040002_company_siem_integration_framework.sql`. Confirm integration profile RLS, browser privilege denial, governance-only management RPCs and service-role-only adapter lookup.


## Phase 87 — EDR integration framework

Run `023_company_edr_integration_framework.sql` after migration `202612040003_company_edr_integration_framework.sql`. Confirm EDR profile RLS, browser privilege denial, governance-only profile management and service-role-only adapter lookup.


## Phase 87 — EDR integration framework

Run `023_company_edr_integration_framework.sql` after migration `202612040003_company_edr_integration_framework.sql`. Confirm EDR profile RLS, browser privilege denial, governance-only profile management and service-role-only adapter lookup.


## Phase 88 — Detection rules engine

Run `024_company_detection_rules_engine.sql` after migration `202612040004_company_detection_rules_engine.sql`. Confirm rules and match tables have RLS and no direct browser SELECT, management RPCs are role-checked, and the evaluator is trigger-only.


## Phase 89 — Event correlation engine

Run `025_company_event_correlation_engine.sql` after migration `202612040005_company_event_correlation_engine.sql`. Confirm correlation rule and match tables have RLS and no direct browser SELECT, governance-only management RPCs and trigger-only evaluator.


## Phase 90 — Threat intelligence

Run `026_company_threat_intelligence.sql` after migration `202612040006_company_threat_intelligence.sql`. Confirm indicator and match tables have RLS and no direct browser SELECT, management RPCs are role-checked, and enrichment is trigger-only.


## Phase 91 — SOAR playbook framework

Run `027_company_soar_playbook_framework.sql` after migration `202612040007_company_soar_playbook_framework.sql`. Confirm playbook and run tables have RLS and no direct browser SELECT, governance-only playbook management, and run requests remain pending approval.


## Phase 92 — SOAR approval and controlled execution

Run `028_company_soar_approval_execution.sql` after migration `202612040008_company_soar_approval_execution.sql`. Confirm run event RLS, browser privilege denial, and four-eyes approval plus approver-only execution RPC controls.


## Phase 93 — Vulnerability intelligence

Run `029_company_vulnerability_intelligence.sql` after migration `202612040009_company_vulnerability_intelligence.sql`. Confirm CVE intelligence RLS, browser privilege denial, governance-only write RPCs and trigger-only CVE synchronization.


## Phase 94 — Attack surface management

Run `030_company_attack_surface_management.sql` after migration `202612040010_company_attack_surface_management.sql`. Confirm exposure RLS, browser privilege denial and role-checked tenant RPCs.


## Phase 95 — SOC analytics

Run `031_company_soc_analytics.sql` after migration `202612040011_company_soc_analytics.sql`. Confirm anonymous execution is denied and authenticated execution remains workspace-role-checked.


## Phase 96 — Threat hunting workbench

Run `032_company_threat_hunting_workbench.sql` after migration `202612040012_company_threat_hunting_workbench.sql`. Confirm anonymous execution is denied, authenticated execution is granted, and workspace role/pagination bounds are enforced.


## Phase 97 — Compliance control mapping

Run `033_company_compliance_control_mapping.sql` after migration `202612040013_company_compliance_control_mapping.sql`. Confirm control and assessment RLS, browser privilege denial and governance-only write RPCs.


## Phase 98 — Security exception governance

Run `034_company_security_exception_governance.sql` after migration `202612040014_company_security_exception_governance.sql`. Confirm RLS, direct browser privilege denial, authenticated RPC grants, four-eyes review and bounded expiry.


## Phase 99 — Enterprise security command center

Run `035_company_security_posture_command_center.sql` after migration `202612040015_company_security_posture_command_center.sql`. Confirm anonymous execution is denied and authenticated execution is granted; verify workspace membership checks and aggregate-only response.


## Phase 100 — Unified Security Operations Platform

Run `036_company_unified_security_operations.sql` after migration `202612040016_company_unified_security_operations.sql`. Confirm anonymous execution is denied, authenticated execution is granted and workspace membership checks and bounded queue results are enforced.


## Phase 101 — Student Battle Arena

Run `037_student_battle_arena.sql` after `202612040017_student_battle_arena.sql`. Validate table RLS, no direct browser write grants, authenticated RPC execution, invitation ownership, fixed team rosters, 1–8 member constraints, rate limiting, one challenge claim per battle, global first-solve XP and opt-in public battle rankings.


## Phase 102 — RangeForge isolated lab control plane

Apply \`202612130001_rangeforge_control_plane.sql\` only in a disposable or staging Supabase project after reviewing the migration. Run \`039_rangeforge_control_plane.sql\` as the database owner to check RLS, direct privileges, RPC grants, default-deny settings, worker lease controls, lock ordering and verified cleanup. The verification script is structural and does not replace provider-specific isolation tests. Session creation and worker claims also require a service-role worker heartbeat no older than 90 seconds; the learner status RPC exposes only the readiness boolean.

The CI database contract job bootstraps a minimal Supabase-compatible auth schema in disposable PostgreSQL, applies the migration, runs the structural verification and executes \`supabase/tests/rangeforge_control_plane_runtime.sql\`. This does not deploy or provision a real lab. A production worker still requires an approved provider adapter, stable provider idempotency, resource discovery, network isolation, hard resource ceilings, verified teardown and independent security review.


## Phase 28.1 — SOAR run lifecycle hardening

Run `037_soar_run_lifecycle_hardening.sql` after applying migrations 007, 008 and 014. Confirm the run expiry column, expiry guard trigger, restricted direct table access and authenticated-only lifecycle RPC grants.

## Phase 28.2 — SOC alert enrichment and risk prioritization

Run `038_alert_enrichment_risk_prioritization.sql` after migrations 006, 009, 011 and 015. Confirm RLS, tenant-scoped alert foreign keys, direct browser privilege denial, secured RPC grants and evidence-source joins.


## Phase 28.3 — Threat feed quarantine and analyst review

Run `039_threat_feed_quarantine_review.sql` after the threat source registry, threat indicator library and migration `202612230016_threat_feed_quarantine_review.sql`. Confirm observation and batch tables have RLS enabled, direct browser table access is denied, per-source IOC deduplication is enforced, and staging, review and batch-history RPCs have fixed search paths and authenticated-only grants.


## Phase 28.4 — Quarantined live connector integration

Run `040_quarantined_connector_integration.sql` after migrations `202612230016_threat_feed_quarantine_review.sql` and `202612260001_phase_28_4_quarantined_connector_ingestion.sql`. Confirm the legacy direct-ingestion connector RPC is no longer executable, the replacement staging wrapper is service-role-only, connector staging calls the Phase 28.3 quarantine RPC, expiry is retained, and source provenance is created only after analyst approval.
