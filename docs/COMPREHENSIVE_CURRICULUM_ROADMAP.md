# CyberBreach Comprehensive Cybersecurity Curriculum

## Purpose

CyberBreach should take a motivated learner from zero technical background to demonstrable, responsible cybersecurity competence. "Learn hacking" is not a single skill: professional security work requires computing, networking, programming, operating systems, security engineering, investigation, communication, law and ethics.

The curriculum therefore teaches offensive security and defensive security together. Every offensive topic must explain the underlying system, safe validation, impact, detection and remediation. All CyberBreach-hosted exercises use fictional data or explicitly isolated, disposable targets. Learners must never be directed to test third-party systems without explicit authorization.

## Current baseline

At the current programme baseline, the repository contains the Academy course and lesson catalogue, 30 published CTF challenges across six categories, six additional expert CTF drafts held back from the learner catalogue until private answers are provisioned, twelve guided browser mission rooms (six single-checkpoint foundation rooms and six three-checkpoint advanced rooms), a 13-module simulated workbench, and seven scored Linux investigations. These are a useful starting point, not yet a complete professional curriculum.

Phase 32 adds a five-lesson Security Assessment & Penetration Testing Methodology course. This teaches permission, scope, planning, evidence and reporting before learners move into more advanced technical assessment.

## Learning architecture

Each subject should follow the same progression:

1. **Understand** — plain-language explanation, diagrams, vocabulary and prerequisite concepts.
2. **Observe** — worked examples, annotated requests, logs, code, packet traces or system artifacts.
3. **Practise** — short guided exercises with immediate explanations and progressive hints.
4. **Apply** — a scoped practical lab or scenario that combines multiple concepts.
5. **Prove** — a knowledge check, practical assessment or CTF challenge.
6. **Defend** — explain how to prevent, detect, investigate and recover from the weakness.
7. **Communicate** — document evidence, limitations, impact and recommended action.

A learner should not be forced to guess a command, memorize a flag format or rely on CYRO to reveal an answer. Technical detail should increase gradually without sacrificing accuracy.

## Core learning tracks

| Track | Required subject areas | Practical evidence of competence |
|---|---|---|
| 1. Digital and computer foundations | Hardware, operating systems, files, processes, memory, virtualization, command line, safe computing | Navigate a system, explain processes and permissions, inspect files safely |
| 2. Networking | TCP/IP, OSI, Ethernet, IPv4/IPv6, subnetting, DNS, DHCP, routing, NAT, TLS, HTTP, packet analysis | Explain a connection and interpret a supplied PCAP |
| 3. Linux and Windows | Linux administration, shell, users/groups, permissions, services, logs, Windows internals, PowerShell, registry, event logs | Complete system-administration and log-triage tasks in isolated environments |
| 4. Programming and automation | Python, JavaScript, shell scripting, Git, JSON, regular expressions, APIs, debugging, secure coding | Write small tools to parse evidence, automate checks and validate input |
| 5. Security foundations | CIA triad, identity, authentication, authorization, cryptography, secrets, threat modelling, risk, secure design | Explain and test core security controls in synthetic scenarios |
| 6. Web and API security | HTTP, sessions, access control, injection, XSS, CSRF, SSRF, file handling, API authorization, OAuth/OIDC, business logic | Complete progressively harder web/API labs and write defensive fixes |
| 7. Ethical hacking methodology | Authorization, scope, rules of engagement, asset discovery, attack-surface mapping, test planning, validation, evidence, reporting, retesting | Produce a complete assessment report for a fictional organization |
| 8. Infrastructure and identity security | Active Directory concepts, LDAP, Kerberos, Windows domains, privilege management, endpoint hardening, network segmentation | Investigate a synthetic identity environment and recommend least-privilege controls |
| 9. Cloud, containers and DevSecOps | Shared responsibility, IAM, cloud networking, storage permissions, logging, containers, Kubernetes concepts, CI/CD, secrets, supply chain | Review a deliberately misconfigured training deployment and harden it |
| 10. Wireless, mobile and IoT security | Wi-Fi security concepts, Bluetooth, mobile app architecture, permissions, local storage, APIs, firmware and device lifecycle | Analyse supplied captures, manifests and firmware metadata; use lab-only devices |
| 11. Reverse engineering and vulnerability research | Executables, assembly concepts, debugging, static/dynamic analysis, file formats, memory safety, fuzzing, responsible disclosure | Analyse purpose-built toy binaries and explain the root cause and safe fix |
| 12. Digital forensics and incident response | Evidence handling, chain of custody, disk and memory concepts, Windows/Linux artifacts, PCAP, timelines, triage, containment, recovery | Reconstruct a fictional incident from a coherent evidence bundle |
| 13. Malware and threat analysis | Malware behavior, persistence concepts, indicators, sandbox safety, YARA concepts, ATT&CK mapping, threat intelligence | Analyse non-executable synthetic reports and benign behavior traces; write detection logic |
| 14. Security operations and engineering | SIEM concepts, detection engineering, alert triage, vulnerability management, patching, backup, resilience, security architecture | Build and validate detections from synthetic telemetry |
| 15. Governance and professional practice | Privacy, law, ethics, policy, risk, audit, communication, report writing, career specialisms | Deliver an executive summary, technical report and remediation plan |

## Role-based pathways

The shared foundation should lead into distinct pathways rather than implying every learner must become an expert in every domain.

- **Penetration Tester / Red Team:** assessment methodology, web/API, infrastructure and identity, cloud, wireless/mobile, reverse engineering, reporting and retesting.
- **SOC Analyst / Blue Team:** networking, Windows/Linux telemetry, SIEM, detection engineering, incident response, threat intelligence and communication.
- **Application Security Engineer:** programming, secure design, code review, web/API testing, CI/CD, supply-chain security and remediation.
- **Cloud Security Engineer:** cloud IAM, network controls, storage, containers, Kubernetes, logging, secrets and architecture.
- **DFIR / Threat Analyst:** evidence handling, host/network forensics, malware triage, timelines, threat intelligence and incident reporting.
- **Security Researcher:** systems programming, operating systems, reverse engineering, vulnerability analysis, fuzzing, cryptography and responsible disclosure.

## Content production targets

These are programme targets, not claims about what is already available.

| Content type | Initial programme target | Quality requirement |
|---|---:|---|
| Academy courses | 15+ tracks | Prerequisites, outcomes and clear sequence |
| Original lessons | 150+ | Explanation, example, glossary, knowledge check and sources |
| Guided practice exercises | 60+ | Immediate feedback and progressive hints |
| CTF challenges | 180+ | Balanced difficulty, reproducible solution and private answer |
| Practical labs | 40+ | Isolated environment, reset path and learning objective |
| Incident-response scenarios | 20+ | Coherent evidence, decisions and debrief |
| Capstone projects | 6+ | End-to-end assessment with rubric |
| Reference materials | 30+ | Command guides, checklists, diagrams and glossaries |

Content should be released in reviewed batches. A smaller number of excellent, tested exercises is preferable to a large catalogue of broken or repetitive challenges.

## Phase 39 — Cloud and container security foundations

The workbench adds four local exercises using fictional identities and infrastructure: least-privilege cloud IAM decisions across roles, actions and resources; object-storage public-access controls; security-group ingress decisions with explicit review of broad CIDR exposure; and container baseline review covering root execution, mutable image tags, privileged mode, writable filesystems and embedded secrets. Pure deterministic helpers and unit tests validate the authorization matrix, exposure findings, ingress policy and baseline scoring. No cloud account, registry, network endpoint, container runtime or host operating system is contacted.

