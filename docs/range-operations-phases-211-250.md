# Phases 211–250 — Range Operations, Detection, Purple Team and Incident Intelligence

## 211–220: lab lifecycle and governance
- Local simulated lease state machine: draft → provisioning → active → expiring → destroyed.
- TTL validation (15–480 minutes), owner and blueprint metadata.
- Manual cleanup state transition and explicit note that no real infrastructure is provisioned.
- Network zone policy review for student, target, monitoring, management and internet.
- Baseline rules prohibit target egress and access to management from student/target networks.
- Resource/blueprint review remains connected to the phase 201–210 designer.

## 221–230: telemetry and detection pipeline
- Newline-delimited JSON ingestion with line-specific parse errors.
- Normalise common Zeek conn.log, Suricata EVE and Falco-style fields into a common event model.
- Basic heuristic correlation for repeated authentication failures followed by success, high-priority egress alerts and interactive shell events in container context.
- Explicit warning that these are training heuristics, not production detection or proof of compromise.
- Architecture follows OpenTelemetry receiver → processor → exporter concepts; actual collectors and backends are not connected.

## 231–240: purple-team orchestration
- Three synthetic scenarios: identity spray signal, suspicious egress alert and unexpected container shell.
- Scenario objectives, expected signals, defender tasks and MITRE ATT&CK reference IDs.
- No exploit payloads, external targets, real credential attacks or attack traffic generation.
- Exercises focus on detection validation, investigation, context gathering and proportionate defensive recommendations.

## 241–250: incident intelligence and reporting
- Build a Markdown incident report from the current parsed evidence and heuristic detections.
- Include analyst, summary, event count, evidence IDs, rationale, recommendations and limitations.
- Export the report locally for review.
- State clearly that no automatic containment, external enrichment or forensic certainty is claimed.

## Public architecture and format references
- OpenTelemetry Collector architecture: https://opentelemetry.io/docs/collector/architecture/
- OpenTelemetry components: https://opentelemetry.io/docs/collector/components/
- Zeek JSON logs: https://docs.zeek.org/en/current/tutorial/logs.html
- Zeek monitoring and response workflow: https://docs.zeek.org/en/current/about/monitoring.html
- Suricata EVE JSON output: https://docs.suricata.io/en/latest/output/eve/eve-json-output.html
- Falco runtime security: https://falco.org/docs/

These references are cited as public technical formats and architecture. CyberBreach does not bundle their source code or claim formal integration with their daemons.

## Operational gaps before real deployment
- Backend-authoritative leases and authentication.
- Container/VM runtime adapter, immutable image digest allowlist and signed artefacts.
- Per-learner network namespaces, deny-by-default egress, no host mounts and no privileged containers.
- Resource quotas, lease scheduler, watchdog, cleanup retries and audit trail.
- Real Zeek/Suricata/Falco ingestion through authenticated collectors and schema versioning.
- Rule tests against labelled datasets, false-positive metrics and human approval.
- Integration tests in disposable CI infrastructure; security review before provisioning is enabled.
