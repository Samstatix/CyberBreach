# CyberBreach — Product and Integration Architecture

**Status:** Active implementation architecture  
**Repository:** `Samstatix/CyberBreach`  
**Current development baseline:** `milestone-11-competitions`  
**Previous milestones:** `milestone-5/linux-lab-path`, `milestone-6/platform-hardening`, `milestone-7-gameplay-integrity`  
**Deployment target:** independent standalone web application. This repository remains the only development source of truth; the optional embedding adapter is not a dependency.

## Product boundary
CyberBreach is a cybersecurity learning and practical challenge product, not merely a CTF scoreboard:
1. Cyber Academy — courses, lessons, guided exercises and progress.
2. CTF Arena — six categories and server-scored medium, hard and expert challenges.
3. Cyber Labs — browser simulations, fictional incident-response missions and external or separately hosted isolated labs.
4. Community — team creation, invitation-based membership, private-by-default workspaces, opt-in individual and team leaderboards.
5. AI Security Research — LLM, agent and adversarial AI security learning.

Player progression is a cross-platform system connecting learning, challenges and incident-response missions; it is not a separate product pillar.

The product is free to access. No premium-only learning or paid competitive advantage is planned.

## Confirmed architecture

### Frontend
- React 18 + TypeScript.
- Vite for standalone development and quality checks.
- React Router for internal feature navigation.
- Feature-oriented source tree under `apps/web/src/features`.
- Shared dark navy/cyan design tokens.
- Mountable `CyberBreachModule` component accepting a router basename.
- CSS prefix build emits `dist/cyberbreach.integration.css`, scoped under `.cyberbreach-root`.

An optional host-application guide describes how to mount the reusable client-side module and namespaced stylesheet. Standalone deployment remains the default and does not depend on any external website.

### Platform services
Supabase provides Auth and PostgreSQL. RLS protects user-owned data; SQL functions handle trusted operations requiring atomicity or private data access. The browser receives only the public project URL and publishable/anon key. Never expose a service-role key or database password to public frontend variables.

### Scoring boundary
- Browser code contains challenge prompts, fictional evidence and progressive hints only.
- Expected flag digests live in `challenge_secrets`, which browser roles cannot read.
- A SECURITY DEFINER database function verifies flags using `auth.uid()`, rate-limits attempts and awards first-solve XP transactionally.
- Full walkthroughs live in `challenge_solutions`; an RPC returns them only after the authenticated user solves the challenge.
- Individual and team leaderboards are opt-in and return aggregate public fields only. Team membership and invitations are managed through authenticated RPC functions.


### Player progression and achievements
- `academy_lesson_catalog` allow-lists published lessons and fixed rewards. `complete_academy_lesson` awards 25 personal XP once per lesson.
- `operations_mission_catalog` stores private answer keys and fixed rewards. `complete_operations_mission` verifies the selected response and awards 100 personal XP once per mission.
- First-time verified CTF solves award the challenge's published points as XP through the existing trusted scoring function.
- `xp_ledger` is the append-only personal XP ledger. The level curve uses cumulative thresholds; ranks progress from Recruit to Elite.
- `achievement_catalog` defines badges and `user_achievements` stores append-only unlocks computed by trusted database functions.
- `get_player_progress` returns the signed-in user's XP, level, rank, lesson completions, challenge solves, mission completions, lab task completions and unlocked achievements.
- The multi-discipline workbench is practice-only and awards no competitive points; its six modules use synthetic data and make no real target requests.
- Individual and team public leaderboards deliberately count only `challenge_solve` ledger events. Academy, Operations and browser-lab XP do not affect competitive rankings.

### Labs boundary
Browser simulations use synthetic data and allow-listed client-side commands. They are not real shells. Real labs are reached through specialist training providers or a future reviewed hosted-lab portal. The optional portal URL is a launch link only; it does not provision a session. Do not place Docker, privileged containers, a host Docker socket or arbitrary shell execution inside Vercel functions.

A future CyberBreach-hosted lab service must be a separate security boundary with disposable workloads, CPU/memory/process/time limits, no privileged mode, no host mounts, default-deny network egress, session expiry, abuse controls and automated teardown. It must be reviewed before public activation.

