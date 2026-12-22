# Phase 13 — SOC Incident Command Engine

## Goal

Extend the Phase 12 browser-based SOC practice with a deterministic incident case lifecycle. This phase adds the domain engine and regression tests; it does not execute real response actions or connect to production telemetry.

## Included

- Create a practice incident from a synthetic alert.
- Assign an accountable analyst and record lifecycle events.
- Attach evidence references from multiple sources.
- Record response decisions with mandatory evidence citations and analyst rationale.
- Enforce an explicit lifecycle: triage → investigating → contained/monitoring → monitoring/investigating → resolved.
- Prevent resolution without evidence and prevent post-resolution mutation.
- Produce a transparent six-part review rubric covering ownership, evidence breadth, source diversity, decision quality, rationale and resolution state.
- Add a learner-facing `/labs/soc-incident-command` workspace with synthetic alert intake, assignment, evidence attachment, response decision logging, lifecycle controls, audit history and JSON report export.
- Link the workspace from the existing original evidence lab library.
- Keep page state session-local and label the experience as simulation-only.

## Safety and truthfulness

All inputs are synthetic practice records. Actions such as isolate asset, disable identity and restrict access are decision labels only; the engine does not call an endpoint, change a system, block traffic or alter an account. The score is educational feedback, not a certification or a claim of operational readiness. The engine must not award competitive CTF points or XP.

## Verification

Run:

```bash
npm run typecheck
npm test -- --run apps/web/src/features/labs/socIncidentCommandEngine.test.ts
npm run build
```

Before UI integration, independently review lifecycle semantics, accessible case-management controls, and whether the rubric rewards evidence quality rather than merely the number of records.
