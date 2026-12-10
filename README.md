# CyberBreach

**An independent cybersecurity technology platform and company initiative.**

CyberBreach helps people move from cybersecurity fundamentals to practical, hands-on skills through guided learning paths, interactive browser labs, original Capture the Flag (CTF) challenges, incident-response scenarios, team activities, and scheduled competitions.

CyberBreach is developed independently in this personal repository. It is designed to stand as its own product and company initiative; any future third-party integration is optional and does not define ownership, product direction or the source of truth.

> **For learners:** CyberBreach is designed to be used in a modern web browser. Learners do not need to install Node.js, npm, Python, Docker, a terminal, or any development tools. Open the deployed website, create an account or sign in, and start learning. Development tools described below are only for contributors, maintainers, and deployment builds.

## What learners can do

- **Cyber Academy** — follow beginner-friendly and advanced courses with explanations, worked examples, glossaries, knowledge checks, and progress tracking.

- **Phase 401–500 Roadmap** — searchable 100-milestone plan across ten workstreams, with clear separation between planned and implemented work.
- **SQL Programming & Investigation Lab** — browser-local SQLite practice with eight original exercises, fictional incident data, live results and resettable state.
- **Programming Pathways & Project Studio** — structured tracks for Python, Bash, PowerShell, JavaScript/TypeScript, C, SQL and Git/DevOps, each with a practical portfolio project.
- **Programming & Automation Workshop** — browser-based Python practice with isolated WebAssembly execution, timed worker termination, guided exercises and standard-library reference material.
- **Open Resource Library** — searchable, source-credited links to 64 public learning resources, official documentation, open-source tools, datasets and practice platforms. Access labels and licensing caveats are displayed separately.

- **CTF Arena** — solve original challenges across Web Exploitation, Cryptography, Reverse Engineering, Binary Exploitation, Forensics and Network Forensics, and OSINT & Misc.
- **Cyber Labs** — practise in safe, interactive browser simulations, a simulated Linux evidence terminal, and guided technical exercises, including web/API, infrastructure, identity, cloud, wireless, mobile and IoT security.
- **Incident Response Operations** — investigate fictional security incidents, interpret evidence, and choose proportionate defensive actions.
- **Progression** — earn personal XP, advance through levels and operator ranks, unlock achievements, and develop skills across eleven skill trees.
- **Community and Teams** — create or join a team, collaborate in private team spaces, and opt into team rankings.
- **Competitions** — register for scheduled individual or team CTF events and compete using verified challenge solves.
- **CYRO learning assistant** — ask beginner-friendly questions from any platform page, request simpler explanations, examples and quick knowledge checks. CYRO is served through an authenticated Supabase Edge Function connected to a privately hosted Ollama-compatible model endpoint.\n- **AI Security Research** — explore security topics involving AI systems, LLMs, and agents through curated learning and research references.

CyberBreach is intended for a broad audience, from people with no prior cybersecurity experience to experienced learners. Learning content and challenges are designed to be free, without paid challenge advantages or premium-only learning tiers.

## Browser-only learner experience

The deployed product is a web application:

1. Visit the CyberBreach website in Chrome, Firefox, Edge, Safari, or another modern browser.
2. Register or sign in.
3. Learn, practise, solve challenges, track progress, join teams, and participate in competitions through the website.

There is no learner-side installation process. React and TypeScript are used to build the website; Vite and Node.js are build/development tools and are not required on a learner's device.

Some exercises are intentionally simulated in the browser. Real operating-system access, arbitrary command execution, and hosted penetration-testing environments are not exposed by the frontend. Any future real hosted-lab capability must run in separately reviewed, isolated, disposable infrastructure with strict network and resource controls.

## Product and technical architecture

- **Frontend:** React 18, TypeScript, Vite, React Router, and namespaced CSS.
- **Application entry point:** `apps/web/index.html`, which loads `apps/web/src/main.tsx`.
- **Reusable integration module:** `apps/web/src/integration/CyberBreachModule.tsx`.
- **Backend services:** Supabase Auth, PostgreSQL, Row Level Security (RLS), and trusted database functions.
- **Deployment target:** static web hosting such as Vercel, with Supabase providing authentication and data services.
- **Repository structure:** the active application lives in `apps/web`; SQL migrations, seed data, security checks, private-content tooling, and project documentation live at the repository root.

The repository root is not a second frontend. The active HTML document is `apps/web/index.html`. The former standalone HTML/CSS/JavaScript prototype has been removed to avoid two competing application entry points.

## Run and build the application (contributors only)

These steps are for developers working on CyberBreach. They are not required for ordinary learners.

Requirements:
- Node.js 22.12 or newer
- npm 10 or newer

From the repository root:

```bash
npm ci
cp .env.example .env
npm run dev
```

The Vite development server prints a local URL. Open that URL in a browser.

Set the following public frontend variables in `.env` to enable Supabase-backed accounts and data:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

The app can render in browse/demo mode without Supabase configuration, but authentication, synchronized progress, server-verified submissions, competitions, and CYRO require a correctly configured Supabase project. CYRO additionally requires the deployed `cyro-assistant` Edge Function and server-side `CYRO_OLLAMA_URL` / `CYRO_OLLAMA_MODEL` secrets; see `supabase/functions/README.md`.

Quality checks:

```bash
npm run security:scan
npm run typecheck
npm test
npm run build
```

The production build is generated in `apps/web/dist`. The build also emits `apps/web/dist/cyberbreach.integration.css` for optional embedding in an external host application.

## Release readiness\n\nBefore production release, complete the evidence-based checklist in [`docs/RELEASE_READINESS.md`](docs/RELEASE_READINESS.md). A passing CI run does not certify external Supabase, Vercel or Ollama configuration.\n\n## Deploy as a browser website on Vercel

The repository includes a `vercel.json` configuration for deploying the active Vite application from the repository root.

1. Import `Samstatix/CyberBreach` into Vercel.
2. Keep the project root at the repository root (do not set it to the legacy prototype or a separate app).
3. Use the repository's Vercel configuration. It runs the workspace build and publishes `apps/web/dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables for the required deployment environments.
5. Deploy the site and configure the deployed URL in Supabase Auth's allowed redirect URLs, including the account recovery route.
6. Apply the database migrations and deploy the required Edge Function as described below before enabling authenticated production use.

The Vercel build uses Node.js as a build environment. Visitors only receive and use the built website in their browser. **Never add the Supabase service-role key or other server secrets to Vercel variables prefixed with `VITE_`.**

## Supabase setup

