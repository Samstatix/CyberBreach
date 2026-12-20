# Competitive Platform Foundation — Development Track

## Scope

This branch begins the next product track on the authenticated personal repository `Samstatix/CyberBreach`. It is based on the current `main` snapshot and does not modify `main`.

The first deliverable improves the existing learner progression system without replacing XP, skill trees, Supabase progress, or existing activity completion records.

## Delivered in this branch

### Evidence-based pathway coverage

- Reads the existing completion evidence for Academy lessons, CTF challenges, incident-response missions, interactive practice rooms and lab tasks.
- Calculates per-path activity coverage and separates theory completions from practical completions.
- Provides a next incomplete activity and a route into the existing product.
- Gives practical activity priority when a learner has already started hands-on work.
- Clearly labels the result as activity coverage, not proof of independent skill mastery or professional certification.
- Keeps guest and authenticated progress data in the existing progression service; this feature does not add a new persistence mechanism.

### Learner-facing progression update

- Adds a "Your next step" recommendation to the existing operator progression page.
- Shows pathway coverage, completed theory and practical activities, and a direct link to the next incomplete activity.
- Retains existing skill trees, XP, ranks, achievements and progress synchronization.

## Validation

Unit tests cover:
- Lesson-only progress.
- Mixed theory and practical progress.
- Full pathway completion.
- Unrelated and unknown completion identifiers.
- Recommendation ordering.
- The all-pathways-complete case.

## Product principles

1. Activity completion is not equivalent to mastery.
2. XP must not substitute for competency assessment.
3. Recommendations must point to real, existing routes.
4. Existing progress records remain the source of truth.
5. The platform should connect theory, guided practice, independent challenges and professional evidence.
6. Do not copy proprietary course material, challenge text, flags or paid walkthroughs from other platforms.

## Next engineering gates

1. Add validated assessment evidence with rubric versions and attempt history.
2. Introduce a curriculum prerequisite graph and adaptive diagnostic assessment.
3. Build the RangeForge control plane only after a threat model, tenant isolation design, resource quotas, network egress controls and teardown verification are approved.
4. Integrate CYRO through a permission-scoped learner context API; do not expose private challenge answers or flags to model prompts.
5. Require CI, security review and staging acceptance before merging.
