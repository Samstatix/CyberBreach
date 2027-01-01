# Runtime provider acceptance contract

No provider is approved by this document. Do not enable learner access until independent integration tests pass.

| Operation | Required behavior |
|---|---|
| ensure | Idempotently provision an approved digest for one session; reject stale fencing epochs. |
| verify | Independently inspect actual isolation, network policy and resource limits; fail closed. |
| revokeAndDestroy | Revoke access, establish a durable tombstone against stale provisioning, remove all session resources. |
| verifyAbsent | Confirm absence of workloads, routes, credentials and volumes from authoritative inventory. |

The worker's fence must be a monotonic per-session epoch, not merely a random job lease token. Provision and cleanup must share this epoch. A stale worker must not recreate resources after cleanup. The current SQL queue does not yet implement this cross-job fencing contract.

Initial provider evaluation: disposable VM or microVM, deny-by-default networking, no host mounts, no privileged workload, bounded CPU/memory/storage, authenticated browser gateway. No public shell or provider credentials exposed.

Acceptance tests: concurrent provision and cancellation; stale lease after cleanup; provider crash after resource creation; duplicate jobs; failed network validation; cross-user access; expired sessions; orphan reconciliation; quota retention after failed teardown. Verify against actual infrastructure, not mocks alone.

Initial content: fictional SOC evidence workstation, read-only evidence and approved analysis tools. No external targets.