1. Create a Supabase project.
2. Apply every SQL migration in `supabase/migrations` in filename order, including migration `202611270010_security_competition_hardening.sql`.
3. Run `supabase/seed.sql` after migrations to create the public categories and challenge metadata. The public seed intentionally contains no challenge flags or walkthroughs.
4. Configure Supabase Auth email confirmation, password recovery redirect URLs, and password policy.
5. Deploy the `delete-account` Edge Function from `supabase/functions/delete-account`.
6. Keep `SUPABASE_SERVICE_ROLE_KEY` exclusively in trusted administrator tooling or Supabase Edge Function secrets. It must never be exposed to browser code or public frontend environment variables.
7. Load fresh private answer content using the administrator-only process below.

### Private challenge and lab content

Previously committed answer material must be treated as compromised. The Phase 12 security migration disables old CTF flags and removes old walkthroughs. Fresh private content must be provisioned before CTF scoring and solution unlocks can operate as intended.

- Start from `supabase/private-content.example.json` and create your own `supabase/private-content.json`.
- The real private file is ignored by Git. Never commit it or share its contents.
- Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in a trusted administrator shell (not in a `VITE_` variable).
- Run `npm run private:load` from the repository root.
- The loader validates catalog IDs and content, requires replacement challenge flags, hashes CTF flags, and provisions bcrypt-protected Operations and lab answers through service-role-only database functions.
- Do not reuse any old flag, answer, hash, or walkthrough from public Git history.

The public-source security guard can be run with:

```bash
npm run security:scan
```

This guard is a useful CI control, not a substitute for reviewing database permissions, scanning Git history, rotating exposed credentials, and testing the deployed application.

## Security and competition integrity

CyberBreach uses a browser frontend backed by trusted server-side checks. The intended security boundaries are:

- Challenge flags, private walkthroughs, Operations answers, and lab answers are not delivered in public frontend catalogs.
- Challenge submissions are verified by trusted database functions; first-solve scoring is atomic and duplicate points are prevented.
- Operations and lab answers are stored as bcrypt hashes in private tables, with authenticated submissions, per-user attempt limits, and transaction-level concurrency protection.
- Team membership and competition roster snapshots are synchronized using database locks.
- Competition scoring is based on verified challenge solves within the event window and deduplicates team credit for the same challenge.
- Roles and privileged content loading are controlled outside the browser.
- RLS and explicit grants restrict access to private tables and trusted functions.

See [the security review](docs/security-review.md), [administrator setup](docs/admin-setup.md), and [the release checklist](docs/release-checklist.md). Run the SQL structural checks in `supabase/verification` against the configured Supabase database as part of deployment verification.

## Progression rules

- Completing an approved Academy lesson awards 25 personal XP.
- A first-time verified CTF solve awards the challenge's published points as XP.
- A correctly completed incident-response mission awards its configured personal XP once per mission.
- A verified browser-lab task awards its configured personal XP once per task.
- Personal learning XP contributes to progression, ranks, and achievements.
- Competitive leaderboards count verified CTF points only; Academy, Operations, and browser-lab XP do not change competitive rankings.
- Guest progress may be stored locally; signed-in progress is synchronized through Supabase.

## Repository layout

```text
.
├── .github/workflows/       # CI checks
├── apps/web/
│   ├── index.html           # Active Vite HTML entry point
│   └── src/
│       ├── app/             # Application composition and routing
│       ├── components/      # Shared interface components
│       ├── features/        # Academy, CTF, labs, teams, etc.
│       ├── integration/     # Optional host-application mount adapter
│       └── main.tsx         # React bootstrap
├── docs/                    # Security, operations, release, handoff guides
├── scripts/                 # Security scan and private-content loader
├── supabase/
│   ├── functions/           # Edge Functions
│   ├── migrations/          # Ordered database migrations
│   ├── verification/        # Post-migration SQL checks
│   ├── private-content.example.json
│   └── seed.sql             # Public catalog metadata only
├── package.json             # Workspace and contributor scripts
└── vercel.json              # Browser app deployment configuration
```

## Optional host-application embedding

CyberBreach is designed to operate as a standalone product. A small optional embedding adapter is retained for future integrations with external host applications, but no external site is required to build, deploy or operate the product. See the [embedding guide](apps/web/src/integration/README.md) only when a separate integration is explicitly approved.

## Safety boundaries

- Challenges and incident scenarios use fictional, self-authored training evidence or explicitly authorized environments.
- Browser simulations do not contact real targets or execute arbitrary commands on a visitor's device.
- No public shell, Docker socket, or privileged container runner is exposed by the web application.
- External lab providers operate their own isolated environments and access policies.
- Any future hosted lab service requires a separate security review, isolation model, network policy, resource limits, monitoring, and teardown process.

See [the external research policy](docs/external-research-policy.md).

## Project status

The `main` branch is the consolidated development baseline. Phase 12 adds security and platform-hardening work on top of milestones 1–11. A successful CI run validates the automated checks in that workflow; it does not, by itself, certify a live Supabase deployment or production readiness. Complete the deployment checklist and verify the configured backend before opening the platform to learners.

## License

No repository-wide open-source license is currently declared. Unless and until a license is added, the source is provided for project development and review and should not be assumed to be freely reusable or redistributable.


## Guided lab exercises (Phase 25)

Each of the six browser-simulated lab disciplines includes one short, unscored learning exercise with progressive hints and an explanation after a correct response. Exercises use synthetic scenarios and local browser logic only. They do not execute commands, access real systems, award CTF points or persist assessment results. They are teaching aids, not validated assessments.


## CYRO learning activity profile (Phase 26)

Signed-in learners can sync completion of the six guided browser-lab exercises. The database records only an allow-listed activity type and module ID, with one completion per learner and module. Reads are restricted by RLS to the owning account; writes go through an authenticated RPC that derives the user from `auth.uid()`. This history is separate from XP, CTF scores and diagnostic self-check answers. Apply migration `202611280012_cyro_learning_activity.sql` before enabling this sync. If the RPC is unavailable or the learner is signed out, the exercise remains usable locally and is not falsely reported as synced.


## Phase 39 — Cloud and container security

The practice workbench includes fictional cloud IAM, object-storage exposure, network ingress and container-baseline exercises. All checks run locally against synthetic fixtures; no cloud accounts, networks, registries or host systems are contacted. See the comprehensive curriculum roadmap for the learning objectives and safety requirements.


## Phase 40 — Wireless, mobile and IoT security

The practice workbench includes synthetic Wi-Fi router, mobile app manifest, Bluetooth LE pairing and IoT firmware baseline reviews. All exercises run locally and do not scan radio networks, connect to devices, parse APKs or extract firmware. See the comprehensive curriculum roadmap for objectives and safety boundaries.


## Phase 41 — Advanced Linux and Windows security

