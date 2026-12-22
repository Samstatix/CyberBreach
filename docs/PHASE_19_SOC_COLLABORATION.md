# Phase 19 — Advanced SOC Collaboration

## Objective
Add accountable analyst collaboration to the existing tenant-scoped Company Incident Management system. This phase adds incident-local threaded comments and explicit case handovers, while retaining the current incident register, append-only event timeline and workspace audit log.

## Analyst workflow
1. An authorized analyst opens an incident and reviews its timeline, evidence and existing comments.
2. The analyst adds a comment or replies to an existing comment. Comments are append-only; corrections are added as a new comment rather than silently editing history.
3. An authorized analyst or lead hands the case to another active owner, admin, security lead or analyst in the same workspace.
4. The handover immediately changes the incident owner and records the prior owner, recipient, actor, reason and timestamp.
5. All comments and handovers are reflected in the incident timeline and workspace audit log.
6. Security leads can review active case counts and P1 workload by operational workspace member.

## Security model
- Comments and handover records are tenant-bound through composite foreign keys to the incident.
- RLS is enabled and direct access is revoked from public, anon and authenticated roles.
- Authenticated SECURITY DEFINER RPCs use a fixed search_path and check auth.uid() plus workspace membership.
- Read is available to owner/admin/security_lead/analyst/auditor; writes are limited to owner/admin/security_lead/analyst.
- Handover recipients must be active workspace members with an operational role; auditor/member accounts cannot receive cases.
- Thread replies must reference a parent comment in the same incident and workspace.
- The analyst workload panel is derived from the already-authorized incident list and workspace member list; it is not a separate source of truth.
- No external messaging, notification delivery, or automated incident response is triggered.

## Verification before merge
Apply the migration to a disposable Supabase project. Test cross-tenant isolation, anonymous access, auditor read-only behavior, comment length limits, invalid parent comment rejection, invalid handover recipient rejection, self-handover rejection, assignment update, timeline and audit log entries. Run focused tests, full test suite, typecheck, production build and browser checks.