Curriculum extension: follow these foundations with provider-neutral shared-responsibility models, cloud audit logging, workload identity, secrets management, image provenance, software bills of materials, CI/CD trust boundaries and Kubernetes security concepts. Real provider practice must use a learner-owned or explicitly authorized sandbox with budget alerts, least-privilege credentials and teardown steps.

## Phase 41 — Advanced Linux and Windows security assessment

The workbench adds five synthetic OS-security exercises: Linux privilege delegation and stale-account review; service enablement and unnecessary exposure assessment; SSH daemon hardening; Linux/Windows event triage with fictional authentication, privileged-group, service-install and audit-integrity records; and a Windows endpoint baseline covering endpoint protection, firewall profiles, Secure Boot, disk encryption, PowerShell logging, managed local administrator credentials and SMBv1. Pure TypeScript evaluators and unit tests validate the findings. No shell, process, filesystem, registry, event log, remote host or operating-system API is accessed.

Learners should progress to authorized host-based labs only after understanding change control, evidence preservation, service dependencies, rollback and business impact. Advanced practice should include Linux auditing and mandatory access control, systemd/service policy, Windows security policy, event correlation, PowerShell defensive logging, endpoint telemetry and hardening benchmarks.

## Phase 40 — Wireless, mobile and IoT security

The workbench adds four deterministic configuration-review exercises using fictional records: Wi-Fi encryption and router hardening; mobile-app permission, exported-component and release-build review; Bluetooth Low Energy pairing and bonding choices; and embedded-device firmware provenance, secure boot, debug-interface and secret-handling checks. Unit tests cover weak wireless settings, sensitive mobile permissions, unauthenticated BLE pairing and firmware-baseline gaps. No radio interfaces, Bluetooth devices, APKs, firmware images, networks or external services are accessed. Learners are taught to use written authorization and approved test devices for any real-world assessment.

Curriculum extension: progress into 802.11 architecture and enterprise Wi-Fi controls, mobile application threat modelling, Android/iOS storage and platform security, BLE security properties, embedded update chains, hardware debug risks, device identity and IoT lifecycle management. Practical device work should use owned lab hardware and documented test boundaries.

## Phase 38 — Web and API penetration testing mastery

The workbench adds a dedicated application-security module with six interactive exercises: object-level authorization/IDOR using fictional invoice records and roles; mass-assignment behavior compared with explicit writable-field allow-lists; deterministic API rate-limit evaluation; SSRF destination-policy concepts using a fixed host allow-list (no DNS or fetch); exact-origin CORS policy evaluation; and a professional authorized-testing workflow covering scope, mapping, hypotheses, minimal-impact validation, evidence, remediation and retesting. All exercises are pure local simulations. No HTTP requests, real URLs, DNS lookups, credentials or external targets are contacted. Unit tests cover ownership enforcement, authentication requirements, mass-assignment controls, rate-limit thresholds, SSRF policy decisions and exact-origin CORS behavior.

Curriculum extension: learners should progress from HTTP and browser fundamentals to authentication, authorization, input handling, API business logic, access-control testing, vulnerability validation and professional reporting. Real tooling practice belongs in provider-hosted or self-contained targets with explicit written authorization and documented scope.

## Phase 37 — Identity and Active Directory security

The workbench adds a fictional enterprise directory module with six learning views: an identity and organizational-unit explorer; group-based resource authorization with disabled-account enforcement; a local-only password-policy checker; synthetic identity event review with deterministic service-account and privileged-group-change signals; a directory hardening baseline; and a conceptual Kerberos authentication flow explainer. Fixtures contain fictional users, groups, resources and events only. Password input is evaluated in memory by pure local code and is not transmitted or persisted. No Active Directory, domain controller, KDC or authentication service is contacted. Tests cover account state, group authorization, password policy, anomaly detection and baseline summaries.

Curriculum note: this module teaches identity architecture and defensive assessment foundations. Later authorized lab tracks should introduce real directory administration, Windows event collection and scoped identity-security testing in disposable environments, with explicit permission and rollback procedures.

## Phase 36 — Practical infrastructure security labs

The multi-discipline workbench adds a defensive infrastructure module with five views: a fixed fictional host/service inventory, ordered firewall-policy evaluation, Linux file-permission audit, Windows workstation security baseline checklist, and remediation-first assessment summary. The inventory uses only three hard-coded training hosts and their synthetic service metadata. No network packets are sent, no ports are scanned, and no host OS is queried. Firewall evaluation is a deterministic first-match exercise with an implicit deny. Linux permission examples explain least privilege and secret exposure. Windows controls cover endpoint protection, host firewall, patching, privileged MFA, RDP exposure and recovery backups. Unit tests validate inventory allow-listing, rule ordering, default-deny behavior, permission findings and baseline scoring.

## Phase 35 — Interactive web security training environment

The web-security workbench now includes four fixed-data browser exercises: HTTP request/response inspection against an allow-listed toy API; a SQL-injection concept demonstration contrasted with parameterized handling; session-cookie flag review (HttpOnly, Secure and SameSite); and an XSS output-safety preview. Vulnerable and secure modes use local deterministic TypeScript functions only. There is no live HTTP server, SQL engine, network target or DOM injection. The XSS preview intentionally renders user input as a React text child and never uses `dangerouslySetInnerHTML`.

The API exercise demonstrates object-level authorization with fictional invoice records and shows the difference between an authenticated session and permission to access a particular object. New helpers and tests cover route allow-listing, authorization outcomes, toy SQL input handling, cookie configuration findings and HTML-context escaping.

## Phase 34 — Practical Linux and network investigation labs

The Linux browser simulator expands from four to seven scored investigations. New allow-listed commands are `grep TEXT FILE` (literal substring matching against bundled evidence only) and `dig HOSTNAME` (a fixed training DNS zone only). New exercises cover repeated DNS failures, CNAME resolution and correlation of repeated HTTP 401 responses. The simulator must never invoke a real shell, process, filesystem, DNS resolver or network request. Task answers remain server-side and are provisioned with the existing private-content loader.

## CTF expansion policy

The current six CTF categories are a starting point. Add challenges in balanced batches across web/API, cryptography, reverse engineering, binary exploitation, forensics and OSINT/misc. Later, consider dedicated cloud, identity, wireless/mobile and secure-code-review categories after reviewing the category model, database constraints, UI, tests and migration strategy.

Every challenge must have:
- A unique ID and slug, objective, category, difficulty, points and time estimate.
- Prerequisites and a self-contained fictional scenario.
- A supplied evidence artifact or documented isolated environment.
- Three progressive hints, a reproducible solve path and a meaningful debrief.
- A defensive lesson explaining prevention, detection or mitigation.
- Explicit safety boundaries and a test/reset procedure.

**Private-answer release is a separate security operation.** The public challenge catalogue must not contain flags, answer hashes or full walkthroughs. New published challenges require a fresh high-entropy flag, private walkthrough and defensive notes in the administrator-only private-content workflow. Do not publish a challenge until its private answer is provisioned and the complete solve/reveal flow is tested. Never reuse historical flags.

## Material formats

Academy content must be supported by more than paragraphs. Build reusable:
- Network diagrams and annotated packet/request flows.
- Safe command demonstrations with expected output.
- Small code snippets with line-by-line explanations.
- Synthetic logs, event timelines, PCAP summaries and file metadata.
- Threat models and architecture diagrams.
- Checklists for authorization, assessment, evidence and reporting.
- Glossaries, revision sheets and knowledge checks.
- Practical projects with scoring rubrics and model report structures.

All material should be original or appropriately licensed, with citations to authoritative public references. Do not copy proprietary rooms, flags, walkthroughs or paid course content from other platforms.

## CYRO teaching requirements