The practice workbench includes fictional Linux privilege, service and SSH configuration reviews, synthetic Linux/Windows event triage, and a Windows endpoint hardening checklist. Exercises use local deterministic logic and synthetic evidence only; they do not access a real operating system, shell, registry, event log or remote host.


## Phases 42–47 — Professional cybersecurity pathways

The workbench now includes six structured scenario tracks: reverse-engineering and patch reasoning; malware triage from synthetic indicators; SOC alert correlation; authorised bug-bounty scope and validation; purple-team detection validation; and an integrated capstone readiness rubric. The scenarios use fictional evidence only and do not execute binaries, handle malware or scan external systems.


## Phase 48 — Professional Learning Engine

The Academy now includes six additional professional courses and eighteen original lessons across reverse engineering, malware analysis, SOC/SIEM operations, responsible bug bounty, purple-team operations and the final capstone. Lessons include objectives, explanations, worked examples, glossary terms, knowledge checks and further reading. A Supabase migration registers lesson IDs for trusted completion through the existing RPC. Apply the migration before expecting signed-in progress and XP to sync for these new lessons.


## Phase 49 — Interactive Practical Labs

Cyber Labs includes a browser-based Interactive Mission Room with twelve evidence-driven investigations. Six foundation rooms cover Linux permissions, networking, web API authorization, SOC event correlation, forensic timelines and Python log triage. Six advanced rooms add cloud IAM, Active Directory, DevSecOps supply chain, connected devices, safe malware triage and incident response; each advanced room has three sequential checkpoints with fictional evidence, progressive hints, verified explanations and professional takeaways. The selected room can be shared in the route query string, allowing CYRO to receive bounded mission context without answer keys or hints. These rooms are practice-only and do not award XP or competitive CTF points. Six additional expert CTF prompts are held as unpublished drafts until private answers and walkthroughs are provisioned. See [Phase 107 documentation](docs/phase-107-challenge-and-room-expansion.md) for the room inventory and private-answer release gate.


## Phase 50 — Professional Mission Engine

Cyber Labs now includes a professional mission engine with three multi-stage, browser-only investigations: a fictional identity incident, an authorised mock API access-control review, and a cloud configuration exposure review. Each case moves through evidence review, staged decisions, decision-specific feedback, and a structured final handover report. The selected case and stage are supplied to CYRO as bounded fictional context without answer keys. All scenarios are synthetic and do not contact real infrastructure, identities, APIs or cloud accounts. Mission progress is session-only and does not award XP or claim certification.


## Phase 51 — Purple Team Operations

Cyber Labs includes a browser-only Purple Team range with three fictional scenarios: an identity intrusion chain, application access-control drift, and cloud workload permission drift. Learners select predefined red-team behaviour simulations that inject synthetic telemetry, inspect the corresponding blue-team detections, choose a proportionate response, and generate a purple-team improvement report mapped to MITRE ATT&CK technique references. The simulation performs no real attack, command execution, network request, authentication, API call, or cloud operation.


## Phase 52 — Threat Hunting & Detection Engineering

Cyber Labs adds a synthetic threat-hunting workbench with a fixed event dataset, three guided SIEM-style hunts, a deliberately constrained query language, a single-selection Sigma-style rule parser, a harmless YARA-inspired string-matching exercise, and a transparent ATT&CK detection-coverage review. Learners can generate an evidence-based hunt report. These are teaching subsets only: no production SIEM, full Sigma/YARA engine, endpoint scan, file execution, or network activity is provided.


## Phase 53 — Malware Analysis & Reverse Engineering

Cyber Labs adds a synthetic malware-analysis workbench with three fictional PE32/PE32+/ELF sample profiles. Learners inspect curated section metadata and entropy, review imported APIs and strings, extract reserved documentation-only IOC values, examine simulated process/file/network/registry/memory traces, compare transparent heuristic signals, and generate an analyst report. No binary is uploaded, opened, parsed or executed; the displayed hash values are illustrative fixture labels, not computed hashes. The module is an educational analysis simulation, not a malware sandbox or attribution engine.


## Phase 54 — Digital Forensics & Incident Investigation

Cyber Labs adds a fictional workstation incident investigation. Learners correlate a unified event timeline, review filesystem and Windows Registry artefacts, reconstruct a process tree, inspect synthetic DNS/proxy and memory-region summaries, complete a four-question forensic reasoning check, and maintain an evidence register with collector, source, time, status and SHA-256 format validation. A case report combines the timeline, register and analyst notes. The case is entirely synthetic: no disk or memory image is loaded, no file carving or recovery is performed, and evidence hashes are not computed or verified. The module teaches evidence integrity and investigative reasoning without representing itself as a forensic acquisition tool.


## Phase 55 — Enterprise Incident Response & SOC

Cyber Labs adds an offline enterprise SOC tabletop workbench with four fictional incidents: ransomware affecting a finance file server, executive mailbox phishing and suspected token misuse, unusual cloud storage access, and endpoint persistence. Learners prioritise an incident queue, review evidence timelines and business impact, select phase-specific response actions, receive transparent decision feedback, advance through a constrained incident lifecycle, assess training severity using an explainable rubric, and generate a structured incident report. A six-stage response playbook covers preparation, identification, containment, eradication, recovery and lessons learned. No live accounts, endpoints, cloud resources, mailboxes, SIEM or EDR services are accessed; actions only affect local training state.


## Phase 56 — Advanced Threat Intelligence & Threat Hunting

Cyber Labs adds an offline threat intelligence workbench with six synthetic indicators, six source profiles and two fictional campaigns. Learners validate indicator formats and source references, calculate an explainable source-quality confidence score, search and triage indicators through a constrained lifecycle, correlate indicators with campaigns, map observed or hypothesised behaviours to selected MITRE ATT&CK techniques, evaluate source reliability, build a hypothesis-driven hunt plan and generate an intelligence report. All indicators are documentation-only: domains use .invalid, IPv4 values use documentation ranges, and hashes are illustrative fixture labels rather than computed digests. No live enrichment, DNS resolution, URL visits, sandbox detonation, network scanning or threat actor attribution is performed.


## Phase 57 — Identity Security & Zero Trust

Cyber Labs adds an offline identity-security workbench with five synthetic access requests, a deterministic conditional-access policy evaluator, step-up and deny outcomes, a quarterly entitlement review for five fictional identities, two identity-to-resource attack-path maps, and a governance handover report. The policy considers identity proof, approved role, MFA, device management and compliance, resource sensitivity, risk telemetry and network context; network location alone never establishes trust. Learners record retain/remove/escalate decisions locally. No identity provider, directory, cloud tenant or production access policy is queried or modified. All identities and evidence use reserved fictional domains and training-only fixtures.


