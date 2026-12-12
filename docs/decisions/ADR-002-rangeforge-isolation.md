# ADR-002 — RangeForge isolation boundary and session lifecycle

- **Status:** Proposed for review; no production worker infrastructure is approved.
- **Date:** 2026-12-13
- **Decision owner:** CyberBreach maintainers

## Context

The current product architecture explicitly limits browser labs to synthetic evidence and allow-listed simulated commands. They are not real shells. The external-lab portal is a launch-link mechanism and does not provision a session.

RangeForge is intended to add real, disposable environments. Executing learner-controlled workloads creates a materially different threat surface from the existing static web application. The worker plane must therefore be separated from the frontend, Supabase Edge Functions and production data plane.

## Options considered

| Option | Isolation properties | Operational trade-offs | MVP position |
|---|---|---|---|
| MicroVM per session (e.g. Firecracker/Kata-backed) | Strong kernel boundary when correctly configured; dedicated guest kernel | More demanding host/kernel operations, image pipeline and networking | Preferred target for untrusted multi-tenant labs |
| Dedicated VM per session | Strong hypervisor boundary; clear blast radius | Higher startup and idle cost; slower provisioning | Acceptable conservative first hosted deployment |
| Hardened containers per session | Efficient and fast; shares host kernel | Kernel escape risk remains; requires strict seccomp, namespaces, cgroups, LSM and network policy | Local synthetic proof-of-concept only; not accepted as production isolation by itself |
| Browser-only simulation | No arbitrary code execution; low operational risk | Cannot provide real operating-system experience | Retain as an accessible fallback and guided learning mode |

## Decision

1. Build and test the control-plane contract independently of any worker provider.
2. Keep the worker plane in a separate security boundary and separate deployment identity.
3. Prefer microVM isolation for untrusted multi-tenant execution. A dedicated-VM model is an acceptable initial hosted option if the microVM platform is not operationally supportable.
4. Use hardened containers only for a local synthetic proof-of-concept. Do not represent them as equivalent to a microVM boundary.
5. Do not provision paid cloud resources or activate public sessions without explicit owner approval and independent security review.

## Control-plane contract

- Authenticate the learner and derive ownership from the verified server-side identity.
- Check account status, template allow-list, concurrency quota and global capacity.
- Create an opaque session ID and persist a state transition before requesting worker provisioning.
- The browser receives only a short-lived, session-scoped connection capability; never worker credentials or provider identifiers.
- Worker commands are authenticated service-to-service calls. Browsers cannot call worker APIs.
- All mutations are ownership-checked and idempotent.
- Enforce maximum session duration, heartbeat timeout, CPU, memory, process count, disk, output and concurrency quotas server-side.
- Store audit metadata, not secrets, submitted flags, credentials or raw sensitive terminal output.

## Worker-plane requirements

- Non-root guest process and immutable/read-only base image.
- Ephemeral per-session writable disk and isolated virtual network.
- No host mounts, Docker socket, privileged mode, host PID/network namespace, cloud metadata route or production service route.
- Default-deny egress. The MVP uses no internet egress and synthetic targets only.
- Explicit allow-listed lab-to-lab connectivity where a scenario requires it.
- Per-session CPU, memory, PID, disk, bandwidth and wall-clock limits.
- Kill and teardown operations available to a separate operator identity.
- Teardown deletes the guest, writable disk, network attachments, temporary credentials and cached learner artifacts; cleanup is independently verified.
- Images are built from pinned, scanned inputs with an auditable provenance record.

## Session state machine

`queued → provisioning → ready → terminating → terminated`

Failure and expiry paths:
- `queued → failed`
- `provisioning → failed`
- `provisioning → terminating → terminated`
- `ready → expired → terminating → terminated`
- `ready → terminating → terminated`
- `terminating → failed` when cleanup cannot be confirmed; alert and quarantine the worker.

A failed cleanup must never be reported as a successful termination. Retrying termination must be idempotent.

The pure TypeScript contract lives in `apps/web/src/features/labs/rangeforge/sessionLifecycle.ts`. It is a state-machine model only; it does not provision or secure a worker.

## Threat model summary

| Threat | Primary controls | Required verification |
|---|---|---|
| Cross-tenant access | Opaque IDs, server-side owner checks, isolated guest/network/storage | Two-account adversarial isolation tests |
| Guest escape | Hypervisor boundary, minimal guest, patched host, no host mounts | Independent escape review and host hardening audit |
| SSRF / lateral movement | Default-deny egress, no metadata/production routes, network policy | Attempt access to private, link-local and control-plane ranges |
| Resource exhaustion | cgroups/VM quotas, timeouts, output caps, global admission control | CPU, memory, PID, disk and concurrency stress tests |
| Credential theft | Short-lived scoped capabilities, no secrets in images/logs | Secret scanning and token expiry/replay tests |
| Orphaned workloads | Lease expiry, worker reconciliation, idempotent teardown | Crash injection and resource inventory reconciliation |
| Malicious image/supply chain | Pinned base images, SBOM, scanning, signed provenance | Image admission policy and reproducible build checks |
| Control-plane compromise | Separate identity, least privilege, audit trail, emergency kill switch | Permission review and incident-response exercise |

## Acceptance gates before staging

- [ ] Control-plane API contract and authentication design reviewed.
- [ ] Worker network diagram proves no route to production data plane or public internet by default.
- [ ] Two-user tenant isolation tests pass.
- [ ] Resource and hard-time limits enforced outside guest control.
- [ ] Worker crash and partial-provision recovery tested.
- [ ] Teardown verifies guest, disk, network and credential deletion.
- [ ] Logs are checked for credentials, flags and personal data leakage.
- [ ] Cost model includes idle capacity, image storage, egress, telemetry and peak concurrency.
- [ ] Independent security review signs off on host and worker configuration.
- [ ] Owner explicitly approves any paid staging infrastructure.

## Consequences

This deliberately delays public hosted labs until the isolation model is proven. Browser simulations remain available in the meantime. The platform can build its session API, lifecycle logic, test harness and synthetic local proof without claiming production cyber-range capability.