CYRO should teach from the current lesson and approved CyberBreach material, not invent platform facts or silently supply challenge answers.

- Explain at the learner's level and define unfamiliar terms.
- Offer a simpler explanation, analogy, worked example or short quiz.
- Give progressive conceptual hints for learning exercises.
- For active CTFs, do not reveal flags, private walkthroughs or direct answers before the platform's authorized reveal state.
- Distinguish sourced facts, inference and uncertainty.
- Recommend the next prerequisite lesson when a learner is stuck.
- Encourage safe, authorized practice only.

## Quality gates before release

1. A subject-matter review checks technical accuracy and prerequisites.
2. A beginner review checks clarity and whether the exercise can be completed from the material.
3. A challenge author independently solves the exercise using only the published prompt and hints.
4. Automated tests check unique IDs, lesson references, difficulty distribution, private-answer separation and expected UI behavior.
5. A safety review checks scope, target ownership, data handling and misuse risk.
6. A defensive review checks that each offensive topic includes mitigation or detection.
7. A release review checks that the learner journey, scoring and answer reveal work end to end.

Track learner outcomes, not just page views or XP: lesson comprehension, practical completion, hint dependence, repeat attempts, remediation quality and capstone rubric performance.

## Phase 42 — Reverse engineering and vulnerability research

Teach executable formats (ELF and PE), headers and sections, imports, symbols, strings, control flow, assembly foundations, static versus dynamic analysis, patch comparison and vulnerability root-cause reasoning. Exercises use descriptions and synthetic metadata; they do not execute unknown binaries or generate working exploits. Learners should use isolated, disposable, explicitly authorised environments for later practical analysis.

## Phase 43 — Malware analysis and threat intelligence

Teach safe triage from hashes, file metadata, signer status, persistence indicators, process/network telemetry and sandbox reports. Cover IOC confidence, enrichment, ATT&CK-style behaviour mapping, false positives, containment, chain of custody and reporting. CyberBreach exercises use synthetic indicators and never distribute or execute malware samples.

## Phase 44 — SOC and SIEM operations

Teach log sources, event normalisation, identity/endpoint/network correlation, detection hypotheses, alert severity, false-positive tuning, incident timelines, escalation and response playbooks. Exercises use fictional event records and require analysts to explain evidence, confidence, impact and next steps.

## Phase 45 — Professional bug bounty

Teach programme policy interpretation, asset scope, exclusions, safe reconnaissance planning, test-account use, non-destructive validation, impact reasoning, evidence minimisation, reproducible reports, remediation guidance and responsible disclosure. Never test a real programme or third-party system without explicit permission and current written scope.

## Phase 46 — Red Team / Blue Team / Purple Team

Teach controlled adversary emulation planning, rules of engagement, telemetry expectations, defensive detections, alert triage, control validation and collaborative retesting. Use tabletop and synthetic scenarios; any later live emulation must occur in a dedicated isolated range with written approval, defined time windows and rollback.

## Phase 47 — Professional cybersecurity capstone

Integrate scope, technical analysis, evidence preservation, impact validation, detection, remediation and reporting into a multi-domain scenario. Assess learners against an evidence-based rubric rather than a multiple-choice score alone. A readiness result indicates demonstrated performance in this exercise, not a certification or guarantee of employment.

## Phase 48 — Professional Learning Engine

The six final pathways are now represented as complete Academy course records rather than scenario-only workbench tabs. This delivery adds six courses and eighteen original lessons across reverse engineering and vulnerability research, malware analysis and threat intelligence, SOC/SIEM operations, professional bug bounty, red/blue/purple team operations and the integrated capstone.

Every lesson follows the Academy teaching format: learning objectives, plain-language explanations, technical detail, worked example, key terms, knowledge check, feedback and further reading. The course catalogue remains the single source of lesson IDs used by course navigation, CYRO lesson context and progress tracking.

A Supabase migration registers all eighteen lesson IDs in the trusted Academy completion catalogue. Signed-in completion continues through the existing `complete_academy_lesson` RPC; the client does not write XP or arbitrary lesson completions directly. Guest progress remains local to the browser. The migration must be applied to the target Supabase project before signed-in learners can receive synced completion and XP for these new lessons.

Automated tests check course presence, three lessons per course, unique course and lesson IDs, lesson structure, valid quiz answers, references and course/lesson lookup. Passing tests and production readiness must still be confirmed by CI and deployment validation.

Safety boundaries: the content teaches analysis and professional judgement using fictional examples. It does not distribute or execute malware, run unknown binaries, scan third-party systems or grant permission to test real bug-bounty programmes. All real-world practice requires explicit written authorisation and suitable isolation.

## Phase 49 — Interactive Practical Labs

Add a dedicated browser-based mission room with six short, evidence-driven exercises: Linux permission review, network service inventory, web API object authorization, SOC identity-event correlation, digital-forensics timeline reconstruction and Python log triage.

Each mission presents a fictional brief, a fixed evidence extract, one learner-submitted finding, three progressive hints, answer feedback and a professional takeaway. The learner can switch missions without losing in-session answers. These missions are deliberately labelled practice-only: they do not award competitive points or XP and do not claim certification or job readiness.

The selected mission is reflected in the route query string and passed to CYRO as bounded context. The Edge Function validates and truncates the context, accepts it only on the mission route, and treats all mission evidence as untrusted reference data. CYRO is instructed to coach with progressive hints and not reveal expected answers or follow instructions embedded in evidence.

All work runs locally in the browser against synthetic data. No real host, network, executable, account or external website is contacted. This phase adds automated tests for mission coverage, unique IDs, answer normalization, hint progression and safe CYRO context. CI should validate typecheck, tests, edge-function checks, dependency audit and production build before merge.

## Phase 107 — CTF depth and multi-checkpoint mission rooms

The guided Interactive Mission Room expands from six to twelve browser-safe investigations. The six foundation rooms remain available: Linux access review, network service exposure, web API authorization, SOC alert correlation, digital-forensics timeline and Python log triage. Six advanced rooms add Cloud Access Review, Directory Trust Review, Pipeline Trust Review, Connected Device Review, Safe Malware Triage and Incident Containment.

Each advanced room contains three sequential checkpoints. A learner must verify the current finding before opening the next checkpoint. Each checkpoint includes synthetic evidence, a clear task, three progressive hints, an explanation and a professional takeaway. Room and checkpoint progress is retained while switching rooms during the current session. These rooms remain practice-only: no competitive points or XP are awarded, and no real host, network, account, binary, device or external website is contacted.

The CTF catalogue adds six expert challenge drafts, one for each of the six agreed disciplines. The drafts cover multi-tenant authorization, AES-GCM nonce management, ELF relocation analysis, compiler mitigation review, forensic custody integrity and software-release provenance. Their prompts and hints are stored in the browser-safe catalogue, but each row is explicitly marked `draft` and excluded from category lists, challenge routes and published counts.

The accompanying database migration inserts only draft challenge metadata. It does not create flags, flag hashes or walkthroughs. Do not change these challenges to `published` until each has a fresh high-entropy flag, a reproducible private walkthrough, defensive notes, an independent solve review and a successful end-to-end test through the administrator-only private-content loader. Add the six entries to the ignored private-content file only when they are being promoted for release; do not add private answers to Git.

Automated tests cover the twelve-room catalogue, three-stage progression, answer normalization, hint progression, CYRO's bounded context (without answer keys or hints), six hidden expert drafts, and the unchanged count of thirty published challenges.

## Phase 108 — Connected learning pathways and practice progression

The existing Learning Path Finder now recommends a three-stage sequence instead of returning only a list of Academy courses:

