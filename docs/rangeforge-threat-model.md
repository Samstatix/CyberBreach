# RangeForge — threat model and trust boundaries

## System assets

1. Learner identity and account-owned session metadata.
2. Session connection capabilities and temporary credentials.
3. Worker host, guest VM/microVM, ephemeral disk and virtual network.
4. Challenge secrets, flags, walkthroughs and scoring services.
5. Production Supabase, application control plane and deployment credentials.
6. Audit events, resource telemetry and learner-generated artifacts.

## Trust boundaries

- **Browser ↔ application API:** untrusted client. Never trust owner IDs, template IDs, resource limits, state changes or claimed teardown.
- **Application API ↔ database:** authenticated server boundary. Derive identity from verified auth claims; apply RLS and narrowly scoped service functions.
- **Control plane ↔ worker manager:** privileged service-to-service boundary. Use mutually authenticated, short-lived credentials and a narrow command schema.
- **Worker manager ↔ guest:** hostile workload boundary. Treat all guest output, files, processes and network packets as untrusted.
- **Guest ↔ network:** default-deny boundary. No route to production services, host management, metadata services or arbitrary internet destinations.
- **Worker plane ↔ observability:** one-way, scrubbed telemetry boundary. Never export secrets, flags or raw learner credentials.

## Attacker profiles

- Malicious authenticated learner attempting cross-tenant access or host escape.
- Learner attempting to scan third-party networks or attack cloud metadata.
- Compromised challenge image or package dependency.
- Abusive client exhausting CPU, memory, storage, process slots or concurrency.
- Stolen or replayed session capability.
- Compromised worker or control-plane service identity.

## Abuse cases and required controls

| Abuse case | Required prevention / detection |
|---|---|
| Guess another learner's session ID | Server-side owner check on every read, connect, signal and terminate action; unguessable IDs are not authorization |
| Reuse expired session capability | Very short TTL, session binding, audience binding, revocation and replay detection |
| Escape guest to host | MicroVM boundary preferred; hardened host, minimal device model, no privileged mounts, rapid patching |
| Reach cloud metadata or internal APIs | Egress deny rules at host/network layer, not guest firewall alone |
| Scan public or third-party targets | No public egress in MVP; only synthetic targets on an isolated private lab network |
| Fork bomb / disk fill / output flood | Enforced PID, CPU, memory, disk, bandwidth, output and wall-clock limits |
| Hide after session expiry | Independent worker reconciler, lease expiry and inventory reconciliation |
| Poison base image | Pinned dependencies, SBOM, signature/provenance verification and image admission |
| Extract flags from CYRO | Do not include private answer keys or hidden flags in model context; separate learner-safe evidence from scoring service |
| Abuse teardown API to disrupt peers | Owner-bound authorization, idempotent per-session teardown and rate limiting |

## Security invariants

- The browser never receives worker manager credentials, host addresses or provider tokens.
- A learner can only inspect or control sessions owned by their authenticated identity.
- The guest cannot reach the host management interface, production database, cloud metadata or arbitrary internet.
- Session resource limits are enforced outside the guest.
- Session expiry is enforced by the control plane and worker manager, not by browser timers.
- A session is not marked terminated until the worker and ephemeral storage are independently confirmed absent.
- Failed cleanup creates an alert and quarantines capacity; it is not silently treated as success.
- No public hosted execution is enabled until independent security review and explicit owner approval.

## Local proof-of-concept boundary

The first proof may use a local isolated container runtime only with a synthetic target and no external network. It must not mount the host filesystem, Docker socket or credentials into the guest. It is a lifecycle and policy test harness, not proof that containers safely contain arbitrary hostile code. Production multi-tenant execution requires a reviewed VM/microVM isolation boundary.