## Repository structure
```text
CyberBreach/
├── apps/web/src/
│   ├── app/                 # Feature route tree
│   ├── components/          # Shared application shell
│   ├── features/            # academy, auth, community, ctf, labs, operations, progression, research
│   ├── integration/         # Next.js mount adapter and guide
│   ├── lib/                 # Supabase and runtime configuration
│   └── styles/              # Tokens and feature styles
├── docs/                    # Architecture, policy and decisions
├── scripts/                 # Repository maintenance scripts
└── supabase/
    ├── migrations/           # Ordered SQL migrations
    └── seed.sql              # Categories and original challenge catalogue
```

## Current data model
- `profiles`: Auth-linked username, display name, role and leaderboard opt-in.
- `academy_lesson_catalog`: allow-listed lessons and fixed Academy XP rewards.
- `academy_lesson_progress`: user-owned lesson completion, separate from competitive CTF score.
- `achievement_catalog` and `user_achievements`: public badge definitions and private per-user unlocks.
- `operations_mission_catalog`: private correct-answer keys and fixed mission XP rewards.
- `operations_mission_completions`: user-owned, server-verified incident-response mission completions.
- `challenge_categories`: six agreed CTF disciplines.
- `challenges`: published metadata, evidence, difficulty, points, prerequisites and hints.
- `challenge_secrets`: private SHA-256 flag digests and release versions.
- `challenge_attempts`: outcome-only records; plaintext submissions are not stored.
- `challenge_solves`: one row per user/challenge first solve.
- `xp_ledger`: append-only personal XP ledger with uniqueness constraints; leaderboard queries filter to verified CTF solve events.
- `challenge_solutions`: private walkthrough and defensive explanation, revealed after solve.
- `lab_task_catalog`, `lab_task_attempts` and `lab_task_completions`: private answer verification, per-user rate-limiting and verified browser-lab completion.
- `teams` and `team_members`: private team records and one-team-per-account membership. Invitation codes are stored only as SHA-256 digests.
- `competition_events`, `competition_event_challenges`, `competition_event_registrations` and `competition_event_team_members`: moderator-managed event schedules, selected challenge sets, participant registration and team-roster snapshots. Event points derive from verified solves during the event window.
- `competition_events`, `competition_event_challenges`, `competition_event_registrations` and `competition_event_team_members`: moderator-managed event schedules, selected challenge sets, individual/team registration and roster snapshots. Event points are derived from verified solves during the event window.

Account recovery uses Supabase Auth. Permanent account deletion is performed by the `delete-account` Edge Function, which verifies the JWT and uses a server-only service-role client to delete the authenticated user.

## Security requirements
1. Keep RLS enabled on every browser-accessible table.
2. Never let the browser write scores, solve records, flag digests or walkthroughs.
3. Use authenticated identity from the verified Supabase JWT, never a user-supplied user ID.
4. Keep scoring atomic, rate-limited and idempotent.
5. Keep public leaderboard visibility disabled until a user opts in.
6. Award Academy and Operations XP only through allow-listed, idempotent database functions.
7. Keep private mission answer keys and user completion records inaccessible to other users.
8. Do not collect personal data for OSINT challenges; use fictional subjects and records.
9. Keep challenge scope limited to supplied artifacts or explicitly authorized environments.
10. Do not run untrusted code in the browser, Vercel function or shared production host.
11. Keep service credentials in trusted secret storage only.
12. Review every real lab before public release.
13. Store team invitation codes only as hashes; expose them once and allow owners to rotate them.
14. Keep team visibility private by default and show member emails nowhere in community views.
15. Count verified CTF solve events only in individual and team competitive rankings.

## External learning references
TryHackMe, Hack The Box Academy, PortSwigger, OWASP and MITRE are used as learning and methodology references, not sources to copy proprietary course text, flags, walkthroughs or challenge assets.

## Integration into the main Vercel site
The source stays here until integration is explicitly scheduled. Later:
1. Copy `apps/web/src` into the main site's feature directory.
2. Use `CyberBreachModule` inside `app/cybersecurity/[[...path]]/page.tsx` with basename `/cybersecurity`.
3. Import the generated namespaced CSS in the main root layout.
4. Install module dependencies if missing.
5. Configure public Supabase environment variables.
6. Apply migrations and seed the chosen Supabase project.
7. Verify auth redirects, nested routes, CSS isolation, RLS and scoring in preview.

See `apps/web/src/integration/README.md` for exact steps.


## Company and enterprise operating model (Phase 60)

CyberBreach is intended to develop as an independent cybersecurity technology company initiative. The product strategy is organized around Cyber Academy, Cyber Defense, Cloud Security, Offensive Security, Security Intelligence, Security Products, Research & Innovation and Enterprise Solutions. These are planned business divisions and product/service lines, not a statement that a legal entity has been incorporated or that employees, customer contracts or certifications already exist.

