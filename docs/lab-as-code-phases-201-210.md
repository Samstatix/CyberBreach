# Phases 201–210 — Lab-as-Code and Range Blueprint Design

## Open-source references reviewed
- StratoCyberLab: https://github.com/stratosphereips/stratocyberlab — local Docker-based cyber range and exercises; upstream license/requirements must be reviewed.
- Orion Range: https://github.com/LelioCosta/orion-range — API-driven blueprint and reset concepts; core declares Apache-2.0, verify exact repository/version and component notices.
- CEI Labs Engine: https://github.com/stoptalkingishh/cei-labs-engine — Docker/Swarm, CTFd and per-team challenge instances; Apache-2.0 stated in repository.
- k8-labs: https://github.com/Auditware/k8-labs — isolated Kubernetes security exercises using nested clusters and microVM concepts; infrastructure has non-trivial hosting cost.
- ICDFA Cyber Range: https://github.com/icdfa/icdfa-cyber-range — Ubuntu VM deployment, CTF engine and explicit private-network safety guidance.
- Range42: https://range42.lu/ — Proxmox-backed range and scenario examples; confirm infrastructure and operating costs before adoption.

## Implemented
- Four range blueprint templates: Mini SOC, Web/API, Enterprise Identity and Kubernetes Detection.
- Resource estimation (vCPU, RAM, node count).
- Structural preflight checks for duplicate IDs, resource bounds, image pinning, required segmentation and oversized profiles.
- Explicit safety defaults: no public ingress, host networking, privileged containers, Docker socket mounts or automatic execution.
- Export a JSON blueprint for review and later adapter development.
- Learner acknowledgement required before export.

## Not implemented / intentionally deferred
- No actual Docker, Kubernetes, Proxmox or cloud provisioning.
- Image names are illustrative placeholders except explicitly named upstream training images; they are not guaranteed to exist or be vetted.
- No credentials, secrets, host mounts, or real user data in templates.
- No public exposure of deliberately vulnerable applications.
- No automated exploit execution.
- The current export is a CyberBreach schema, not a ready-to-run Compose or Kubernetes manifest.

## Next engineering steps
1. Replace placeholder images with maintained, reviewed upstream images and pin digests.
2. Add an adapter interface for Docker Compose, Proxmox and Kubernetes, with server-side policy enforcement.
3. Implement short-lived lab leases, per-user isolation, quotas, resource caps, cleanup and audit logs.
4. Add integration tests in a disposable CI runner before enabling any provisioning action.
