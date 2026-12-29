# CyberRange runtime foundation

Status: experimental policy modules only. No runtime is deployed.

## Trust boundaries
The frontend never supplies trusted identity, approval, image digest, quota count or isolation evidence. The API derives identity from verified authentication; the database atomically reserves quota and stores immutable template versions. The worker alone supplies runtime evidence after independent checks. Do not expose the worker or host socket to learners.

## Integration contract
- Request: authenticated user submits approved template ID; server assigns session ID and transactionally reserves capacity.
- Read/cancel: server enforces ownership; cancellation enters cleanup_pending.
- Worker: claims requests using durable leases and compare-and-set state changes. Provisioning must be idempotent and use deterministic resource labels.
- Validation: verify actual network isolation, resource limits and sandbox configuration before exposing a session.
- Cleanup: revoke access first; delete resources and verify absence before marking terminated. Failed cleanup stays pending and raises an operator alert.
- Reconciliation: periodically compare provider resources to durable sessions; quarantine unknown resources.
- Default: no external network access, no host mounts, no privileged workloads, no arbitrary image selection.

## Initial vertical slice
A synthetic SOC evidence workstation, with read-only fictional evidence and an approved browser-accessible analysis tool. No real target access. Integrate existing learning progress only after server-verified assessment is available.

## Release gates
Run node --test services/cyberrange/*.test.mjs, existing repository checks, transactional quota race tests, cross-owner API tests, provider isolation tests, expiration and crash recovery tests, and staging load tests. Policy unit tests alone cannot certify isolation.

Tracking: #235, #236, #237, #238, #239, #240, #241.

## Validation and release candidate
See [RELEASE_READINESS.md](RELEASE_READINESS.md) for blocking deployment gates.
The experimental SQL modules are not production Supabase migrations. A new validation workflow
runs the unit suite and disposable PostgreSQL integration checks. The worker supervisor is a
library requiring an explicitly supplied store, provider and telemetry sink; no service is started.
