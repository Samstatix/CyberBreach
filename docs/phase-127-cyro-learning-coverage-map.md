# Phase 127 — CYRO Full-Curriculum Learning Coverage Map

## Goal

Give learners a clear view of the whole Cyber Academy, not only the courses in their selected learning plan. The map shows where recorded lesson activity exists and where the learner has not yet started.

## Coverage tracks

The map groups every Academy course into eight primary tracks:

1. Core foundations
2. Web and application security
3. Assessment and security automation
4. Defensive operations
5. Investigation and forensics
6. Security engineering
7. Reverse engineering and low-level security
8. Applied capstone

Every current Academy course is assigned to exactly one primary track. The pure coverage engine reports any unmapped course IDs so future curriculum additions cannot silently disappear from the map.

## Learner experience

The new coverage section appears on `/learning-plan` after the current route overview:

- Total recorded completed lessons across the Academy.
- Number of fully completed courses.
- Overall curriculum coverage percentage.
- Per-track completed/total lesson counts and progress bars.
- Per-course status: Not started, In progress or Completed.
- Direct links to the existing Academy course pages.

The map uses the existing `progress.completedLessonIds` source. Guest activity remains browser-local and signed-in activity uses the existing account progress source.

## Calculation

For each course:

- `completedLessons` is the count of lesson IDs present in the existing completed-progress list.
- `totalLessons` is the current published lesson count in the Academy catalogue.
- `percentage` is rounded to the nearest whole percent.
- Status is Not started at zero, In progress for a partial count, and Completed only when every lesson ID in the course is recorded complete.

Track and overall percentages are calculated from summed lesson counts, not by averaging course percentages. Unknown lesson IDs are ignored.

## Integrity boundary

- The map measures recorded lesson activity, not mastery, certification or professional competence.
- A completed course does not guarantee the learner can independently perform every related task.
- Self-check outcomes remain separate from completion coverage and are not merged into a percentage.
- No new progress table, assessment record, XP, achievement, leaderboard score or Guardian standing is created.
- The map does not lock or hide courses based on completion.

## Tests

`learningCoverage.test.ts` verifies:
- Every Academy course is mapped exactly once.
- Empty progress produces zero coverage.
- Partial progress produces In-progress status.
- A course is Completed only when all lesson IDs are recorded.
- Unknown IDs are ignored and full coverage never exceeds 100%.

## Deployment

No database migration is required. Deploy the frontend after the existing Phase 121–126 dependency chain has been merged and deployed.

The Phase 127 implementation is authored in this branch and has not been deployed to production.
