# Phase 124 — CYRO Spaced-Repetition Revision Scheduler

## Goal

Turn the learner's chosen revision topics into a manageable, transparent review routine. The feature extends Phase 123's adaptive learning page; it does not introduce a separate mastery score, certification or XP system.

## Learner experience

The existing `/learning-plan#revision-scheduler` page contains a new revision room:

- Add only Academy lessons already completed by the learner.
- Review cards when they become due.
- Choose one of four recall ratings: Again, Hard, Good or Easy.
- See due-now, upcoming and paused queue counts.
- Pause, resume or remove cards at any time.
- The due list refreshes as the clock advances.
- Open the original Academy lesson from a revision card.

Guest queues are saved only in the current browser. Signed-in queues are stored in a private account-owned Supabase table and are available across devices. Guest queues are not silently merged into an account queue.

## Scheduling model

The scheduler is a transparent, SM-2-inspired interval model. It uses the learner's self-reported experience for one review, not an automated ability estimate.

| Rating | First review interval | Later interval rule |
| --- | ---: | --- |
| Again | 1 day | Reset repetition run to 0; reduce ease by 0.20; add one lapse |
| Hard | 1 day | 2 days after the second successful review; then 1.2 × prior interval rounded up; reduce ease by 0.15 |
| Good | 1 day | 3 days after the second successful review; then prior interval × ease factor |
| Easy | 3 days | 5 days after the second successful review; then prior interval × (ease factor + 0.30); increase ease by 0.15 |

- Ease factor is bounded between 1.30 and 3.50.
- Intervals are bounded between 1 and 180 days.
- Due dates are calculated from the review timestamp.
- Again resets the successful repetition run and records a lapse.
- Paused cards do not appear in due/upcoming lists. Resuming an overdue card makes it due immediately; future due dates are preserved.
- The algorithm is intentionally simple and explainable; it is not marketed as clinical, cognitive or mastery measurement.

## Account data and security

Migration: `202612070003_phase124_spaced_repetition_revision_scheduler.sql`

### `cyro_revision_cards`

Stores one row per user and completed lesson:
- Lesson ID, due date, interval and ease factor.
- Successful review repetition count and lapse count.
- Last review timestamp and learner-selected rating.
- Active/paused status and audit timestamps.

RLS is enabled. Authenticated users have owner-scoped read access only. Direct browser insert, update and delete privileges are revoked. All changes go through four authenticated security-definer RPCs:

- `add_cyro_revision(text)` — checks the lesson exists in the active Academy catalogue and that the authenticated learner has a verified completion before creating a card.
- `record_cyro_revision_review(text,text)` — checks the card belongs to the caller, is active and is due, then calculates the next interval server-side.
- `set_cyro_revision_paused(text,boolean)` — changes only the caller's pause state.
- `remove_cyro_revision(text)` — removes only the caller's selected card.

A per-user/per-lesson advisory lock serializes updates. The unique constraint prevents duplicate cards. Account deletion cascades through the user foreign key. The queue does not write to XP, achievements, CTF solves, leaderboards or Guardian records.

## CYRO integration

The Edge Function reads only the authenticated learner's revision cards and passes a small summary to CYRO:
- Due, upcoming and paused counts.
- A limited list of due and next-due lesson IDs.
- A reminder that ratings are recall signals, not mastery, and that schedule changes must be made in the revision room.

CYRO can explain a revision plan but does not claim to add, rate, pause or remove cards through chat.

## Tests and verification

- `revisionScheduler.test.ts` covers initial due date, all four ratings, repetition reset, lapse count, ease and interval caps, pause/resume, normalization and sorting.
- `041_cyro_spaced_repetition_scheduler.sql` checks RLS, owner-only read policy, absence of direct browser writes, authenticated-only RPC grants and security-definer status.
- CI runs the TypeScript typecheck, application tests, Edge Function validation, security scanner, dependency audit and production build.

## Deployment

1. Merge Phase 123 into its parent branch after Phase 122 is merged.
2. Apply `supabase/migrations/202612070003_phase124_spaced_repetition_revision_scheduler.sql` after Phase 123's migration.
3. Run `supabase/verification/041_cyro_spaced_repetition_scheduler.sql`.
4. Deploy the updated `cyro-assistant` Edge Function.
5. Deploy the web frontend.
6. Test a guest queue, a signed-in queue, a second device, duplicate adds, attempts to add incomplete lessons, rating before due, each rating interval, pause/resume, removal and account deletion.

The Phase 124 migration and Edge Function changes are authored in this branch and have not been applied or deployed to a live Supabase project.