## Phase 58 — Cloud Security Architecture & Zero Trust Infrastructure

Cyber Labs adds an offline cloud-security architecture workbench with ten synthetic AWS, Azure, GCP and Kubernetes assets. It includes deterministic posture checks for wildcard IAM permissions, public object storage, broad ingress, Kubernetes cluster-admin bindings, service-account token automount, privileged containers, root execution, mutable image tags, overdue secrets and missing ownership. A constrained IAM policy simulator demonstrates explicit-Deny precedence and default-deny behaviour; network and Kubernetes request simulators demonstrate exposure and RBAC scope; container hardening findings and a prioritised remediation report support analyst practice. This is a transparent teaching subset, not a complete cloud provider policy engine. No cloud APIs, accounts, clusters, registries, secrets or production networks are accessed.


## Phase 59 — Security Automation, Detection Engineering & SOAR

Adds an offline SOC automation workbench with a synthetic cross-source event stream (endpoint, identity, cloud and network), deterministic detection rules mapped to MITRE ATT&CK technique IDs, entity-based event correlation, four response playbooks, explicit approval gates for disruptive steps, execution history and SOC handover reports. All enrichment, evidence collection, containment, credential revocation, indicator blocking and notifications are simulations only. No SIEM, EDR, identity provider, cloud tenant, firewall or messaging service is connected. The rule engine and event data are intentionally transparent training fixtures, not production detection coverage.


## CyberBreach as a cybersecurity company

CyberBreach is being developed as an independent cybersecurity technology company initiative, not only as a learner application. The long-term operating model has eight connected divisions: Cyber Academy, Cyber Defense, Cloud Security, Offensive Security, Security Intelligence, Security Products, Research & Innovation, and Enterprise Solutions. These are strategic product and service lines, not claims that a registered legal entity, staffed departments, certifications or customer contracts already exist.

### Company control plane

The Company Workspace area introduces the first enterprise foundation:
- Private multi-tenant company workspaces.
- Owner, admin, security lead, analyst, auditor and member roles, including an audited ownership-transfer flow.
- Email-bound, single-use invitation codes with seven-day expiry; only a SHA-256 digest is stored.
- Workspace administration audit events.
- Authenticated RPC access with RLS enabled and direct browser table privileges revoked.

Existing public learning, CTF scoring and community teams remain separate. Company workspaces do not grant access to another tenant's learner data, private challenge material or security operations. Enterprise commercial plans, invoicing, client case management and managed service integrations are future work and are not represented as live capabilities.

## Phase 76 — Cloud Audit Trail Investigation

Cyber Labs adds a fictional cloud audit investigation with eight synthetic identity, storage, logging and credential events. Learners filter records, reconstruct a timeline, correlate privileged actions, distinguish observed facts from hypotheses, answer five knowledge checks and generate an evidence-led analyst handover. The exercise is browser-only and does not access a real cloud account.

## Phase 77 — DevSecOps & Software Supply Chain Security

Cyber Labs adds a fictional software delivery pipeline review covering secret scanning, workflow action integrity, build provenance, immutable container references, SBOM generation, dependency review and repository governance. Learners inspect inert evidence snippets, filter seven findings, review positive controls, complete five knowledge checks and generate release-readiness conditions. No repository, registry or pipeline is accessed or executed.

## Phase 79 — Tenant-Scoped Company Risk Register

The Company Control Plane adds a persistent risk register per private workspace. Authenticated RPCs enforce workspace membership and role permissions, direct browser table access remains revoked, auditors receive read-only access, and risk creation/treatment updates append to the workspace audit log. The new database migration must be applied to the connected Supabase project before this feature is available in production.

## Phase 80 — Tenant-Scoped Company Evidence Register

The Company Control Plane adds a persistent evidence register for policies, procedures, configurations, logs, assessments and test results. Evidence can be linked to a risk in the same workspace, assigned an owner and review date, and tracked as pending, reviewed or expired. Read and write permissions are enforced through authenticated tenant-scoped RPCs, with auditor read-only access and audit events. Evidence references are metadata only; file uploads are not included. Apply migration 202612020002 after the Phase 79 risk-register migration.

## Phase 81 — Tenant-Scoped Incident Management

The Company Control Plane adds persistent incident cases with P1–P4 severity, lifecycle status, analyst timelines and links to evidence records in the same workspace. Authenticated role-checked RPCs enforce tenant membership, auditors have read-only access, and case actions are written to the workspace audit log. This is manual case management, not live SIEM/EDR ingestion. Apply migration 202612020003 after the Phase 79 and 80 migrations.


## Phase 82 — Tenant-Scoped Enterprise Asset Inventory

The Company Control Plane adds a manually maintained asset inventory covering endpoints, servers, network, cloud, applications, databases, identities, mobile, IoT and third-party services. Records include environment, criticality, data classification, owner and lifecycle status. Assets can link to risks, evidence and incident cases in the same workspace. The feature uses tenant-scoped RLS, authenticated role-checked RPCs, composite same-workspace foreign keys and audit events. It does not perform scanning or automatic discovery. Apply migration `202612030001_company_asset_inventory.sql` after the Phase 81 incident-management migration.


## Phase 83 — Vulnerability & Remediation Management

The Company Control Plane now supports tenant-scoped vulnerability findings linked to registered assets, including CVE identifiers, CVSS scores, severity, technical notes, ownership and target dates. Remediation tasks can be assigned, tracked and verified with a required verification note. Finding and remediation changes produce activity and workspace audit events. Auditor read-only access and role-checked authenticated RPCs protect the records. This is a manually curated findings workflow; it does not scan or probe assets. Apply migration `202612030002_company_vulnerability_remediation.sql` after Phase 82.


## Phase 84 — SOC Alert Management

The Company Control Plane now includes a tenant-scoped SOC alert queue. Analysts can record alerts with source, category, severity, detection rule, description and optional asset association; assign them, track triage status and retain event history. Confirmed alerts can be escalated into the existing incident-management workflow. Auditors are read-only. This phase does not collect endpoint telemetry or inspect network traffic. Apply migration `202612030003_company_soc_alert_management.sql` after Phase 83.


## Phase 85 — Secure Event Ingestion

Company workspaces can register trusted SIEM, EDR, cloud and other event sources. The `secure-event-ingest` Supabase Edge Function accepts timestamped HMAC-SHA256 signed JSON events, applies strict request and payload limits, rejects stale requests, and stores tenant-scoped, deduplicated events. API keys are shown once and stored as SHA-256 digests. Source administration is limited to owner, admin and security lead roles. Apply migration `202612040001_company_secure_event_ingestion.sql` and deploy the Edge Function before configuring upstream senders. See [Phase 85 documentation](docs/phase-85-secure-event-ingestion.md).


