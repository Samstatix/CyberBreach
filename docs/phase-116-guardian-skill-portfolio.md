# Phase 116 — Guardian Achievements and Skill Portfolio

## Purpose

Present a clear, evidence-backed record of learning activity, practical work, skill-tree progress and achievements already earned through CyberBreach.

## Learner experience

- Add the `/portfolio` route and Skill Portfolio navigation item.
- Summarise recorded lessons, CTF solves, Operations missions, guided practice rooms and browser lab tasks.
- Display progress across the existing skill trees, using their existing node references and completion records.
- Display only achievement records returned by the existing progression service.
- Link learners to the full progression page for detailed XP and rank information.

## Integrity boundaries

- A completed activity is evidence of participation or task completion, not automatic proof of mastery or professional certification.
- No skill is marked complete unless its existing activity reference is present in the learner's record.
- No achievement is fabricated by the portfolio.
- Guided practice room completion remains browser-local where that is how the existing system stores it.
- No XP, achievement, database table, migration or external service is introduced.

## Validation

Tests cover empty profiles, mapping of lesson/challenge/Operations/practice/lab records to skill-tree nodes, achievement passthrough and bounded percentages. CI must pass before merge.
