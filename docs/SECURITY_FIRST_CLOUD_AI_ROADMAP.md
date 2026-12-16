# CyberBreach Security-First and Specialist Expansion Roadmap

## Release gate: secure the platform before adding exposed attack surface

This roadmap separates (A) security controls for CyberBreach itself from (B) the cybersecurity disciplines taught by CyberBreach. The first track is a release gate. New hosted cyber ranges, AI agents, cloud credentials, uploads and multi-tenant services must not be deployed until the relevant controls are implemented and tested.

## A. CyberBreach platform security workstreams

### 1. Web application security
- Threat-model public pages, authenticated pages, admin functions, browser storage, OAuth, file uploads, challenge submissions, team workflows and integration surfaces.
- Establish enforced CSP after Report-Only telemetry; remove unsafe inline script/eval where possible, use nonce/hash-based script policy, strict connect-src and explicit third-party allowlists.
- Add CSRF protections for any cookie-authenticated state-changing endpoints; validate Origin/Referer as a supplementary control, not as the sole control.
- Validate all server-side inputs, schemas, content types, payload sizes and output encoding; use parameterised database access.
- Add safe error handling, security event logging, abuse throttles and account/session lifecycle tests.
- Verify dependency provenance, lockfile integrity, SBOM generation and patch SLAs.

### 2. Identity, authentication and authorisation
- Define a route/API authorisation matrix for anonymous, learner, mentor, team leader, analyst, workspace admin and platform admin.
- Enforce permissions in trusted server/database functions, never just in React route visibility.
- Test horizontal and vertical privilege escalation, IDOR/BOLA, tenant boundary escapes, role mutation and stale membership.
- Require MFA for privileged accounts; establish recovery, session revocation, password policy and suspicious-login alerts.
- Review every SECURITY DEFINER function, fixed search_path, EXECUTE grants, ownership and row-level security policy.

### 3. Data protection and privacy
- Classify account, challenge, telemetry, evidence, AI prompt, model output, billing and audit data.
- Define retention/deletion, export, backup restore, encryption, key rotation and breach-response procedures.
- Prevent secrets and personal data from entering logs, prompts, browser storage, public bundles or demo fixtures.
- Test backup restoration and account deletion against actual production data in a controlled environment.

### 4. Secure software supply chain and CI/CD
- Add Git-history secret scanning (Gitleaks or equivalent), push protection and secret rotation playbooks.
- Add CodeQL/Semgrep SAST, dependency/SCA, licence review, container image scanning, IaC scanning and SBOM attestation.
- Pin third-party GitHub Actions to reviewed immutable commit SHAs; restrict workflow token permissions and use protected environments for releases.
- Require PR review, branch protection, required CI checks, signed releases and rollback rehearsals.
- Separate preview/staging/production credentials; use short-lived workload identity where supported.

### 5. Cloud, container and cyber-range isolation
- Create separate accounts/projects for dev, staging, production and learner labs.
- Use least-privilege IAM, private control planes, private subnets, egress allowlists, secrets managers and budget/quota enforcement.
- Run every learner environment in a disposable isolated project/VM/container with CPU, memory, disk, time and network limits.
- Deny access to cloud metadata endpoints, host sockets, host mounts, control-plane credentials and other learners' environments.
- Add lifecycle leases, automatic cleanup, abuse monitoring, image allowlists, signed images and auditable provisioning.
- Never execute arbitrary learner code in the web/API process or in a shared trusted host.

### 6. AI service security
- Treat prompts, retrieved documents, uploaded evidence, tool outputs and model responses as untrusted.
- Separate system policy from learner data; enforce tool permissions in code, not in prompts.
- Require explicit per-tool allowlists, typed schemas, least privilege, user confirmation for consequential actions and output validation.
- Defend against direct/indirect prompt injection, data exfiltration, insecure output handling, excessive agency, cross-tenant retrieval, poisoned RAG sources, model denial-of-service and supply-chain compromise.
- Add prompt/response redaction, retention controls, per-user and per-IP quotas, cost limits, model timeouts, circuit breakers and audit trails.
- Run a repeatable AI red-team suite before each model, prompt, retrieval or tool change.

## B. Specialist learning and lab tracks

Every track must have foundation → practitioner → advanced → research progression, upstream resources, synthetic datasets, a working local lab, graded evidence, a portfolio capstone and a clearly stated legal/safety scope.

### Cloud and platform security
1. AWS security engineering: IAM, Organizations, CloudTrail, Config, GuardDuty, Security Hub, KMS, S3, VPC, EKS and incident response.
2. Microsoft Azure security: Entra ID, RBAC, PIM, Defender for Cloud, Sentinel, Key Vault, NSG, Storage, AKS and tenant defence.
3. Google Cloud security: IAM, org policies, audit logs, SCC, KMS, VPC Service Controls, GKE and workload identity.
4. Multi-cloud architecture: identity federation, landing zones, policy-as-code, secrets, network segmentation, backup and disaster recovery.
5. Kubernetes/container defence: cluster hardening, admission control, runtime detection, image provenance, service mesh, network policy and supply-chain security.
6. Serverless security: event triggers, function identity, secrets, API gateways, SSRF/metadata protection, queues and observability.
7. Infrastructure-as-Code security: Terraform/OpenTofu, Checkov, Trivy config, tfsec alternatives, drift detection, policy tests and secure state handling.
8. Cloud DFIR and threat hunting: control-plane audit trails, identity abuse, storage exposure, persistence hypotheses and evidence preservation.

