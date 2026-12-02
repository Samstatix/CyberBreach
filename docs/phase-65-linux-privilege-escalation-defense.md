# Phase 65 — Linux Privilege Escalation & Defensive Investigation

## Goal
Teach learners to identify and remediate Linux privilege-boundary weaknesses and persistence indicators using a safe, defender-focused case study.

## Case
Northstar application server (synthetic host). Six artefacts cover unexpected SUID/SGID permissions, overbroad sudo delegation, writable privileged cron definitions, unnecessary CAP_SETUID, unsafe PATH integrity and unfamiliar SSH authorised keys.

## Learning workflow
1. Overview: understand the case, host and investigation objectives.
2. Evidence: inspect six fictional artefacts and identify what must be validated.
3. Findings: assess severity, technical impact and remediation.
4. Remediation: mark documented defensive controls complete and observe the open-finding count update.
5. Report: generate a training handover with remaining risks and completed actions.

## Safety boundaries
No exploit code, payloads or real shell commands execute. No system accounts, file permissions, cron jobs, capabilities, SSH keys or services are modified. All evidence is fictional, and the simulation is browser-local.

## Assessment
Unit tests cover initial case completeness, category coverage, remediation state, severity aggregation and input validation.

## Future improvements
Integrate saved learner progress, evidence annotation, ATT&CK technique mapping and scenario variants with benign detection telemetry.