### Company workspace tenancy
- company_workspaces represents a private organization tenant.
- company_workspace_members assigns one of six scoped workspace roles: owner, admin, security_lead, analyst, auditor or member.
- company_workspace_invitations stores only SHA-256 invitation-code digests, binds invitations to an email address, expires them after seven days and permits one-time acceptance.
- company_workspace_audit_log records workspace creation, invitations and membership events.
- All four tables have RLS enabled and direct anon/authenticated table privileges revoked. Browser operations use authenticated SECURITY DEFINER RPCs only. Workspace members can be listed by authorized roles; ownership transfer is restricted to the current owner, promotes the new owner, demotes the former owner to admin and updates the creator reference so account deletion can proceed after transfer.
- Company workspaces are separate from public community teams and existing learner progression. No existing learner or CTF records are migrated into organization tenants in this phase.

### Planned company systems
Future phases should add service delivery case management, client asset authorization and scope records, security assessment reporting, customer support, product licensing, billing, contracts, partner management, internal HR/finance operations and a service delivery knowledge base. Any paid service must use written authorization, scoped rules of engagement, evidence handling controls and explicit customer approvals. Do not describe planned capabilities as active services until deployed and operationally reviewed.


## SOC alert management (Phase 84)

- `company_workspace_alerts` stores tenant-scoped alert intake and triage records, optionally linked to a same-workspace asset and incident.
- `company_workspace_alert_events` records analyst triage and escalation history.
- Browser access uses authenticated SECURITY DEFINER RPCs only; direct table privileges are revoked and composite foreign keys preserve workspace boundaries.
- Alert escalation creates a record in the existing incident workflow and links the alert to that incident.
- Alert source labels may describe manual intake or future SIEM/EDR integration feeds; this phase does not collect telemetry, run agents or inspect network traffic.


## Secure event ingestion (Phase 85)

- `company_workspace_event_sources` stores tenant-scoped source metadata and SHA-256 API-key digests; raw credentials are returned only once during creation.
- `company_workspace_security_events` stores normalised, idempotent events with bounded JSON payloads and composite same-workspace source foreign keys.
- The `secure-event-ingest` Edge Function verifies HMAC-SHA256 signatures over timestamp-prefixed raw request bodies and rejects stale timestamps before calling the service-role-only ingestion RPC.
- Source creation and revocation require owner, admin or security lead membership. Event data is not directly accessible through browser table grants.
- The ingestion layer accepts events; it does not yet evaluate detection rules or create alerts. Those capabilities are planned for later phases.


## SIEM integration framework (Phase 86)

- `company_workspace_siem_integrations` stores tenant-scoped provider profiles linked to active SIEM event sources through composite workspace foreign keys.
- Splunk HEC, Microsoft Sentinel, Elastic ECS and Wazuh push payloads are normalized by provider-specific adapters into the Phase 85 canonical security-event schema.
- The `siem-adapter` Edge Function reuses Phase 85 HMAC source credentials, verifies replay windows, performs bounded normalization and calls the existing service-role-only ingestion RPC.
- Optional dotted-path mappings can override canonical event fields. Integration administration requires owner, admin or security lead roles.
- This is a push integration framework; vendor API polling, vendor-side webhook provisioning and automatic detection/alert correlation are not included.


## EDR integration framework (Phase 87)

- `company_workspace_edr_integrations` stores tenant-scoped provider profiles linked to active EDR event sources with composite workspace foreign keys.
- Defender, CrowdStrike, SentinelOne and Wazuh endpoint records are normalized into the Phase 85 canonical event store.
- The `edr-adapter` Edge Function reuses HMAC credentials, replay protection, bounded payload normalization, idempotency and service-role-only ingestion.
- Profile management is limited to workspace owner, admin and security lead roles; direct browser table access is revoked.
- This phase adds secure push ingestion, not endpoint agent deployment or remote isolation/containment.


## Detection rules engine (Phase 88)

- `company_workspace_detection_rules` stores tenant-defined, bounded JSON condition sets; `company_workspace_detection_matches` records rule/event/alert relationships.
- An after-insert trigger evaluates new canonical security events against enabled rules in the same workspace and automatically creates SOC alerts for matches.
- The condition DSL is allow-listed and bounded; it does not execute SQL, regular expressions, scripts or arbitrary expressions.
- Rule management uses authenticated governance-role RPCs. Rule and match tables have RLS and no direct browser grants.
- This is deterministic single-event detection; cross-event correlation and automated response are separate capabilities.


