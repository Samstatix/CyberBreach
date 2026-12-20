# Browser simulation integration

Integrates the practice-only deliverables of draft PRs #208 and #209 onto post-PR-218 main without their obsolete stacked histories. Adds lazy-loaded routes `/labs/soc-shift` and `/labs/network-policy-practice`, launch cards and evidence-library cross-links.

## SOC shift

Six alerts and 18 original fictional records; manual clock, queue filters, evidence selection and locked decisions. Four rubric dimensions; review timestamps, mean simulated delay, pending queue wait and handoff lists. Export v2 includes completed reviews and remaining drafts. Notes are not graded; incident labels are the learner's choices. No actual response execution or competitive credit.

## Network policy range

Three fictional missions, 13 node instances, 12 directed flows, 18 objectives. Endpoint isolation overrides explicit policy; verification invalidates after a configuration change. Snapshots, last-100-entry audit, reset and JSON report export. Baseline comparison shows both configured and effective policy, not proof of actual traffic. All state is session-only. No hosted VM, shell, socket, packet transmission or RangeForge control-plane changes.

## Acceptance

- CI must pass on this PR's exact head, including the full Vitest suite and frontend build.
- Manually navigate from Labs and evidence library, including embedded basename; verify keyboard and narrow-screen usability.
- Run a full shift, filter alerts, export incomplete and complete reports, reset.
- Solve each range mission, change policy after verification, restore a snapshot, export and reset.
- Review content and practice feedback independently before claiming validated training outcomes.
- Production external service verification remains outstanding; this does not certify production or authorize hosted execution.
