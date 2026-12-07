# Phase 114 — Campaign Mission System

## Purpose

Create a guided campaign that connects existing learning activities into a coherent beginner-to-advanced investigation. The campaign is a sequencing and evidence layer, not a duplicate XP or mission-completion service.

## Campaign: The Signal at the Edge

1. **Establish the Baseline** — open to every learner; requires one completed Academy lesson.
2. **Read the Signal** — requires two completed Academy lessons in total, building on the first milestone.
3. **Test the Hypothesis** — requires three Academy lessons and one solved CTF challenge.
4. **Inspect the Artifacts** — requires one solved CTF challenge and one hands-on activity.
5. **Coordinate the Response** — requires five lessons, two CTF solves and two hands-on activities.

Hands-on activity is derived from existing Operations missions, guided practice rooms and browser lab tasks. The campaign reads the current `usePlayerProgress` snapshot and does not create a new activity counter.

## Learner experience

- The `/campaign` page presents the campaign briefing, five connected milestones, objectives and evidence requirements. CYRO has campaign-specific guidance for interpreting evidence gates and planning the next safe learning step.
- Each available milestone links to the existing Academy, CTF Arena, Cyber Labs or Operations experience.
- Locked milestones show the evidence needed to progress.
- Completion means the existing evidence threshold has been met. Opening a destination page alone does not complete a milestone.
- The page explains that this is a synthetic training simulation and that no external target is contacted.

## Integrity

No XP, CTF score, seasonal contribution, new database table, migration or external service is added. The campaign does not certify skill or claim mastery. It uses existing recorded counts and clearly labels local/partial progress.

## Validation

The campaign engine tests the open-but-incomplete baseline, lesson thresholds, cross-domain CTF requirements, all supported hands-on evidence sources and summary calculations. CYRO route tests verify campaign-specific, evidence-led coaching. CI must pass before merge.
