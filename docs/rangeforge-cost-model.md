# RangeForge MVP cost model

No cloud provider or instance price is assumed here. This model is a decision worksheet, not a price quote.

## Variables

- `N`: peak concurrent sessions.
- `m`: average active minutes per session per day.
- `d`: operating days per month.
- `c`: compute cost per worker-minute at the chosen isolation size.
- `s`: storage cost per GB-month.
- `g`: egress cost per GB (target is zero public egress for MVP).
- `i`: average ephemeral image/storage GB per active session.
- `h`: always-on control-plane and worker-manager monthly cost.
- `o`: observability and log retention monthly cost.

## Monthly estimate

`Monthly = (N × m × d × c) + (N × i × s) + (egress_GB × g) + h + o`

This excludes engineering, support, security review, backups and taxes; add them before any launch decision.

## Required scenarios

| Scenario | Peak concurrent sessions | Average session length | Purpose |
|---|---:|---:|---|
| Local development | 2 | 15 minutes | Validate lifecycle and isolation tests |
| Small closed pilot | 10 | 30 minutes | Validate admission control and user experience |
| Classroom pilot | 30 | 45 minutes | Validate scheduled bursts and instructor workflow |
| Public launch planning | 100 | 45 minutes | Capacity and unit economics review only |

These are modelling scenarios, not approved infrastructure capacity.

## Cost controls

- Hard concurrency admission control; never scale without a budget ceiling.
- Automatic idle timeout and hard maximum session duration.
- Immutable shared base images with per-session ephemeral overlays.
- Per-user quotas and event-level cost attribution.
- No public egress in the MVP.
- Automated deletion of guest, overlay disk, network attachment and expired artifacts.
- Alert on orphaned resources and unexpected egress.
- Require owner approval for a paid staging environment and a written monthly spend cap.

## Go/no-go economics

Do not approve a public launch until cost per active learner-hour, peak capacity, cleanup leakage, support load and abuse overhead are measured in a closed pilot.
