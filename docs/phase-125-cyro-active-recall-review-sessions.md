# Phase 125 — CYRO Active-Recall Review Sessions

## Goal

Improve the Phase 124 revision queue by turning due cards into focused retrieval-practice sessions. The learner must attempt to recall the lesson concept before the authored explanation is shown and before a schedule rating can be submitted.

## Learner experience

The revision room on `/learning-plan#revision-scheduler` now supports:

- Start a focused session from due revision cards.
- Review up to ten lessons in one session.
- Answer the existing Academy lesson question before seeing feedback.
- Read the lesson's authored explanation after submitting an answer.
- Choose Again, Hard, Good or Easy to schedule the next review.
- Advance to the next item only after the revision service confirms the schedule update.
- Close a session at any time; unreviewed cards remain due.
- Start another session if more than ten cards remain due.

The review session reuses the original Academy lesson question, options and feedback. It does not create a second question catalogue or duplicate answer material.

## Active-recall flow

1. Build the session from active, due cards ordered by earliest due date.
2. Exclude paused, upcoming and unavailable lesson cards.
3. Present the lesson question and options without including the correct option in the session item.
4. Require a selected option before checking.
5. Reveal whether the answer was correct and show the Academy lesson's authored feedback.
6. Ask the learner to self-report how recall felt using the Phase 124 ratings.
7. Update the due interval through the existing server RPC or guest-local scheduler.
8. Advance only when the schedule update succeeds.

An incorrect answer does not force a rating. The interface explains that Again is a useful choice when the learner could not recall the concept, but the learner remains in control. The answer is used only in the current browser session and is not written to the account revision table.

## Session boundaries

- Maximum ten cards per session; the engine caps caller-provided limits at twenty.
- Ending a session does not alter any unreviewed card.
- A failed schedule update keeps the learner on the current card.
- A completed session reports the number of reviewed cards and offers another session if due cards remain.
- The session is not persisted as a separate account record. The revision cards remain the source of truth.

## Privacy and integrity

- Reuses Phase 124's private revision queue and authenticated review RPCs.
- Does not persist selected options, raw answers, chat transcripts or additional learner notes.
- Does not award XP, achievements, CTF points or leaderboard position.
- A correct or incorrect response is not a mastery score, certification or professional competence assessment.
- The learner can leave the session, revisit the original lesson or change the recall rating.

## Tests

`revisionSessionEngine.test.ts` verifies:
- Only due and active cards are selected.
- The earliest due cards appear first.
- Session length is bounded.
- Session items contain question and option text but not the correct option.
- Correct, incorrect and invalid answers are evaluated correctly.

The Phase 124 scheduler tests continue to verify rating-to-interval calculations and pause/resume behavior.

## Deployment

No new database migration is required for Phase 125. The feature reuses the Phase 124 revision queue and its existing RPCs. Apply Phase 124's migration and run verification 041 before deploying this frontend.

The Phase 125 implementation is authored in this branch and has not been deployed to production.