### AI, LLM and agent security
9. AI/ML foundations for security practitioners: model lifecycle, training/inference, embeddings, datasets, evaluation, GPU/runtime and privacy.
10. OWASP Top 10 for LLM Applications: prompt injection, sensitive information disclosure, supply-chain risks, data/model poisoning, improper output handling, excessive agency, system prompt leakage, vector/embedding weaknesses, misinformation and unbounded consumption.
11. RAG security: document trust, tenant-aware retrieval, ACL propagation, chunk poisoning, retrieval evaluation, source attribution and data deletion.
12. Agent and tool security: function calling, MCP servers, tool schema validation, confused deputy, delegated authority, approval gates and auditability.
13. AI red teaming: direct/indirect prompt injection, jailbreak resistance, refusal robustness, data exfiltration tests, tool misuse and adversarial evaluation in intentionally vulnerable local targets.
14. ML security: evasion, poisoning, model extraction, membership inference, inversion, backdoors, adversarial robustness and secure evaluation.
15. AI supply-chain security: model cards, dataset lineage, model registries, weight integrity, dependency scanning, signed artefacts and reproducible builds.
16. AI privacy and governance: PII leakage, minimisation, retention, consent, provenance, bias evaluation, human oversight and incident response.
17. Secure AI operations: model gateway, rate limits, quotas, caching, abuse detection, observability, fallback, rollback and cost controls.

### Additional specialist branches
18. Mobile application security: Android/iOS architecture, MASVS/MSTG, storage, auth, API, reverse engineering and privacy.
19. IoT and embedded security: firmware analysis, secure boot, OTA updates, hardware interfaces, SBOM, device identity and network segmentation.
20. OT/ICS security: Purdue model, passive monitoring, industrial protocols, safety constraints, asset inventory and incident response in simulation only.
21. Wireless security: Wi-Fi protocol fundamentals, WPA enterprise, rogue AP detection, Bluetooth/BLE security and RF evidence analysis.
22. Blockchain and smart-contract security: Solidity, static analysis, fuzzing, invariant testing, access control, oracle and bridge risk using local test chains.
23. Cryptography engineering: protocol design review, key management, PKI, TLS, post-quantum migration and misuse-resistant implementation.
24. Privacy engineering: threat modelling, data mapping, privacy-preserving analytics, differential privacy foundations and data lifecycle.
25. GRC and product security: threat modelling, secure design reviews, SDL, risk acceptance, control mapping, vendor assurance and vulnerability disclosure.
26. Hardware and firmware assurance: boot chains, debug interfaces, side-channel concepts and secure update architecture.

## C. Suggested open-source learning and lab ecosystem

Use official upstream projects and verify current licensing and maintenance before integration:
- Cloud/IaC: LocalStack, OpenTofu, Terraform, Checkov, Trivy, Prowler, ScoutSuite, Cloud Custodian, kube-bench, kube-hunter (isolated labs only).
- Kubernetes/runtime: kind, Minikube, Falco, Kyverno, Kubescape, Cilium Tetragon.
- AI red teaming/evaluation: Microsoft PyRIT, garak, promptfoo, Giskard, Inspect AI, Adversarial Robustness Toolbox (ART), NeMo Guardrails, LLM Guard.
- AI/ML supply chain: MLflow, DVC, ModelScan, Fickling, Syft, Grype, Sigstore/cosign.
- Mobile/IoT/OT: MobSF, JADX, Frida (owned test apps), OWASP IoTGoat, FirmAE, Zeek and passive protocol datasets.
- Blockchain: Foundry, Slither, Echidna and local Anvil chains.
- Secure development: Semgrep, CodeQL, Gitleaks, ZAP, OWASP ASVS and MASVS.

No catalogue link alone counts as an integration. An integration is complete only when a learner can launch or use the tool in a documented safe environment, complete original exercises, export evidence and reset the environment.

## D. Acceptance gates
- Security review and threat model approved before deployment.
- All high/critical findings fixed or formally risk-accepted by an authorised owner with expiry.
- Cross-account and cross-role authorisation tests pass.
- Secret scan, SAST, SCA, IaC, container and SBOM checks pass.
- Isolation and egress tests prove one learner cannot reach another learner, the host, metadata services or production.
- AI red-team regression suite passes and tool permissions are enforced outside the model.
- Logs, alerts, backups, recovery, deletion and rollback are tested.
- Production release has a named owner, evidence, monitoring and rollback plan.