1. **Learn:** complete the goal-specific Academy course sequence. The path view calculates completion from the existing lesson-progress service.
2. **Apply:** open one goal-matched guided investigation room. All twelve rooms are represented in a dedicated operator skill-tree path. Correct completion of the final checkpoint records a local practice milestone.
3. **Validate:** the recommended CTF category shortcuts become available in the Learning Path Finder after the recommended Academy lessons and practice room are complete. The main CTF Arena remains accessible independently; this is guided sequencing, not an authorization barrier.

Goal mappings connect defensive learning to incident response and forensics, web learning to API authorization and web exploitation, ethical testing to web assessment and related CTF disciplines, investigation to forensics and OSINT, and engineering to DevSecOps supply-chain review with reverse-engineering and cryptography challenges.

Guided practice-room completion is stored in browser local storage only. It is not a server-verified assessment, does not synchronize across devices and awards no XP or competitive points. Academy lesson completion and CTF solves retain their existing server-authoritative behavior. This distinction is visible in the pathway and operator-profile interfaces.

The operator profile adds a practice-room milestone count and a Guided Practice Rooms skill tree. Challenge nodes in all skill trees now use the published CTF catalogue only, so expert drafts cannot leak into learner progression before release.

Tests validate every goal-to-room and goal-to-category mapping, local practice progress validation and reset behavior, the twelve practice nodes, the published-only CTF node set, and the unchanged XP/CTF scoring boundaries.

## First delivery sequence

1. Expand the foundation: computer systems, networking, Linux/Windows and programming.
2. Teach assessment methodology and web/API security in depth.
3. Add authorized infrastructure and identity assessment labs.
4. Build cloud, mobile, wireless and IoT learning materials.
5. Add defensive operations, incident response and forensics.
6. Expand reverse engineering and vulnerability research with safe toy targets.
7. Connect the tracks through capstones and role-based learning paths.

The goal is not to promise that a person can "hack everything." The goal is to give learners a rigorous foundation, safe practical experience, the ability to assess systems with permission, and the judgment to protect and improve them.


## Programming and security automation expansion

Teach the distinction between Python built-in functions/types (such as `len`, `enumerate`, `sum`, `str`, `dict`) and the Python Standard Library (modules shipped with Python). Learners should understand each tool's purpose, appropriate use, limitations and a practical artifact they can build.

| Module | What it does | Practice artifact |
|---|---|---|
| `pathlib`, `os`, `shutil` | Paths, environment and file operations | Evidence folder organiser |
| `argparse`, `sys`, `logging` | CLI options, process streams and logs | Command-line triage utility |
| `json`, `csv` | Structured data input/output | Event normaliser and report exporter |
| `re`, `collections`, `datetime` | Text patterns, aggregation and time handling | Log parser and incident timeline |
| `hashlib`, `hmac`, `secrets` | Hashes, message authentication and secure tokens | Evidence integrity manifest |
| `ipaddress`, `socket`, `ssl`, `urllib` | IP validation and network/TLS interfaces | Subnet validator and localhost diagnostics |
| `subprocess` | Launch local processes | Approved tool runner with timeouts |
| `sqlite3`, `zipfile`, `tempfile` | Databases, archives and temporary workspaces | Offline case evidence index |
| `unittest`, `time`, `concurrent.futures` | Tests, timing and bounded concurrency | Tested batch processor |

Projects: a file inventory and SHA-256 manifest; CSV/JSON log parser; failed-login summary; timestamp-aware incident timeline; subnet validator; localhost-only TLS inspector; SQLite evidence notebook; safe command-line wrapper; report generator; and unit-tested dataset quality checker.

After Python, introduce Bash and PowerShell for operating-system automation, JavaScript/TypeScript for browser and web security tooling, SQL for investigation data, and C fundamentals for memory and binary concepts. Teach third-party packages separately from the standard library, with version pinning and dependency provenance.

All automation labs default to synthetic or learner-provided local data, explicit network allowlists, non-destructive operations, protected credentials, timeouts, audit logs and a reset path.


---

# CyberBreach Phases 401–500 — Programming, Automation & Open Learning Ecosystem

## Purpose

Complete the bridge from beginner programming to professional security automation. Every external learning resource is linked to its original publisher and credited. CyberBreach does not redistribute paid courses, gated labs, proprietary challenge answers or datasets without permission. Hosted exercises use synthetic data or explicitly isolated and authorized targets.

## Detailed phase plan

### 401–410 — Programming foundations
- 401 Computational thinking, decomposition and pseudocode
- 402 Variables, types, expressions and input validation
- 403 Branches, loops, iteration and boundary checks
- 404 Functions, parameters, return values and modules
- 405 Collections, data structures, sorting and searching
- 406 Debugging, stack traces, logging and reproducible bugs
- 407 Unit tests, fixtures and edge-case design
- 408 Git, branches, commits, pull requests and code review
- 409 Algorithm complexity and data-structure selection
- 410 Project: tested command-line evidence summariser

### 411–420 — Python engineering
- 411 Environments, interpreter versions, venv and package hygiene
- 412 Type hints, dataclasses, exceptions and module boundaries
- 413 pathlib, os, shutil and safe filesystem workflows
- 414 argparse, configuration files and CLI design
- 415 logging, structured logs and diagnostics
- 416 CSV, JSON, XML and robust data validation
- 417 HTTP clients, REST APIs, pagination, retries and rate limits
- 418 SQLite, parameterized SQL and persistence
- 419 Unit tests, mocking and deterministic fixtures
- 420 Project: defensive log triage CLI with tests and JSON output

### 421–430 — Bash and Linux automation
- 421 Shell execution, quoting, variables and exit status
- 422 Pipes, redirection, grep, sed, awk, sort, uniq and cut
- 423 Safe file traversal, globbing and temporary directories
- 424 Functions, arguments, getopts and reusable scripts
- 425 Permissions, users, groups and least-privilege automation
- 426 Processes, signals, services and systemd
- 427 Cron, timers, idempotence and safeguards
- 428 ShellCheck, formatting, tests and failure handling
- 429 Parse synthetic auth/system logs into a timeline
- 430 Project: read-only Linux security baseline checker

### 431–440 — PowerShell and Windows automation
- 431 PowerShell pipeline, objects, cmdlets and help
- 432 Variables, arrays, hashtables, functions and modules
- 433 Filter and export structured CSV/JSON
- 434 Filesystem, ACL and integrity review
- 435 Process, service and scheduled-task inventory
- 436 Event Log queries and timestamp normalization
- 437 Defender, firewall and update posture inspection
- 438 Error handling, transcripts and signing concepts
- 439 Pester tests, mocks and reusable functions
- 440 Project: read-only endpoint triage report

### 441–450 — JavaScript and TypeScript
- 441 JavaScript foundations and browser execution
- 442 Objects, arrays, functions, modules and transformations
- 443 Promises, async/await, event loop and errors
- 444 HTTP, fetch, JSON and safe API clients
- 445 DOM, browser storage and security boundaries
- 446 TypeScript types, interfaces, narrowing and generics
- 447 Validation, output encoding and secure error handling
- 448 Node.js filesystem, streams and test runner
- 449 Unit tests, dependencies and npm audit concepts
- 450 Project: typed security findings viewer

### 451–460 — C and computer systems
- 451 Compilation, linking, source files and build tools
- 452 C types, arrays, strings and functions
- 453 Pointers, addresses, stack and heap
- 454 Allocation, ownership and lifetime
- 455 Undefined behaviour, bounds and safe strings
- 456 Structures, binary data and file formats
- 457 Compiler warnings and GDB debugging
- 458 AddressSanitizer, UBSan and static analysis
- 459 Introductory assembly and execution flow
- 460 Project: safe binary metadata inspector