## Phase 86 — SIEM Integration Framework

The Company Control Plane now supports push-based SIEM adapters for Splunk HEC, Microsoft Sentinel alert records, Elastic Security ECS documents and Wazuh alerts. Vendor payloads are normalized and forwarded into the Phase 85 tenant-scoped event store. Integration profiles are workspace-scoped and use existing Phase 85 HMAC credentials. Custom field paths can override canonical fields. This phase does not poll vendor APIs or automatically create SOC alerts. Apply migration `202612040002_company_siem_integration_framework.sql`, deploy `siem-adapter`, and see [Phase 86 documentation](docs/phase-86-siem-integration-framework.md).


## Phase 87 — EDR Integration Framework

The Company Control Plane now supports normalized push adapters for Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne and Wazuh endpoint alerts. The framework uses dedicated tenant-scoped EDR profiles and existing Phase 85 signed event sources. Apply migration `202612040003_company_edr_integration_framework.sql`, deploy `edr-adapter`, and see [Phase 87 documentation](docs/phase-87-edr-integration-framework.md). This does not install endpoint agents or perform remote response actions.


## Phase 87 — EDR Integration Framework

The Company Control Plane supports normalized push adapters for Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne and Wazuh endpoint alerts. Dedicated tenant-scoped EDR profiles reuse Phase 85 signed event sources. Apply migration `202612040003_company_edr_integration_framework.sql`, deploy `edr-adapter`, and see [Phase 87 documentation](docs/phase-87-edr-integration-framework.md). This does not install endpoint agents or perform remote response actions.


## Phase 88 — Detection Rules Engine

New normalized events are evaluated against tenant-defined, allow-listed detection rules. Matching rules automatically create SOC alerts with event context and audit history. Rules support severity, event type, asset, title and description conditions. Apply migration `202612040004_company_detection_rules_engine.sql` and see [Phase 88 documentation](docs/phase-88-detection-rules-engine.md).


## Phase 89 — Event Correlation Engine

CyberBreach can correlate repeated events sharing an asset tag, event types, severities and bounded UTC time window. Configurable thresholds and distinct-source requirements generate one SOC alert per rule/asset/window. Apply migration `202612040005_company_event_correlation_engine.sql` and see [Phase 89 documentation](docs/phase-89-event-correlation-engine.md).


## Phase 90 — Threat Intelligence Platform

Company workspaces can curate IP, domain, URL, email and file-hash indicators. Newly ingested events are enriched using exact matches from supported, explicitly named IOC fields. High-risk, high-confidence matches create SOC alerts. Apply migration `202612040006_company_threat_intelligence.sql` and see [Phase 90 documentation](docs/phase-90-threat-intelligence-platform.md).


## Phase 91 — SOAR Playbook Framework

Company workspaces can create bounded response playbooks using an allow-list of internal SOC actions and request runs against matching alerts. Runs are snapshotted and queued for independent approval; no actions execute automatically in this phase. Apply migration `202612040007_company_soar_playbook_framework.sql` and see [Phase 91 documentation](docs/phase-91-soar-playbook-framework.md).


## Phase 92 — SOAR Approval and Controlled Execution

Response playbook requests now require independent governance approval. The approver alone can execute a revalidated snapshot of allow-listed internal SOC actions in one database transaction. All decisions and step results are auditable. No arbitrary scripts, shell commands or external endpoint actions are executed. Apply migration `202612040008_company_soar_approval_execution.sql` and see [Phase 92 documentation](docs/phase-92-soar-approval-execution.md).


## Phase 93 — Vulnerability Intelligence

The vulnerability register now supports workspace-curated CVE intelligence, EPSS scores, KEV flags and automatic risk-priority recalculation. The platform preserves the original CVSS score and calculates a separate explainable triage score. Apply migration `202612040009_company_vulnerability_intelligence.sql` and see [Phase 93 documentation](docs/phase-93-vulnerability-intelligence.md).


## Phase 94 — Attack Surface Management

Company workspaces can maintain a curated inventory of external domains, IPs, URLs, cloud resources, services and certificates, link them to assets, track risk and review remediation. Critical public-facing exposures raise P1 SOC review alerts. This phase does not scan or probe systems. Apply migration `202612040010_company_attack_surface_management.sql` and see [Phase 94 documentation](docs/phase-94-attack-surface-management.md).


## Phase 95 — SOC Analytics

Company workspaces now have server-side SOC metrics for open and critical alerts, recent event volume, alert trends, source distribution, top assets and mean time to resolution. Apply migration `202612040011_company_soc_analytics.sql` and see [Phase 95 documentation](docs/phase-95-soc-analytics.md).


## Phase 96 — Threat Hunting Workbench

Analysts can search normalized security events by text, severity, exact event type, asset tag and bounded time range, with server-side workspace isolation and pagination. Apply migration `202612040012_company_threat_hunting_workbench.sql` and see [Phase 96 documentation](docs/phase-96-threat-hunting-workbench.md).


## Phase 97 — Compliance Control Mapping

Company workspaces can map controls to ISO 27001, NIST CSF, CIS Controls, SOC 2 and PCI DSS, assign owners, attach evidence references and retain assessment history. This is a control register, not a compliance certification. Apply migration `202612040013_company_compliance_control_mapping.sql` and see [Phase 97 documentation](docs/phase-97-compliance-control-mapping.md).


## Phase 98 — Security Exception Governance

Company workspaces can request temporary policy exceptions with a justification, compensating controls, risk level and expiry of up to 180 days. A different governance user must approve or reject each request; approved exceptions can be revoked and expired requests are audited. This is a governance workflow, not an automatic policy bypass or compliance attestation. Apply migration `202612040014_company_security_exception_governance.sql` and see [Phase 98 documentation](docs/phase-98-security-exception-governance.md).


## Phase 99 — Enterprise Security Command Center

Company workspaces now have a consolidated security posture dashboard combining active assets, vulnerability backlog, overdue remediations, SOC alerts, normalized telemetry, detection coverage, threat indicators, compliance control coverage and security exceptions. A transparent directional index summarizes recorded data; it is not a certification or independent assessment. Apply migration `202612040015_company_security_posture_command_center.sql` and see [Phase 99 documentation](docs/phase-99-enterprise-security-command-center.md).


## Phase 100 — Unified CyberBreach Security Operations Platform

The Company Control Plane now includes a unified read-only operations center bringing together incidents, SOC alerts, pending response approvals, policy exceptions, SIEM/EDR adapters, event-source freshness and normalized event intake. Response execution remains separately approval-controlled. Apply migration `202612040016_company_unified_security_operations.sql` and see [Phase 100 documentation](docs/phase-100-unified-security-operations-platform.md).


