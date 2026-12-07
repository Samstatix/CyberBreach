# Phase 126 — CYRO Learning Rhythm & Daily Review Planner

## Goal

Give learners a gentle structure for revision without turning the schedule into a hard restriction, push-notification system or source of pressure. The daily target shapes the size of a review session; preferred weekdays help the learner plan a sustainable routine.

## Learner experience

The revision room on `/learning-plan#revision-scheduler` now includes:

- Daily review target: 5, 10 or 15 cards.
- Preferred review days: Monday through Sunday, with at least one day selected.
- A local-day count of cards reviewed today.
- Remaining daily review capacity.
- A session size based on remaining daily capacity, with a ten-card maximum per session.
- An explicit **Review due items anyway** option on planned rest days or after the daily target is reached.
- Guest settings saved in this browser and signed-in settings saved to the account.

The plan does not send push notifications, move due dates or prevent a learner from reviewing. A rest day is a suggestion, not a lock.

## Counting and scheduling

- The current weekday is evaluated in the browser's local timezone.
- The weekday bit mask is Monday-first: Monday = 1, Tuesday = 2, Wednesday = 4, Thursday = 8, Friday = 16, Saturday = 32, Sunday = 64.
- The mask must contain at least one selected day.
- Reviews completed today are counted from each card's latest `last_reviewed_at` timestamp. The scheduler prevents a card from being reviewed again before its next due date, so one card contributes at most one completed review to the current day count.
- Remaining capacity is `max(0, daily_target - reviews_completed_today)`.
- A scheduled session uses the smaller of ten cards and remaining capacity.
- A manual override uses up to ten due cards, regardless of the selected weekday or daily target.
- Daily targets and preferred days never alter the underlying card due dates or interval calculations.

## Database and security

Migration: `202612070005_phase126_cyro_revision_rhythm_preferences.sql`

### `cyro_revision_rhythm_preferences`

Stores only:
- `daily_target`: 5, 10 or 15.
- `active_days_mask`: integer bit mask from 1 to 127.
- `updated_at`.

RLS is enabled. Authenticated learners have owner-scoped read access only; direct browser writes are revoked. The authenticated `save_cyro_revision_rhythm_preferences(smallint,smallint)` RPC validates both values and derives the user ID from `auth.uid()`. Account deletion cascades through the user foreign key.

## CYRO context

The Edge Function reads the learner-selected daily target and weekday mask alongside the revision queue. CYRO is instructed to respect rest days and targets without guilt, and to direct the learner to the revision room for changes. It does not claim to send reminders or change the schedule through chat.

## Tests

`revisionRhythm.test.ts` covers:
- Default five-review, seven-day plan.
- Supported target and mask normalization.
- Monday-first weekday interpretation.
- Local calendar-day review counting.
- Remaining daily capacity and zero floor.
- Weekday selection while preventing an empty schedule.

## Deployment

1. Apply Phase 124's revision queue migration first.
2. Apply `supabase/migrations/202612070005_phase126_cyro_revision_rhythm_preferences.sql`.
3. Run `supabase/verification/042_cyro_revision_rhythm_preferences.sql`.
4. Deploy the updated `cyro-assistant` Edge Function and web frontend.
5. Test guest and signed-in preferences, cross-device sync, local timezone boundaries, all weekday masks, daily target reached, rest-day override and account deletion.

The Phase 126 migration and Edge Function changes are authored in this branch and have not been applied or deployed to a live Supabase project.
