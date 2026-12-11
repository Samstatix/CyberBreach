# Phase 723 — Container and Kubernetes Security

## Objective

Expand cloud-native security education with public Kubernetes hardening guidance, an intentionally vulnerable local cluster and tools for benchmark validation, policy enforcement and runtime monitoring.

## Public knowledge and training resources

- **NSA/CISA Kubernetes Hardening Guidance v1.2** — joint guidance covering control-plane and workload hardening, least privilege, network separation, authentication, logging and monitoring.
- **Kubernetes Official Security Checklist** — baseline cluster security guidance.
- **Kubernetes Application Security Checklist** — workload, service-account, security-context, network-policy and runtime guidance.
- **Kubernetes Goat** — intentionally vulnerable Kubernetes training environment.

## Open-source tools added

- **kube-bench** — CIS Kubernetes Benchmark checks.
- **kube-hunter** — Kubernetes security tests with passive and active modes.
- **Kyverno** — Kubernetes-native policy engine.
- **Tetragon** — eBPF-based runtime observability and enforcement.
- **kubeaudit** — manifest and cluster configuration audit.

Trivy was already in the toolbox and is reused in the learning pathway.

## Learning pathway

**Harden and monitor a Kubernetes cluster** covers:
- Local kind/minikube lab setup.
- Version and scope recording.
- NSA/CISA and official Kubernetes guidance.
- Image and manifest scanning.
- CIS benchmark results and distribution-specific exceptions.
- Kyverno audit-mode policy testing and enforcement.
- Tetragon runtime event observation.
- Optional kube-hunter tests scoped to the disposable lab.
- Before/after evidence, exceptions and rollback.

## Dedicated category

Added Containers & Kubernetes to the public data library and open-source toolbox filters.

## Safety and reliability boundaries

- Kubernetes Goat is intentionally vulnerable and must never be deployed publicly or in production.
- Use a local disposable cluster with no cloud credentials, secrets, production data or public ingress.
- kube-hunter active tests can generate traffic and must never be run against third-party clusters.
- Begin policy enforcement in audit mode; admission mistakes can cause outages.
- Runtime enforcement must be tested carefully and rolled back safely.
- Benchmark results depend on Kubernetes distribution and version; document exceptions and applicability.
- A local lab result does not certify a production cluster.

## Official references

- NSA/CISA Kubernetes Hardening Guidance: https://media.defense.gov/2022/Aug/29/2003066362/-1/-1/0/CTR_KUBERNETES_HARDENING_GUIDANCE_1.2_20220829.PDF
- Kubernetes Security Checklist: https://kubernetes.io/docs/concepts/security/security-checklist/
- Kubernetes Application Security Checklist: https://kubernetes.io/docs/concepts/security/application-security-checklist/
- Kubernetes Goat: https://github.com/madhuakula/kubernetes-goat
- kube-bench: https://github.com/aquasecurity/kube-bench
- kube-hunter: https://github.com/aquasecurity/kube-hunter
- Kyverno: https://kyverno.io/docs/
- Tetragon: https://tetragon.io/docs/
- kubeaudit: https://github.com/Shopify/kubeaudit
- Trivy Kubernetes scanning: https://github.com/aquasecurity/trivy

## Verification

Regression tests cover the new resources, tools, category and Kubernetes hardening pathway. CI and security assurance workflows include this branch.
