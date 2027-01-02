# Phase 71 — Windows Threat Hunting & Detection Lab

## Learning goal
Teach learners to search synthetic Windows endpoint telemetry, apply transparent defensive detection rules, correlate event records and prepare an evidence-led analyst handover.

## Learning workflow
1. Overview: review the fictional finance workstation investigation.
2. Telemetry: filter Security, System, Sysmon and PowerShell event records.
3. Detections: inspect five transparent rules and their matching evidence.
4. Investigation: reconstruct a chronological sequence across workstation and domain-controller telemetry.
5. Assessment: answer four scenario-based questions.
6. Report: generate a concise hunt summary with severity counts and detection matches.

## Safety
The lab is a browser-only simulation. It does not query a real SIEM, endpoint, network or event log. All hosts, accounts, event records, indicators and rule matches are fictional. No commands are executed.

## Detection model
Training rules use explicit event-ID and text-term matching. They are educational examples, not production Sigma rules or a complete detection engine. A rule match is an investigative lead, not proof of compromise or attribution.

## Assessment
Unit tests validate event filtering, channel and severity selection, detection matching, chronological ordering, numeric event-ID sorting and severity summaries.