## Event correlation engine (Phase 89)

- Tenant-scoped correlation rules define event types, severity filters, minimum event count, fixed UTC time window and minimum distinct source count.
- New events trigger same-workspace, same-asset correlation. A unique rule/asset/window key ensures one alert per correlated bucket.
- Correlation matches retain the alert, event threshold and source-diversity evidence. Management is governance-role-only and tables have RLS with no direct browser grants.
- This is bounded fixed-window correlation, not a sliding-window stream processor or graph analytics engine.


## Threat intelligence platform (Phase 90)

- `company_workspace_threat_indicators` stores tenant-scoped IOC records with confidence, risk, source and expiration metadata; `company_workspace_threat_matches` records exact event matches.
- An after-insert trigger extracts values only from an allow-list of named event fields, performs exact normalized matching in the same workspace and creates SOC alerts only above configured confidence/risk thresholds.
- IOC management is governance-role-only; indicator and match tables have RLS and no direct browser grants.
- Feed polling, remote lookups, sandboxing and actor attribution are not part of this phase.


## SOAR playbook framework (Phase 91)

- `company_workspace_response_playbooks` stores bounded, allow-listed internal response steps; `company_workspace_playbook_runs` stores immutable playbook snapshots linked to same-workspace alerts.
- Analysts can request a run when alert category and severity satisfy the playbook; requests enter a pending-approval queue.
- Only owner, admin and security lead can create/enable playbooks. Tables are tenant-scoped, RLS-enabled and inaccessible through direct browser grants.
- This phase does not execute response steps; approval and controlled execution are implemented separately.


## SOAR approval and execution (Phase 92)

- `company_workspace_playbook_run_events` stores the tenant-scoped approval and step execution audit trail.
- A four-eyes rule prevents requesters from approving their own playbook runs; only owner, admin or security lead can review.
- Only the independent approver can execute an approved immutable snapshot. Execution revalidates the allow-listed steps and applies internal alert assignment/status/note/incident actions transactionally.
- No arbitrary code, shell, vendor API, webhook or endpoint isolation action is supported.


## Vulnerability intelligence (Phase 93)

- `company_workspace_vulnerability_intel` stores workspace CVE metadata, EPSS, KEV status, exploitation flag, source and remediation guidance.
- Triggers synchronize intelligence to matching vulnerability findings and calculate an internal priority score while preserving the original CVSS score.
- Management is governance-role-only; the intelligence table has RLS and no direct browser grants.
- This phase supports curated intelligence records, not automatic external feed ingestion or scanning.


## Attack surface management (Phase 94)

- `company_workspace_attack_surface_exposures` stores tenant-scoped public exposure records with asset links, risk, ownership, evidence and review state.
- Exposure upserts normalize identifiers and create a P1 SOC review alert for public-facing records scored 90 or higher.
- Analysts can review and classify exposures; records have RLS and no direct browser grants.
- The feature is a curated inventory, not a scanner or external-system probing tool.


## SOC analytics (Phase 95)

- `get_company_workspace_soc_analytics` aggregates tenant-scoped alert and event metrics server-side, including bounded daily trends, source distribution, top assets and mean time to resolution.
- Access is limited to authorized workspace roles through a SECURITY DEFINER RPC; no direct table grants are introduced.


## Threat hunting workbench (Phase 96)

- `search_company_workspace_security_events` provides bounded, paginated event search over normalized records.
- Searches are scoped to the authenticated workspace and allow-listed filters; the RPC enforces 90-day maximum ranges and 100-row maximum pages.
- This is read-only event hunting; it does not execute endpoint or vendor-side hunts.


## Compliance control mapping (Phase 97)

- `company_workspace_compliance_controls` stores framework control mappings, owners, evidence references, status and review dates.
- `company_workspace_compliance_assessments` retains every status transition, assessment note, evidence reference, actor and timestamp.
- Governance roles manage assessments; analysts and auditors have read access. Tables use RLS and no direct browser grants.
- The module is an evidence register and does not attest or certify compliance.


## Security exception governance (Phase 98)

