# Phase 70 — Windows Server & Group Policy Hardening

## Learning goal
Teach the simplified Group Policy processing model, GPO link order, policy precedence, conflicting settings and role-based hardening for workstations, member servers and domain controllers.

## Learning workflow
1. Overview: understand the fictional CORP.CBREACH.TEST policy environment.
2. GPO library: select a target OU and inspect applicable GPO links and settings.
3. Policy result: resolve effective settings and inspect the processing history when policies conflict.
4. Hardening: review six findings covering firewall, Defender, RDP NLA, SMB signing, auditing and exception governance.
5. Assessment: answer four scenario-based questions.
6. Report: generate a concise configuration-hardening summary.

## Policy model
The browser simulator demonstrates a simplified Local, Site, Domain and OU processing sequence. Later applicable settings override earlier settings in this training model. Real Windows Group Policy additionally depends on link order, inheritance blocking, enforced links, security filtering, WMI filtering and policy refresh state.

## Safety
No real domain controller, Group Policy Object, registry, endpoint, server or network is accessed or changed. All GPOs, settings, targets and findings are fictional.

## Assessment
Unit tests validate GPO targeting, numeric link-order processing, effective-setting resolution, conflict detection, OU-specific policy isolation, finding review and risk summaries.