## Phase 101 — Battle Arena and student tooling

CyberBreach now has a battle-arena implementation plan built on its existing Supabase accounts, PostgreSQL profile database, progression ledger, opt-in individual/team leaderboards, community teams and competition events. The battle engine supports invited timed 1v1 duels and 2–4 member team wars, first-side challenge claims, server-verified flags, fixed roster snapshots, independent battle rankings and Supabase Realtime updates. Apply `202612040017_student_battle_arena.sql` followed by `202612040018_battle_rewards_and_small_teams.sql` and see [Phase 101 documentation](docs/phase-101-battle-arena-and-student-tools.md).


## Phase 102 — Faction Paths, CYRO and seasonal rank

CyberBreach has three seasonal identities: Sentinel (Blue), Phantom (Red) and Rogue (Independent). CYRO is the neutral central guide; AEGIS, VEX and NULL are the Guardians for Sentinel, Phantom and Rogue. Personal learning-path preference is stored separately from optional seasonal competition membership. Every learner retains access to every learning subject. Four-week seasons include a 72-hour opening membership-change window, an append-only faction contribution ledger, up to 1.25x underdog credit, and a personal seasonal faction leaderboard. Underdog credit affects faction contribution and seasonal faction rank only; permanent raw Academy XP is unchanged. Rogue learners retain full platform access but do not contribute to the Blue-vs-Red war. See [Phase 102 documentation](docs/phase-102-faction-paths-and-cyro.md).

## Phase 103 — CYRO, The Breach and Guardian onboarding

The public landing page introduces the story and offers a no-account CYRO briefing before sign-up. New learners receive four short, skippable transmissions, discover the three Guardian philosophies and explicitly enter their personalised workspace. CYRO remains neutral and available platform-wide; the selected Guardian provides path-specific guidance and a first objective. Faction choice changes narrative identity and guidance, never curriculum access. See [Phase 103 documentation](docs/phase-103-cyro-guardian-story.md).

## Phase 108 — Connected learning pathways

The Academy Learning Path Finder now connects a goal-specific course sequence to a recommended guided practice room and related published CTF categories. Learners can see how many recommended lessons they have completed, apply the concepts in a browser-based investigation and unlock the recommended CTF shortcuts after completing the learning sequence and practice room. The main CTF Arena remains independently accessible.

Guided practice-room completion is saved in the current browser only. It is a learning milestone, not a server-verified assessment; it does not award XP or competitive points and does not sync across devices. Academy lesson completion and CTF solves continue to use their existing verification and account-progress rules. The operator profile includes practice-room progress, and the skill tree includes all twelve rooms while excluding unpublished CTF drafts. See [Phase 108 documentation](docs/phase-108-learning-pathways.md).

## Phase 109 — Floating CYRO companion

CYRO is now mounted persistently inside the platform shell instead of being hidden from signed-out visitors. A floating launcher remains available across the public landing page, Academy, CTF Arena, Cyber Labs, dashboard and other routes. It opens an in-page conversation panel with minimize and expand controls; the current conversation remains in memory while the panel is minimized and while the learner navigates within the app shell. Escape also minimizes the panel.

Visitors can open CYRO and read the welcome message without signing in. Starting a personal AI conversation and saving teaching preferences still require an authenticated CyberBreach account, matching the existing Supabase Edge Function authentication and per-user rate limits. Signed-out visitors receive a clear sign-in link rather than a broken composer. Conversation messages are not written to local storage, and switching accounts clears the in-memory conversation. See [Phase 109 documentation](docs/phase-109-cyro-floating-companion.md).

## Phase 110 — CYRO contextual mentor

CYRO's floating panel now adapts its optional quick actions to the current Academy lesson, course, published CTF challenge or category, guided practice stage, professional mission, lab, Operations, Progression, Research, Community or dashboard. Published CTF context is limited to validated public metadata; flags, challenge answers, artifacts and hint text are not sent through the new context object. The companion voice is more natural and consistent, with better continuity inside the current conversation and improved repeated-confusion detection. Suggestions remain user-triggered; there are no unsolicited messages or activity monitoring. See [Phase 110 documentation](docs/phase-110-cyro-contextual-mentor.md).



## Phase 111 — Guardian-aware CYRO

CYRO now uses the learner's saved personal path to offer an optional AEGIS, VEX or NULL learning lens while remaining the neutral central guide. The assistant distinguishes the personal onboarding path from optional seasonal competition membership and adds dedicated guidance for Factions, Faction HQ and the Battle Arena. The server derives the path from the authenticated onboarding RPC rather than trusting a browser-supplied faction. No database migration is added. The updated `cyro-assistant` Edge Function must be deployed separately for server-side path grounding to take effect. See [Phase 111 documentation](docs/phase-111-guardian-aware-cyro.md).


## Phase 112 — The Living Story System

The Story Chronicle at `/chronicle` connects the shared CyberBreach history to the learner's recorded Academy, CTF, Operations, browser-lab and guided-practice progress. Story fragments unlock from the existing progression snapshot; the learner's saved personal path selects an optional AEGIS, VEX or NULL interpretation while the shared record stays the same. The cause of The Breach remains unresolved and every curriculum area stays open. This is a narrative layer only: it adds no XP, scores, faction contribution, database migration or new tracking table. See [Phase 112 documentation](docs/phase-112-living-story-system.md).


## Phases 113–121 — Living Story, Campaign and Professional Practice

The Phase 112 Story Chronicle is extended with interactive personal narrative decisions (113), an evidence-gated field campaign (114), a synthetic investigation evidence board (115), an evidence-backed skill portfolio (116), adaptive CYRO revision guidance (117), a role-based single-player team-operations tabletop (118), a four-stage defensive incident-response capstone (119), and a central Command Center with cross-feature regression and release-readiness checks (120). Phase 121 strengthens workspace continuity by hiding stale unsaved answers and notes during account switches, restoring saved selections and feedback after reload, and checking all four journal scopes together. These features reuse existing progression records and clearly label browser-local data. They do not create XP, certification claims, live multiplayer, new database tables or production deployments. See [Phase 113](docs/phase-113-interactive-story-decisions.md), [Phase 114](docs/phase-114-campaign-mission-system.md), [Phase 115](docs/phase-115-investigation-evidence-board.md), [Phase 116](docs/phase-116-guardian-skill-portfolio.md), [Phase 117](docs/phase-117-adaptive-cyro.md), [Phase 118](docs/phase-118-team-operations.md), [Phase 119](docs/phase-119-final-campaign.md), [Phase 120](docs/phase-120-integration-release-readiness.md) and [Phase 121](docs/phase-121-account-scoped-workspace.md).


## Phase 122 — Persistent Learner Workspace