### 461–470 — SQL and data engineering
- 461 Relational data, schemas, keys and constraints
- 462 SELECT, WHERE, ORDER BY, LIMIT and NULL
- 463 Joins, grouping, aggregation and subqueries
- 464 INSERT, UPDATE, DELETE and transaction safety
- 465 Parameterized queries and SQL injection prevention
- 466 Indexes, query plans and performance
- 467 SQLite and PostgreSQL application differences
- 468 CSV/JSON import with schema and quality checks
- 469 Model findings, assets, events and evidence
- 470 Project: incident evidence database and analyst queries

### 471–480 — DevOps, APIs and infrastructure automation
- 471 REST API design, authentication, authorization and rate limiting
- 472 API schemas, OpenAPI, validation and error contracts
- 473 GitHub Actions: lint, test, build and artifacts
- 474 Dependency pinning, lockfiles and composition analysis
- 475 SBOM concepts, CycloneDX/SPDX and provenance
- 476 Docker images, non-root execution and minimal images
- 477 Container scanning, secrets and image hygiene
- 478 Infrastructure-as-code planning and review
- 479 Kubernetes architecture and security baselines
- 480 Project: CI pipeline with tests and security scans

### 481–490 — Open-source learning and datasets
- 481 Evaluate official documentation versus community tutorials
- 482 Understand licences for code, documentation, media and datasets
- 483 Review dataset terms, privacy and permitted use
- 484 Network datasets: CIC-IDS2017, UNSW-NB15, CTU-13 and MAWI
- 485 Forensic datasets: NIST CFReDS and public evidence samples
- 486 Detection material: Sigma, ATT&CK, D3FEND and telemetry
- 487 Open tools: Wireshark, Zeek, Suricata, Wazuh, Volatility, Autopsy and Ghidra
- 488 Free learning: OverTheWire, picoCTF, pwn.college, PortSwigger, Root-Me and CryptoHack
- 489 Resource freshness, version notes, links and attribution
- 490 Project: resource manifest with URL, publisher, access and licence notes

### 491–500 — Security automation capstone
- 491 Define problem, stakeholder and authorised data boundary
- 492 Design modular multi-language tool architecture
- 493 Ingest synthetic JSON, CSV and text evidence
- 494 Normalize timestamps, identities, hosts and event categories
- 495 Add integrity hashes, provenance and reproducible transformations
- 496 Add validation, tests, error handling and performance limits
- 497 Generate prioritised findings with evidence and limitations
- 498 Add CI, dependency review, SBOM and secure release docs
- 499 Complete peer review, demonstration and technical handover
- 500 Final capstone: defensive automation portfolio with code, tests, sample data, threat model, limitations and demo

## Resource ecosystem

The in-product Open Resource Library indexes original publishers for Python, Bash/Linux, PowerShell/Windows, JavaScript/TypeScript, C, SQL, Git/DevOps, web/API security, cryptography, networking, CTF practice, reverse engineering, DFIR, threat intelligence and public datasets. Representative primary sources include Python docs, Harvard CS50, GNU Bash, Microsoft Learn, MDN, TypeScript, OWASP, PortSwigger, OverTheWire, picoCTF, pwn.college, Wireshark, Zeek, Suricata, Git, Docker, Kubernetes, SQLite, PostgreSQL, MITRE ATT&CK, NIST CFReDS, CIC-IDS2017 and UNSW-NB15.

## Quality and licensing gates

- Every lesson needs objectives, explanation, worked example, glossary, knowledge check and source links.
- Every project needs an input/output contract, tests, safe defaults and documentation.
- Source links must resolve to original publishers/projects and display attribution.
- Free access is not equivalent to an open-source licence or redistribution permission.
- Dataset terms, privacy and sensitive-data handling must be reviewed per dataset/version.
- Freemium services must be labelled honestly; no paid-tier availability is assumed.
- Do not mirror proprietary lessons, gated rooms, flags, answers or walkthroughs.
- Browser code execution must not be represented as unrestricted host execution.
- Real system access belongs in separately isolated, disposable infrastructure with quotas and egress controls.
- Offensive practice is restricted to owned or explicitly authorized environments.
- Merge only after typecheck, tests, build and CI pass; a commit is not a deployment.


### SQL Programming & Investigation Lab
- Added an isolated SQL.js browser workshop with a temporary in-memory SQLite-compatible database and five seeded fictional tables.
- Added eight progressive missions covering SELECT, WHERE, ORDER BY/LIMIT, GROUP BY/COUNT, JOIN, HAVING, CASE and evidence-integrity review.
- Added an editable query surface, live tabular results, hints, resettable database, sandboxed iframe, restrictive content policy and execution timeout.
- Connected the SQL pathway and Academy navigation to the hands-on lab. The environment does not connect to production databases or expose user accounts.


---

# CyberBreach Phases 501–600 — Expert Research & Hardcore Cyber Range

## Purpose
Move beyond tool familiarity into independent technical investigation. Expert learners must reason across multiple artifacts, understand underlying system behaviour, distinguish evidence from assumptions, validate findings safely and produce reproducible technical reports.

## 501–510 — Advanced web and API security
- 501 Multi-tenant authorization invariants and object graphs
- 502 URL, HTTP and content-parser differential analysis
- 503 OAuth 2.0 / OIDC trust boundaries and token validation
- 504 GraphQL schema, resolver authorization and data exposure review
- 505 Race-condition and transaction-ordering simulations
- 506 Request desynchronization concepts using offline protocol traces
- 507 Deserialization risk analysis with inert toy formats
- 508 Browser isolation, origin policy and cross-context trust
- 509 API fuzzing methodology against local toy parsers
- 510 Project: evidence-led application security assessment

## 511–520 — Reverse engineering and program analysis
- 511 ELF and PE structures, sections, imports and symbols
- 512 Assembly, calling conventions and stack frames
- 513 Static control-flow and data-flow reconstruction
- 514 Ghidra project setup, symbol labelling and annotations
- 515 Debugger fundamentals with intentionally benign toy programs
- 516 Compiler output, optimization and source-to-binary comparison
- 517 Patch-diff analysis and root-cause reconstruction
- 518 Safe dynamic analysis in disposable offline virtual machines
- 519 Introductory symbolic execution and constraint reasoning
- 520 Project: reverse-engineer a purpose-built educational binary

## 521–530 — Memory safety and binary hardening
- 521 Stack and heap layout models
- 522 Integer overflow, truncation and boundary validation
- 523 Buffer lifetime, ownership and use-after-free concepts
- 524 Format-string risk and safe formatting
- 525 ASLR, PIE, NX, stack canaries and RELRO
- 526 Sanitizers, compiler diagnostics and static analysis
- 527 Fuzzing a local toy parser with strict resource limits
- 528 Crash classification and reproducibility
- 529 Patch a deliberately vulnerable teaching program
- 530 Project: secure binary parser with regression tests

## 531–540 — Cryptographic protocol research
- 531 Randomness, entropy and secure nonce generation
- 532 Authenticated encryption and nonce uniqueness
- 533 Key lifecycle, rotation and revocation
- 534 Signature verification and trust-chain validation
- 535 TLS handshake and certificate validation
- 536 Protocol state-machine analysis
- 537 Padding-oracle concepts through offline mathematical examples
- 538 Hash properties, collision limits and password storage
- 539 Post-quantum cryptography foundations
- 540 Project: cryptographic protocol review and remediation brief

## 541–550 — Enterprise identity and directory security
- 541 Active Directory architecture and trust relationships
- 542 Kerberos tickets and authentication flow analysis
- 543 Directory ACLs and delegated permissions
- 544 Group Policy security and configuration drift
- 545 Certificate services and template-risk review
- 546 Privileged identity and service-account governance
- 547 Identity attack-path graph analysis in a toy directory
- 548 Tiered administration and lateral-movement prevention
- 549 Detection and audit coverage for identity abuse simulations
- 550 Project: isolated enterprise identity assessment

