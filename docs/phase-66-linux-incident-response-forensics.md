# Phase 66 — Linux Incident Response & Log Forensics

## Learning goal
Teach learners to reconstruct a fictional Linux server incident from multiple log sources, correlate activity, distinguish observed facts from hypotheses, choose proportionate response actions and produce an analyst handover.

## Case IR-066
Northstar application server receives repeated SSH failures from a documentation-only external address, followed by a successful login using an unverified key. A privileged service restart occurs shortly afterwards. Other records provide approved baseline activity and negative evidence.

## Learning workflow
1. Case brief: establish scope, host, account and observation window.
2. Evidence: inspect authentication, sudo, system, cron and audit log extracts.
3. Timeline: correlate eight chronological events and identify uncertainty.
4. Analysis: answer four evidence-based questions with explanations.
5. Response: select evidence-preserving, proportionate containment.
6. Report: generate a synthetic incident handover.

## Safety
Read-only fictional evidence; no shell execution, host access, network activity or real log inspection. All IP addresses are reserved documentation ranges. The scenario avoids teaching destructive or unauthorised actions.

## Assessment
Unit tests cover event chronology, artefact coverage, source correlation, question scoring, answer validation and synthetic address use.