The Story Chronicle, Investigation Board, Team Operations tabletop and Final Campaign now use an account-owned workspace store for signed-in learners. The new Supabase migration stores only validated personal journal records, with RLS, authenticated RPCs, optimistic revisions and cross-device conflict merging. Guest activity remains browser-local, capstone notes remain session-only, and these records do not affect XP or CTF scoring. See [Phase 122 documentation](docs/phase-122-persistent-learner-workspace.md).

Apply `supabase/migrations/202612070001_phase122_persistent_learner_workspace.sql` and run `supabase/verification/039_persistent_learner_workspace.sql` before expecting the new account sync to work in a deployed environment. The migration is authored in this branch and has not been applied to production.


## Phase 123 — CYRO Intelligence & Adaptive Learning Engine

CYRO now uses the learner's explicit study goal, starting experience and weekly time budget together with verified Academy progress, recent CTF submissions, guided practice activity, personal training journals and private category-level self-check signals. The `/learning-plan` page builds a progress-aware route from the existing Academy catalogue, offers optional refreshers after repeated relevant sample misses, and keeps the learner in control. See [Phase 123 documentation](docs/phase-123-cyro-intelligence-engine.md).

Apply the Phase 122 migration first, then `supabase/migrations/202612070002_phase123_cyro_adaptive_learning_engine.sql`, and run `supabase/verification/040_cyro_adaptive_learning_engine.sql`. The Phase 123 migration is authored in this branch and has not been applied to production.


## Phase 124 — CYRO Spaced-Repetition Revision Scheduler

The adaptive learning page now includes a learner-controlled revision room. Learners can add completed Academy lessons, review due cards with Again / Hard / Good / Easy recall ratings, and pause, resume or remove cards. A bounded SM-2-inspired schedule updates intervals from one to at most 180 days. Guest queues remain in the current browser; signed-in queues are account-owned and use authenticated server RPCs. Ratings are reminders about one review experience, not mastery or competence scores. See [Phase 124 documentation](docs/phase-124-spaced-repetition-revision-scheduler.md).

Apply the Phase 123 migration first, then `supabase/migrations/202612070003_phase124_spaced_repetition_revision_scheduler.sql`, and run `supabase/verification/041_cyro_spaced_repetition_scheduler.sql`. Deploy the updated `cyro-assistant` Edge Function and frontend after verification.


## Phase 125 — CYRO Active-Recall Review Sessions

The revision room now turns due cards into focused active-recall sessions. Each session contains up to ten due Academy lessons, asks the learner the original lesson question before revealing its explanation, then asks for an Again / Hard / Good / Easy recall rating. The session advances only after the schedule update succeeds. See [Phase 125 documentation](docs/phase-125-cyro-active-recall-review-sessions.md).

No answers are added to the account revision table, and active-recall sessions do not award XP or alter CTF scoring. The session uses existing Academy questions and feedback.


## Phase 126 — CYRO Learning Rhythm & Daily Review Planner

Learners can now choose a gentle daily review target (5, 10 or 15) and preferred review days. The active-recall session uses the remaining planned capacity for that local day, while explicit "review anyway" controls preserve learner choice on rest days or after the target is reached. Guest preferences stay in the browser; signed-in preferences are account-owned. No push notifications are sent and due dates are never moved to enforce the plan. See [Phase 126 documentation](docs/phase-126-cyro-learning-rhythm-planner.md).

Apply `supabase/migrations/202612070005_phase126_cyro_revision_rhythm_preferences.sql` after Phase 124's scheduler migration and run `supabase/verification/042_cyro_revision_rhythm_preferences.sql`.


## Phase 127 — CYRO Full-Curriculum Learning Coverage Map

The learning plan now includes a coverage map for all Academy courses, grouped into eight skill tracks. It shows recorded lesson completions, course status and curriculum coverage, with direct links back to each course. Coverage reflects recorded activity only; it is not a skill, mastery or certification score. See [Phase 127 documentation](docs/phase-127-cyro-learning-coverage-map.md).

No database migration is required; the map uses the existing authenticated/guest lesson-progress source.


## Phase 128 — CYRO Guardian Mentor Lenses

CYRO's adaptive learning plan now offers the AEGIS (Sentinel), VEX (Phantom) and NULL (Rogue) teaching perspectives, each with a learning approach, reflection questions, practice prompt and safety boundary. A temporary lens never changes the saved personal path, seasonal membership or curriculum access. No database migration is required. See [Phase 128 documentation](docs/phase-128-cyro-guardian-mentor-lenses.md).


## Phase 129 — Guardian Perspective Lab

The CYRO learning plan now includes three neutral hypothetical cybersecurity scenarios. Learners compare AEGIS, VEX and NULL side by side, examining evidence, first questions, safe next steps and blind spots before considering a balanced response. No scores, XP, identity changes or database writes are introduced. See [Phase 129 documentation](docs/phase-129-guardian-perspective-lab.md).


## Phase 130 — Evidence Classification Workshop

The Guardian Perspective Lab now includes an unscored evidence exercise. Learners classify scenario statements as observed facts, inferences or claims not yet established, with immediate explanations. Answers remain in page state only; no profile, score or database record is changed. See [Phase 130 documentation](docs/phase-130-evidence-classification-workshop.md).


## Phase 131 — Proportionate Response Simulator

Learners can examine three possible responses to each fictional security scenario: proportionate, premature/overbroad, or insufficiently protective. Each choice explains its trade-offs and the evidence that could change the assessment. The exercise is unscored and stores no answers. See [Phase 131 documentation](docs/phase-131-proportionate-response-simulator.md).


## Phase 132 — Scenario Debrief Export

Learners can preview and copy a structured Markdown debrief for the selected hypothetical scenario. The report includes facts, unknowns, Guardian perspectives, evidence classifications, response trade-offs and a balanced sequence. It is generated locally and excludes learner answers or personal notes. See [Phase 132 documentation](docs/phase-132-scenario-debrief-export.md).


## Phase 133 — Branching Scenario Outcomes

Each response option in the Guardian scenario lab now reveals a fictional next beat, new evidence and a follow-up question. Branches show trade-offs without predicting real incidents, assigning scores or changing learner identity. See [Phase 133 documentation](docs/phase-133-branching-scenario-outcomes.md).


## Phase 134 — Evidence Timeline & Gap Analysis

The Guardian scenario lab now displays a filterable five-step timeline with source and provenance labels, plus unresolved investigation gaps. The debrief export includes the timeline. All timestamps are fictional; no live systems or learner records are affected. See [Phase 134 documentation](docs/phase-134-evidence-timeline-analysis.md).


## Phase 135 — Stakeholder Briefing Composer