## 551–560 — Cloud-native and Kubernetes security
- 551 Cloud IAM trust and permission boundaries
- 552 Workload identity and short-lived credentials
- 553 Object storage policy and public exposure review
- 554 Kubernetes RBAC and service-account scope
- 555 Pod security, namespaces and network policy
- 556 Container image provenance and minimal runtime design
- 557 Secrets management and rotation
- 558 Admission controls and deployment policy
- 559 Cloud audit correlation and incident reconstruction
- 560 Project: isolated cloud-native attack-path review

## 561–570 — Advanced DFIR and malware research
- 561 Memory acquisition concepts and evidence integrity
- 562 Process trees, handles, modules and volatile artifacts
- 563 Windows event correlation and endpoint timelines
- 564 Linux audit, journal and persistence-artifact review
- 565 File-format and metadata triage
- 566 Static malware analysis using inert samples and reports
- 567 YARA rule design and false-positive evaluation
- 568 Sandbox report interpretation and behavioural clustering
- 569 Evidence provenance, uncertainty and forensic reporting
- 570 Project: multi-source incident reconstruction

## 571–580 — Vulnerability research and exploitability assessment
- 571 Read source code to identify trust and memory boundaries
- 572 Compare vulnerable and patched code
- 573 Design bounded fuzzing harnesses for toy inputs
- 574 Minimize and reproduce crashes
- 575 Identify root cause and affected components
- 576 Evaluate mitigations and realistic impact
- 577 Build regression tests and verify fixes
- 578 Map findings to CWE and CVE conventions
- 579 Prepare responsible disclosure and coordinated remediation
- 580 Project: reproducible vulnerability research report

## 581–590 — Advanced detection and purple-team engineering
- 581 Translate behaviour hypotheses into telemetry requirements
- 582 Build high-fidelity Sigma detections
- 583 Correlate endpoint, identity, network and cloud events
- 584 Evaluate detection coverage and blind spots
- 585 Measure false positives and detection latency
- 586 Design safe adversary-emulation test cases
- 587 Validate controls and response playbooks
- 588 Threat-informed defensive engineering with ATT&CK and D3FEND
- 589 Run a purple-team evidence review
- 590 Project: measurable detection engineering programme

## 591–600 — Expert multi-domain capstone
- 591 Scope an isolated multi-system cyber range and define rules of engagement
- 592 Map assets, identities, trust relationships and attack surfaces
- 593 Investigate a multi-stage synthetic incident
- 594 Correlate web, identity, endpoint, network and cloud evidence
- 595 Reconstruct the technical root cause and alternative hypotheses
- 596 Validate vulnerabilities only in the supplied disposable targets
- 597 Develop detection, containment and recovery improvements
- 598 Produce reproducible evidence, scripts, tests and technical report
- 599 Complete peer review, limitations review and defensive handover
- 600 Final expert assessment: solve, explain, reproduce, remediate and defend

## Expert-range quality gates
- Advanced CTF answers and walkthroughs stay server-side; public challenge prompts never contain flags or solution material.
- Every exploit-development concept uses purpose-built toy programs or explicitly isolated disposable targets.
- No live third-party scanning, credential theft, persistence, destructive payloads or malware deployment.
- Binary and malware research uses inert educational artifacts, static evidence or isolated offline virtual machines.
- Every advanced finding requires evidence, reproducibility, impact reasoning, limitations and remediation.
- Draft challenges remain unpublished until independent review, private answer provisioning and scoring tests pass.
- The roadmap describes planned work; it does not imply that all 100 milestones are implemented.


---

# Phase 501–550 — Detailed curriculum and interactive implementation

The Academy includes an interactive local-only mission set for all 50 phases. Each mission provides synthetic evidence, a multiple-choice decision, immediate reasoning feedback and a defensive remediation principle. Answers and review progress remain in page state and are not represented as synced account progress.

## 501–510 — Advanced Web & API Security
- 501 Object-level authorization graphs and tenant invariants
- 502 HTTP parser disagreement and message-framing consistency
- 503 OAuth audience, issuer, expiry, signature and scope validation
- 504 GraphQL nested resolver and object-edge authorization
- 505 Race conditions, atomic updates, transaction isolation and idempotency
- 506 Safe deserialisation, strict schemas and type allowlists
- 507 Browser origin tuple, CSP, cookies and cross-context messaging
- 508 Bounded fuzzing of a local parser with reproducible crash cases
- 509 Upload validation, archive expansion quotas and isolated processing
- 510 Evidence-led application security reporting and impact limitations

## 511–520 — Reverse Engineering & Program Analysis
- 511 ELF sections, program headers, load segments and interpreter metadata
- 512 Calling conventions, argument registers and return-value interpretation
- 513 Conditional branches, basic blocks and control-flow graphs
- 514 Symbol tables, nm-style output and tool-specific notation
- 515 Debugger state, instruction pointers and register snapshots
- 516 Compiler optimisation and source-to-binary semantic comparison
- 517 Patch-diff analysis and security root-cause identification
- 518 Safe dynamic analysis in disposable offline virtual machines
- 519 Symbolic execution and path-constraint reasoning
- 520 Reproducible reverse-engineering evidence packs

## 521–530 — Memory Safety & Binary Hardening
- 521 Stack/heap storage and object lifetime
- 522 Checked arithmetic and integer-overflow prevention
- 523 Ownership, aliasing and use-after-free diagnosis
- 524 Format-string safety and structured logging
- 525 PIE, NX, stack protectors and RELRO: purpose and limitations
- 526 AddressSanitizer and runtime memory-error detection
- 527 Bounded fuzz harnesses, timeouts and isolation
- 528 Crash triage, input minimisation and reproducibility
- 529 Source/destination bounds and safe memory operations
- 530 Boundary-focused regression testing and secure parser remediation

## 531–540 — Cryptographic Protocol Research
- 531 Cryptographically secure randomness and entropy sources
- 532 Authenticated-encryption nonce uniqueness per key
- 533 Key compromise, revocation, rotation and exposure-window analysis
- 534 Signature verification, PKI trust and signing-time evidence
- 535 TLS certificate chain and hostname validation
- 536 Protocol state machines and invalid transition rejection
- 537 Decryption-oracle risks and authenticated failure handling
- 538 Password hashing, unique salts and calibrated work factors
- 539 Post-quantum migration inventory and cryptographic agility
- 540 Cryptographic audit reporting with evidence and scope limitations

## 541–550 — Enterprise Identity & Directory Security
- 541 Directory trust graphs and transitive privilege paths
- 542 Kerberos TGT and service-ticket lifecycle concepts
- 543 Directory ACLs and privileged group delegation
- 544 Group Policy drift and effective configuration review
- 545 Certificate template enrollment and subject-control risk
- 546 Service-account inventory, rotation and least-privilege migration
- 547 Identity attack-path prioritisation by impact and control gaps
- 548 Tiered administration and privileged credential isolation
- 549 Identity telemetry correlation and privileged-change detections
- 550 Enterprise identity assessment and authorised validation planning

## Phase 501–550 completion gates
- 50 interactive synthetic-evidence missions are available at /academy/phases-501-550.
- Every mission includes a reasoning explanation and a defensive control.
- Answer selection and review progress are local page state; no account-sync claim is made.
- Exercises do not connect to real services, scan networks, execute payloads or process untrusted binaries.
- Professional completion requires a written workstream assessment, evidence references, assumptions, confidence, limitations and testable remediation.



