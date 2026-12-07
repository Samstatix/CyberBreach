# Phase 120 — Integration and Release Readiness

## Purpose

Bring Phases 112–120 together through a central navigation hub, cross-feature regression tests, documentation and a release-readiness review.

## Integrated learner destinations

- **Story Chronicle** — shared canon, personal Guardian perspective and interactive narrative decisions.
- **Field Campaign** — evidence-gated learning milestones.
- **Evidence Board** — synthetic records, competing hypotheses and local review marks.
- **Skill Portfolio** — existing activity references and earned achievements.
- **Adaptive CYRO** — informal diagnostic feedback and revision suggestions.
- **Team Operations** — single-player role-based incident-response tabletop.
- **Final Campaign** — sequential defensive capstone and generated training brief.

The `/command-center` route links these experiences and displays a snapshot of existing learner activity. It is linked from the dashboard and main navigation. CYRO has a dedicated orientation guide for the hub.

## Cross-feature integrity

A new integration test suite verifies that:
- All feature engines can load from an empty learner progress record.
- Story decisions do not change campaign evidence milestones.
- Evidence review marks do not mutate source evidence.
- Team role coverage requires correct role handoffs.
- Final capstone progression remains sequential and independent of story choices.

## Release-readiness checklist

- [ ] CI TypeScript typecheck passes.
- [ ] All unit and integration tests pass.
- [ ] Supabase Edge Function validation passes.
- [ ] Public-source and private-content security scans pass.
- [ ] Dependency audit passes.
- [ ] Production frontend build passes.
- [ ] Review the complete stacked PR sequence in dependency order.
- [ ] Review responsive layout, keyboard operation, focus states and reduced-motion behaviour.
- [ ] Verify Vercel preview deployment and environment configuration.
- [ ] Deploy the updated `cyro-assistant` Edge Function separately when approved.
- [ ] Confirm no migration is required by these phases; any future account-wide persistence requires a separately reviewed migration and access-control policy.
- [ ] Merge only after the preview and checks are reviewed.

## Deployment boundary

A successful CI build is not the same as a live deployment. This phase does not change production Vercel settings, deploy Supabase functions, apply migrations or publish the application. Preview deployment availability depends on the project's Vercel build quota and configuration.

## Final status

The feature set is implemented as a set of stacked branches and pull requests. Phases 112–120 must be reviewed and merged in dependency order. The release is not considered production-ready until the full CI suite and a fresh preview deployment have been verified.