The scenario lab can generate a technical-team or leadership update from the current fictional evidence. Both versions distinguish facts from unknowns, avoid unsupported compromise claims and include reassessment triggers. Preview and copy are local; no learner data is included. See [Phase 135 documentation](docs/phase-135-stakeholder-briefing-composer.md).


## Phase 136 — Evidence Corroboration Workbench

Learners can review each scenario source, what it supports, what it does not prove and what independent evidence could corroborate it. Provenance is labelled without assigning numeric confidence. Read markers remain local to the page session. See [Phase 136 documentation](docs/phase-136-evidence-corroboration-workbench.md).


## Phase 137 — Evidence Preservation Planner

The scenario lab now includes a local evidence-preservation planning checklist for each hypothetical case. It covers original records, collection scope, access controls, integrity metadata and chain-of-custody notes. Checklist markers do not claim evidence was actually collected. See [Phase 137 documentation](docs/phase-137-evidence-preservation-planner.md).


### Expert Research & Cyber Range
- Added a searchable specialist-track interface and Phase 501–600 roadmap covering advanced web/API security, reverse engineering, memory safety, cryptographic protocol research, enterprise identity, cloud-native security, DFIR, malware research, vulnerability research and detection engineering.
- Added six additional expert CTF challenge drafts (12 total drafts) with synthetic evidence. They remain unpublished until private flags and walkthroughs are securely provisioned.

- Implemented the first five Phase 501–550 workstreams as 50 interactive synthetic-evidence missions with answer checking, reasoning feedback and defensive remediation guidance. Added Academy navigation, a lazy-loaded route and tests for coverage and scope boundaries.


### Phases 551–700 — Hardcore Open-Source Expert Range
- Added 150 guided missions across 15 specialist workstreams, with safe lab setup guidance, five-stage workflows, open-source learning references, stretch challenges, research notes and professional submission criteria.
- Added a searchable and navigable Academy route at `/academy/phases-551-700`, page-local progress tracking and curriculum documentation.



### Public Open-Source Resource Expansion
- Expanded the curated external resource directory from 64 to 183 entries across web/API, mobile, AD, DFIR, datasets, threat intelligence, cloud/Kubernetes, DevSecOps, fuzzing, reversing, cryptography, blockchain, IoT/OT, AI/LLM, CTF, OSINT and programming.
- Added 12 original lab integration playbooks for major upstream projects, with setup preparation, four original mission briefs each, evidence requirements, expert extensions and safety/licence/cost notes.
- Added Academy route `/academy/open-lab-playbooks`. External projects remain attributed and linked upstream; no third-party proprietary challenge content is copied.
- Free-to-access, open-source and redistributable are distinct classifications; users must verify current upstream terms.



### Integrated Open Cybersecurity Ecosystem
- Connected the existing resource integration hub and open resource challenge forge under Academy route `/academy/open-ecosystem`.
- Exposes a 25-entry source-attributed integration hub plus 41 typed challenge-engine resources, 21 dataset case definitions and 11 specialist learning tracks with evidence-backed scoring and submission export. The separate resource library contains 183 entries; overlap exists, so do not sum these counts as unique resources.
- The separate searchable resource library contains 183 entries; the lab playbook page contains 12 upstream integration guides.



### Practical execution and evidence infrastructure
- Added Docker Lab Factory (Juice Shop, WebGoat, DVWA) with localhost-only Compose generation, manual run/teardown commands and safety preflight.
- Added Python Security Automation Studio with five downloadable standard-library utilities and synthetic practice data.
- Added five original synthetic evidence packs for authentication, web access, cloud identity, endpoint process lineage and SBOM inventory.
- Added automated Python unittest checks to CI; Python 3.12 runs the offline lab-kit test suite.



### Executable lab and evidence infrastructure
- Docker Lab Factory generates localhost-bound, internal-network Compose files for three intentionally vulnerable training applications; it does not start Docker or run host commands.
- Python Security Automation Studio distributes five offline Python utilities (PCAP/PCAPNG metadata, JSONL timeline/redaction, IPv4/IPv6 IOC matching, SBOM inventory, vulnerability prioritisation).
- Evidence Pack Vault adds five multi-domain synthetic investigations and downloadable data files.
- CI runs Python 3.12 unit tests for the offline utilities; synthetic data provenance and handling guidance are documented.



### Detection Engineering Studio
- Added seven original downloadable detection rules: five experimental Sigma rules and two benign YARA marker rules.
- Includes synthetic YARA fixtures, upstream CLI links, field mapping and false-positive guidance.
- Rules are training examples, not production-ready detections; local telemetry validation and human review are required.



### Vulnerability Management Practice
- Added offline CSV vulnerability triage using CVSS, EPSS, known-exploited status, asset criticality and internet exposure.
- Added a synthetic findings fixture and a sixth evidence pack. The score is a transparent heuristic, not a risk verdict.
- Links learners to NVD, CISA KEV and FIRST EPSS as original data sources.



### PCAPNG and Vulnerability Triage
- PCAP metadata tool now supports classic PCAP and PCAPNG Ethernet captures, including enhanced packet blocks.
- CI verifies PCAPNG parsing with a synthetic fixture.
- Fifth Python tool prioritises normalised vulnerability findings using CVSS, EPSS, known-exploited status, asset criticality and exposure.
- Evidence Pack Vault contains six synthetic investigation packs.



### STIX Threat Intelligence Practice
- Added offline STIX 2.1 bundle inventory and relationship review as the sixth Python automation utility.
- Added a synthetic STIX bundle and a seventh Evidence Pack Vault investigation.
- The inspector does not download feeds or enrich indicators over the network; it inventories local bundle content only.



### Adaptive Open-Source Toolchain Forge
- Added nine discipline-specific toolchains with 50 official open-source references, three skill levels, hardware-aware recommendations, progressive missions and portfolio capstones.
- Covers SOC, network detection, application security, DFIR, CTI/OSINT, cloud/Kubernetes, malware analysis, DevSecOps and CTF engineering.
- This is a planning and learning workflow, not an automated installer; upstream licences, requirements and safe lab boundaries remain explicit.



### Expanded Open-Source Lab Playbooks
- Expanded detailed deployment and investigation guides to 20 projects, adding Wazuh, MISP, Velociraptor, OWASP ZAP, Semgrep/Gitleaks/Trivy, Prowler, CTFd and Falco/Kyverno.
- Every guide contains setup, original missions, evidence deliverables, expert extensions, source/licence notes and safety boundaries.



### Beginner Foundations Arcade
- Added twelve no-account interactive beginner missions across Linux, networking, web security, SOC/forensics and Python.
- Hints, immediate explanations, retry and expert extensions create a bridge from first principles to advanced reasoning.