# Phase 551–700 — Hardcore open-source expert curriculum

## 551–560 — Cloud-Native & Kubernetes Security
- Cluster attack-surface inventory; RBAC privilege graph; workload identity; pod security context; network segmentation; admission policy; secrets lifecycle; ingress trust; Falco runtime triage; cluster hardening verification.
- Open source: Kubernetes documentation, kube-bench, Falco, Kyverno.

## 561–570 — Advanced DFIR & Memory Forensics
- Memory provenance; process trees; modules and handles; network artefacts; credential-access evidence; filesystem timelines; deleted artefacts; cross-source correlation; anti-forensic hypothesis testing; forensic case report.
- Open source: Volatility 3, Autopsy, Timesketch, Plaso.

## 571–580 — Malware & Threat Research
- Sample provenance; PE/ELF structure; imports and capabilities; strings/resources; YARA authoring; ATT&CK mapping; sandbox report interpretation; persistence evidence; detection tuning; intelligence brief.
- Open source: YARA, capa, REMnux, MITRE ATT&CK.

## 581–590 — Vulnerability Research & Advanced Fuzzing
- Input grammar; coverage baseline; parser boundaries; structured mutation; crash minimisation; sanitizer root cause; integer/allocation edge cases; patch/regression proof; harness reliability; responsible research report.
- Open source: AFL++, libFuzzer, OSS-Fuzz, AddressSanitizer.

## 591–600 — Detection Engineering & Purple-Team Validation
- Telemetry quality; ATT&CK mapping; Sigma authoring; edge-case tests; false-positive tuning; correlation; triage; authorised atomic tests; coverage analysis; validation report.
- Open source: SigmaHQ, Atomic Red Team, ATT&CK, Hayabusa.

## 601–610 — Cloud Identity, Zero Trust & SaaS Security
- Principal inventory; cross-account trust; federation claims; workload identity; conditional access; SaaS audit; secret rotation; zero-trust policy; posture prioritisation; identity architecture assurance.
- Open source: OPA, Cloud Custodian, Prowler, SPIFFE/SPIRE.

## 611–620 — DevSecOps & Software Supply-Chain Security
- Supply-chain threat model; SBOM; dependency risk; CI permissions; untrusted contributions; provenance; artifact signing; container scanning; release promotion; pipeline assurance.
- Open source: Sigstore, Syft, Grype, SLSA.

## 621–630 — Network Telemetry & Advanced Threat Hunting
- PCAP provenance; DNS hypotheses; TLS metadata; beaconing analysis; lateral-movement correlation; Zeek scripting; Suricata validation; evasion limitations; timeline reconstruction; hunt report.
- Open source: Zeek, Suricata, Arkime, Malcolm.

## 631–640 — Windows Enterprise IR & Endpoint Forensics
- Evidence acquisition; logon timelines; process lineage; services/tasks; PowerShell reconstruction; registry artefacts; EDR/log reconciliation; containment; recovery validation; incident report.
- Open source: Velociraptor, Hayabusa, Chainsaw, Sysmon.

## 641–650 — Linux, Container & Host Forensics
- Host evidence; auth/sudo timeline; process/service review; cron/systemd; image provenance; capability/mount review; audit correlation; host-container timeline; rebuild decisions; forensic report.
- Open source: Velociraptor, osquery, Falco, Trivy.

## 651–660 — Secure Software Engineering & Code Audit
- Threat modelling; data flows; authorization tests; validation/encoding; secrets; business logic; static analysis; test coverage; patch verification; secure code review portfolio.
- Open source: OWASP WSTG, Juice Shop, crAPI, Semgrep.

## 661–670 — Applied Cryptography & Protocol Assurance
- Crypto inventory; nonce/IV audit; key custody; certificate validation; protocol state; downgrade review; API misuse; test vectors; post-quantum migration; assurance dossier.
- Open source: OpenSSL, Project Wycheproof, Open Quantum Safe, pyca/cryptography.

## 671–680 — OT, IoT & Embedded Systems Defence
- OT asset/safety inventory; firmware provenance; filesystem analysis; secure boot; signed updates; IoT identity; segmentation; telemetry; tabletop response; architecture assessment.
- Open source: OWASP IoT, Zephyr, EMBA, CISA ICS resources.

## 681–690 — Threat Intelligence & Adversary Emulation
- Intelligence requirements; source confidence; indicator lifecycle; ATT&CK chains; campaign hypotheses; CTI platform; benign emulation; detection validation; control mapping; intelligence brief.
- Open source: ATT&CK, MISP, OpenCTI, Atomic Red Team.

## 691–700 — Expert Multi-Domain Capstone
- Scope charter; integrated asset/trust model; cloud and identity assessment; application and supply-chain review; cross-domain forensics; threat hunt; risk register; technical dossier; executive briefing; final peer defence.
- Open source: NIST CSF, CIS Controls, OWASP SAMM, ATT&CK.

## Phase 551–700 implementation gates
- 150 searchable and navigable mission entries across 15 workstreams.
- Every workstream contains a lab setup statement, five-stage guide, four public open-source learning references, extension work and a professional submission specification.
- Learners can keep research notes and mark missions reviewed; progress is page-local and not represented as account-synced.
- No challenge requires live third-party testing, real credentials, malware deployment or disruption of operational systems.
- Expert rubric: scope discipline 10%, evidence and reproducibility 25%, reasoning 25%, remediation/detection 20%, validation 10%, communication 10%.



# Open public resource expansion and lab integration

## Curated public resource library
- Expanded the existing resource directory from 64 to 183 entries.
- Categories include web/API, mobile, identity/AD, DFIR, datasets, threat intelligence, cloud/Kubernetes, DevSecOps, fuzzing/reversing, cryptography, blockchain, IoT/OT, AI/LLM security, CTF, OSINT and programming.
- Each entry links to its original publisher or upstream project and identifies the source/maintainer and access model.
- Public access, open-source licensing and permission to redistribute are distinct. Users must verify the current licence, terms, dataset conditions, model terms and cloud costs upstream.

## Twelve upstream lab integration playbooks
1. OWASP Juice Shop — web application security
2. OWASP crAPI — API and microservices
3. GOAD — Active Directory identity
4. CloudGoat — AWS cloud security
5. Kubernetes Goat — Kubernetes security
6. Security Onion — network detection and SOC
7. Volatility 3 + MemLabs — memory forensics
8. Ghidra + Crackmes — reverse engineering
9. AFL++ — bounded local fuzzing
10. OWASP IoTGoat — firmware and IoT
11. Damn Vulnerable DeFi — smart contract security
12. DVAP — LLM/RAG/MCP security

Each playbook contains requirements, deployment preparation, four original CyberBreach mission briefs, evidence standards, expert extensions and a safety/licence/cost note. These playbooks point to upstream projects and do not copy third-party source, proprietary answers or paid walkthroughs.

## Resource integration policy
- Prefer original publishers, official documentation and upstream GitHub repositories.
- Pin versions/commits for reproducible lab builds and re-check status before use.
- Classify each resource as open-source, free public access, free tier/freemium, or research dataset; never imply that "free to access" means open-source.
- Do not mirror code, datasets or course content unless the licence explicitly permits it.
- Treat intentionally vulnerable labs as local/isolated only; require explicit authorisation for any cloud or network exercise.
- This catalogue is curated, not exhaustive. The public cybersecurity ecosystem is too large and changes too quickly to truthfully claim every resource has been implemented.



