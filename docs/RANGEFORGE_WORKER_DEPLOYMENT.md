# RangeForge worker and provider deployment boundary

## Current implementation status

CyberBreach now has a persistent RangeForge control plane, an authenticated learner session console, a service-role worker heartbeat, a leased job queue, a Supabase RPC worker port, and a provider adapter contract.

The control plane is deliberately disabled by default. The Deno provider tests use an in-memory fake provider. **No real VM, container, network namespace or cloud resource is provisioned by this code yet.**

## Worker lifecycle

1. The worker runs its provider health check.
2. It calls \`rangeforge_worker_heartbeat\` with \`ready=true\` only when the provider is healthy and its isolation prerequisites are satisfied. Heartbeats older than 90 seconds are treated as unavailable.
3. It claims jobs through \`rangeforge_claim_jobs\`.
4. For provisioning, it calls \`provisionOrFind\` using the session UUID as the provider idempotency key. A retry must find the same resource rather than create a duplicate.
5. Long provider operations renew the worker lease through \`rangeforge_renew_job_lease\`.
6. Successful provisioning reports the opaque provider reference through \`rangeforge_complete_job\`.
7. Failed provisioning must reconcile and verify absence by the stable session UUID before another provisioning attempt can be retried.
8. Termination is complete only when \`terminateAndVerify\` confirms that the resource is absent.

The shared worker module implements the RPC port, health-gated batch runner, lease renewal, job processing and provider interface. The in-memory Deno tests cover idempotency, partial-create recovery, failed cleanup, worker health gating and RPC mapping.

## Provider implementation requirements

A real adapter must meet all of the following before it can report healthy:

- Use a fixed, reviewed template/image allowlist. Never accept arbitrary learner-provided images, boot commands, host paths or provider API parameters.
- Give every session a stable provider-side label containing the CyberBreach session UUID.
- Isolate each learner environment from the host and other sessions. Prefer microVM isolation for untrusted workloads.
- Do not expose the host Docker socket, privileged host mounts, host credentials or unrestricted metadata services to a learner environment.
- Apply hard CPU, memory, disk, process and wall-clock limits.
- Default network ingress to deny. Restrict egress and prevent access to internal control-plane networks, cloud metadata endpoints and other tenants.
- Use ephemeral storage and verify destruction, not merely a successful stop request.
- Discover orphaned resources by session UUID even when the initial create call timed out before returning a provider reference.
- Make create, lookup, stop and delete operations idempotent.
- Keep provider credentials in the worker's secret store. Never return them to the browser or write them to session metadata.
- Emit structured operational logs without secrets, tokens or learner payloads.
- Provide a provider-side inventory/reconciliation job so resources can be found even if the worker database state is incomplete.

## Required worker configuration

The eventual worker service will need:

- \`SUPABASE_URL\`
- \`SUPABASE_SERVICE_ROLE_KEY\` (secret; never commit or expose to the browser)
- \`RANGEFORGE_WORKER_ID\` (stable UUID)
- \`RANGEFORGE_WORKER_NAME\`
- Provider-specific credentials and network configuration
- A reviewed template-to-image/resource-profile allowlist

The current repository does not contain provider credentials or a production adapter. Do not set the database's RangeForge enabled flag or enable a template until the worker is deployed and has passed an isolation and teardown review.

## Infrastructure decision still required

The adapter contract is provider-neutral, but a real implementation cannot be completed safely without selecting the runtime:

| Option | Strength | Main constraint |
|---|---|---|
| Firecracker microVMs on a dedicated KVM host | Strong VM boundary and control over the guest lifecycle | Requires a KVM-capable host and operational ownership |
| Cloud VMs with a microVM/KVM runtime | Managed infrastructure with a familiar control plane | Nested virtualization and network isolation support vary by provider |
| Per-session containers | Fastest and simplest to operate | Weaker isolation for hostile/untrusted workloads; needs a hardened sandbox runtime |
| External hosted-lab provider | Less infrastructure to maintain | Vendor APIs, cost, quotas and integration limits |

The final provider choice should be based on expected concurrent learners, monthly budget, geographic region, required lab operating systems and who will operate the infrastructure.
