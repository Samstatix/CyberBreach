# Phase 117 — Adaptive CYRO Learning

## Purpose

Turn the existing informal diagnostic and remediation planner into a learner-facing adaptive revision loop. CYRO helps learners decide what to revisit without labelling ability or claiming mastery.

## Learner experience

- Add the `/learning-plan` page with six short foundation questions across networking, Linux, web security, cryptography, digital forensics and AI security.
- Learners must answer all six questions before submitting.
- Show a simple result, answer explanations and revision suggestions for missed categories.
- Suggestions link to existing Academy lessons selected by the existing remediation planner.
- Learners can retry the check at any time.

## CYRO guidance

The route has contextual quick actions for explaining suggestions, teaching a missed concept from first principles and building a prerequisite-ordered study sequence. The Edge Function specialist guidance explicitly treats the result as a small sample, not proof of a knowledge gap, intelligence, mastery or professional competence.

## Privacy and integrity

Answers are processed in page state and are not sent to the server or persisted. No score is added to XP, achievements, faction contribution or the learner profile. No new database table or migration is introduced. A missed question is a revision prompt, not a penalty.

## Validation

Existing diagnostic scoring and remediation planner tests remain in use; CYRO route tests cover the new adaptive learning guidance. CI must pass before merge.