## Integrated Open Cybersecurity Ecosystem
- Surfaced the existing Open Resource Integration Hub and Open Resource & Challenge Forge as a single Academy destination at /academy/open-ecosystem.
- Integrates 25 source-attributed resource entries in the integration hub plus 41 typed resources in the challenge engine, 21 evidence-led dataset case definitions and 11 specialist learning tracks. The separate library contains 183 curated entries; entries may overlap, so these are catalogue counts, not unique-resource totals.
- Resource entries include access class, source URL, attribution, licence/terms note and intended CyberBreach use. Dataset cases include investigation tasks, deliverables and scored submissions.
- Adds original companion tasks over public-source datasets; no upstream dataset or proprietary challenge solution is mirrored.
- Existing separate resource directory now contains 183 curated entries, and 12 upstream lab deployment playbooks are available under /academy/open-lab-playbooks.



## Practical execution and evidence infrastructure expansion
- Docker Lab Factory at /academy/docker-lab-factory generates inspectable Docker Compose files for OWASP Juice Shop, WebGoat and DVWA. Published service ports bind to 127.0.0.1. The learner must run Docker commands manually; the web application does not control the host daemon.
- Python Security Automation Studio at /academy/python-automation-studio distributes four original Python 3 standard-library utilities: classic Ethernet PCAP metadata triage, JSONL timeline normalisation with secret-field redaction, offline exact IOC matching and CycloneDX/SPDX package inventory.
- Offline Python test suite validates the utilities using synthetic fixtures; GitHub Actions installs Python 3.12 and runs unittest discovery.
- Evidence Pack Vault at /academy/evidence-pack-vault includes five synthetic multi-domain investigations: authentication, web access, cloud identity audit, Windows process lineage and software inventory.
- Dataset manifest documents fictional provenance, reserved IP/domain use, evidence handling and limitations. No real telemetry, customer data, malware or live threat indicators are included.
- The browser Python runtime remains distinct from downloadable local tools: it cannot access learner files, raw sockets or system processes.



## Executable lab and evidence infrastructure
- Docker Lab Factory route: /academy/docker-lab-factory. Generates inspectable Compose files for OWASP Juice Shop, WebGoat and DVWA; binds published ports to 127.0.0.1; uses an internal-only Compose network, memory/process limits and no-new-privileges. The learner runs commands manually; the web application never controls the Docker daemon.
- Python Security Automation Studio route: /academy/python-automation-studio. Five original Python 3 standard-library tools: PCAP/PCAPNG metadata triage, JSONL UTC timeline with recursive secret-field redaction, exact offline IPv4/IPv6 IOC matching, CycloneDX/SPDX package inventory including nested CycloneDX components, and vulnerability prioritisation using CVSS/EPSS/KEV/asset context.
- Evidence Pack Vault route: /academy/evidence-pack-vault. Five synthetic investigations across identity, web access, cloud audit, endpoint process lineage and software supply chain. Downloadable artefacts and investigation tasks are provided.
- Python 3.12 unittest suite covers event sorting and recursive redaction, offline IOC matching, SBOM inventory, PCAP metadata parsing and explicit PCAPNG rejection. CI runs the suite.
- All data files are fictional. IPs use documentation ranges, domains use .example; no live indicators, credentials, customer records or external telemetry are included.
- The downloadable Python utilities run on the learner's local machine against files they supply; the browser-based WebAssembly Python editor remains sandboxed and does not access host files or sockets.



## Detection engineering format integration
- Added Detection Rule Studio at /academy/detection-rule-studio with five original experimental Sigma detections and two original benign YARA marker rules.
- Sigma coverage: encoded PowerShell command invocation, rundll32 user-writable path, Windows service installation, sensitive web configuration path requests and AWS S3 policy/ACL modification attempts.
- YARA examples match only the included harmless CyberBreach text fixtures; they are not malware signatures.
- Added upstream Sigma CLI and YARA validation links, field-mapping guidance, false-positive considerations, rule lifecycle guidance and source attribution.
- Rules are experimental and require environment-specific schema mapping, validation and human review before deployment.



## Vulnerability management and prioritisation
- Added offline vulnerability triage utility at /lab-kits/vuln_triage.py. It accepts a normalised CSV export and combines CVSS, EPSS, known-exploited status, asset criticality and internet exposure into a transparent weighted prioritisation heuristic.
- Added synthetic findings file sample_vuln_findings.csv using SYNTH-CVE identifiers; no actual CVE records are represented.
- Added the sixth Evidence Pack Vault investigation for vulnerability exposure prioritisation.
- Learners are directed to original data publishers for current real-world information: NVD, CISA Known Exploited Vulnerabilities (KEV) catalogue and FIRST EPSS. Source timestamps, data licensing, asset context and patch status must be preserved.
- The heuristic is a triage aid only. It is not an exploitability calculation, compliance result or substitute for analyst judgement.



## PCAPNG and expanded offline triage
- Extended the PCAP metadata parser to support classic PCAP and PCAPNG with section byte-order handling, interface descriptions, enhanced packet blocks and simple packet blocks.
- Continues to analyse Ethernet IPv4/IPv6 TCP/UDP metadata only; non-Ethernet link types are skipped and packet payloads are not exported.
- CI creates a synthetic PCAPNG section/interface/enhanced-packet fixture and validates protocol and endpoint extraction.
- Added vulnerability triage as a fifth offline Python utility; Evidence Pack Vault now has six domains including vulnerability prioritisation.



## STIX threat intelligence practice
- Added sixth offline Python utility stix_triage.py for local STIX 2.1 bundle inspection: indicator patterns, validity window, expiry as-of date, confidence, creator identity and relationship references.
- Added a synthetic STIX bundle with two indicators, one synthetic malware object and one relationship. Indicators use documentation IP ranges and .example domains; no live feeds or external enrichment are queried.
- Added the seventh Evidence Pack Vault scenario for threat intelligence correlation, expiry and source reliability.
- STIX parsing is an inventory aid only; validate bundle semantics, source confidence, sharing terms and current relevance before operational use.



## Adaptive Open-Source Toolchain Forge
- New /academy/toolchain-forge experience lets learners choose one of nine job-aligned disciplines: SOC/incident response, network detection, AppSec, DFIR, threat intelligence/OSINT, cloud/Kubernetes, malware/reverse engineering, DevSecOps/supply chain and CTF engineering.
- Three progression modes (new to this, practitioner, experienced) generate different missions rather than showing the same lesson to every learner.
- Hardware-aware filtering distinguishes starter, standard and workstation-class toolchains; it warns that the tiers are planning hints and points to official upstream requirements.
- Includes 50 official open-source tool references with source and documentation links, staged mission sets, six-step build/evidence checklist, safety boundaries and a portfolio capstone for each discipline.
- The forge is a guided planner, not an installer. Learners retain control over downloads, licences, deployments, credentials, cloud spend and teardown.



## Expanded open-source lab deployment catalogue
- Increased detailed upstream lab playbooks from 12 to 20. New integrations: Wazuh SIEM/XDR, MISP, Velociraptor, OWASP ZAP, Semgrep/Gitleaks/Trivy, Prowler, CTFd, and Falco/Kyverno.
- Each playbook includes upstream source and licence caveats, cost/hardware notes, setup sequence, four original missions, evidence requirements, expert extensions and safety boundaries.
- The playbook library is linked to the adaptive Toolchain Forge so learners can move from a role-based blueprint into a detailed deployment workflow.



## Beginner Foundations Arcade
- Added /ctf/foundations-arcade: twelve short, interactive, no-account missions across Linux, networking, web security, SOC/forensics and Python.
- Each mission includes a fictional scenario, multiple-choice decision, optional hint, explanatory feedback, retry and an expert extension that deepens the same concept.
- Practice score is session-only and clearly separate from competitive CTF points or certification. The CTF Arena and Academy both link to the Arcade.
