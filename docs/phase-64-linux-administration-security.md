# Phase 64 — Practical Linux Administration & Security

## Goal
Extend the beginner Linux foundations into a safe, practical administration and security exercise. Learners manage synthetic accounts, evaluate file permissions, harden services, build firewall rules and audit a fictional Linux server.

## Modules
1. Identity and privilege: create standard accounts, inspect groups and simulate sudo grants.
2. File security: configure owner/group/other permission triplets and evaluate effective read/write/execute access.
3. Service management: start/stop and enable/disable synthetic services; identify legacy exposure.
4. Firewall: add/remove synthetic TCP/UDP allow and deny rules with input validation and source scoping.
5. Capstone: complete an audit checklist, inspect dynamic technical findings and generate a training report.

## Security boundaries
The environment is browser-only. It never executes shell commands, modifies host files, creates real accounts, changes services or configures a real firewall. State is local to the page and resets on refresh. Firewall evaluation is deliberately not represented as a complete packet-filter engine.

## Assessment
Pure helper tests cover permission precedence, service/firewall findings, remediation and rule validation. The capstone provides a checklist completion score plus independently computed remaining findings.

## Future improvements
Persist progress through the existing learner progression service, add a guided command interpreter for user/group/service administration, and add a multi-stage scenario with evidence-backed remediation decisions.