- `company_workspace_security_exceptions` stores tenant-scoped temporary exceptions with a bounded expiry, policy reference, justification and compensating controls.
- Request, independent review, revoke and list operations are workspace-role-checked authenticated RPCs; direct browser table access is revoked.
- A four-eyes control prevents the requester from approving their own exception. Approval/rejection/revocation and expiry transitions are recorded in the workspace audit trail.
- Expiry is capped at 180 days. This workflow records governance decisions and does not automatically disable technical controls or certify compliance.


## Enterprise security command center (Phase 99)

- `get_company_workspace_security_posture` aggregates workspace assets, vulnerabilities, remediation, SOC alerts, normalized event intake, detection rules, threat indicators, compliance controls and security exceptions server-side.
- The RPC validates authenticated workspace membership and returns aggregate metrics only; no direct table privileges are granted.
- The directional posture index is a transparent internal heuristic and is explicitly not a security certification, penetration test or independent assurance result.


## Unified security operations platform (Phase 100)

- `get_company_workspace_operations_overview` consolidates incidents, alerts, SOAR approvals, security exceptions, event-source freshness, SIEM/EDR adapters and 24-hour normalized event intake.
- The authenticated SECURITY DEFINER RPC enforces workspace membership and returns aggregate counts plus bounded high-priority queues.
- The command center is read-only. SOAR approval/execution remains isolated behind the independent four-eyes workflow; source freshness is a receipt-time signal, not a health guarantee.


## Student Battle Arena (Phase 101)

- Supabase Auth and the existing `profiles` table remain the single student identity system; no duplicate account database is introduced.
- Existing `xp_ledger`, `challenge_solves`, opt-in individual/team leaderboards and community teams are reused.
- `student_battles`, `student_battle_sides`, `student_battle_participants`, `student_battle_challenges`, `student_battle_attempts` and `student_battle_solves` support invited 1v1 duels and 2–8 person team wars.
- Battle challenges are claimed once per battle by the first side to submit a verified flag. Global CTF XP is awarded only for a student's first-ever solve; battle score is separate.
- Team rosters are snapshotted on acceptance. Battle submissions are rate-limited and server-authoritative; public battle rankings respect existing individual/team visibility settings.
- Supabase Realtime publishes battle state and solve updates. RPC snapshots remain the source of truth.

## SOAR lifecycle hardening (Phase 28.1)

- Playbook run approval windows expire after 24 hours. Existing run records are backfilled from request time.
- Pending and approved runs are expired by a workspace-authorized lifecycle RPC; expiration is recorded in run events, alert events and the workspace audit log.
- A database trigger prevents an expired run from transitioning into approved or running states, even if an old client calls the approval/execution RPC directly.
- Duplicate requests for the same workspace/playbook/alert are serialized with a transaction-scoped advisory lock before checking for active/completed runs.
- The requester or workspace governance roles can cancel pending or approved, not-yet-executed runs with a required reason. Cancellation is audited.
- Run queue results now include the expiry timestamp; the UI expires stale runs before loading and exposes expiry and cancellation actions.
- Verification: `supabase/verification/037_soar_run_lifecycle_hardening.sql`.
- No endpoint isolation, shell execution, external vendor action or automatic execution is introduced.

## SOC alert enrichment and risk prioritization (Phase 28.2)

- Analysts can run an on-demand enrichment against a workspace alert using the existing threat matches, enabled/unexpired indicators, campaign relationships, campaign ATT&CK mappings, enabled detection matches and current shared-indicator correlations.
- Each run stores a workspace-scoped evidence snapshot, factor breakdown, confidence value, risk tier and recommended next steps. Historical snapshots are retained.
- Score baseline: P1 75, P2 55, P3 35, P4 15. Evidence contributions: 15% of maximum matched IOC risk, 10% of average matched IOC confidence, plus capped count bonuses (IOC 10, campaigns 10, enabled detections 5, current non-dismissed correlations 5); final score is clamped to 0–100.
- Risk tiers: critical 85–100, high 65–84, moderate 40–64, low 0–39. Evidence confidence is the mean of available evidence-source confidence values; enabled detection matches use a disclosed 70-point proxy.
- These thresholds and weights are version 1 heuristic defaults and should be calibrated against labelled historical incidents before operational use.

- The score is a deterministic heuristic: severity baseline + capped evidence contributions. It is not a probability, confirmed compromise or actor attribution.
- Enrichment is analyst-triggered; it does not ingest telemetry, change alert severity, create incidents or execute response playbooks.
- RPCs are workspace-membership checked; direct browser table access is revoked. Auditor access is read-only.
- Fail-fast verification: `supabase/verification/038_alert_enrichment_risk_prioritization.sql`.
