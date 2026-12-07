# Phase 123 — CYRO Intelligence & Adaptive Learning Engine

## Purpose

Make CYRO's recommendations respond to the learner's explicit goal, available study time and verified activity, without treating a short self-check or activity record as proof of mastery. The learner remains in control of their goal, pace and curriculum access.

## Learner experience

The existing `/learning-plan` page now combines three connected parts:

1. **Learner-selected plan settings** — choose one of the existing five learning goals, starting experience (new, some basics, experienced) and weekly pace (2, 4 or 7 hours). Signed-in settings are stored against the account; guest settings stay in this browser.
2. **Progress-aware next steps** — the deterministic planner uses the existing Academy course sequence, verified completed lesson IDs, solved CTF challenge slugs and the browser-local guided practice-room record. It shows the next incomplete lessons in order, then the recommended guided practice room, then an optional CTF category.
3. **Optional six-question self-check** — learners can review explanations and receive revision suggestions. For signed-in learners, the client sends the selected options to a narrow RPC; the server derives the category outcomes. Raw selected options are not stored.

The CYRO floating companion links directly to the learning plan. Its quick self-check also records category-level outcomes when the signed-in account and migration are available.

## Adaptive recommendation logic

- The learner's selected goal remains the primary route. A self-check result cannot silently change the goal.
- The plan filters out completed lessons from the existing goal sequence and places up to three next incomplete lessons first.
- Once the selected Academy sequence is complete, the plan recommends the goal's existing guided practice room. After the room's browser-local completion is present, it suggests an optional published CTF category.
- Only when at least two of the latest three category samples are missed, and the category is relevant to the learner's chosen goal, does CYRO offer an optional refresher. This is described as a signal to revisit a topic, not a diagnosis or skill weakness.
- Estimated study weeks are calculated from remaining published lesson durations and the selected weekly time. They exclude extra reading, revision, practice and breaks.
- CTF categories remain accessible through the main navigation. Adaptive recommendations do not lock content.

## CYRO's authenticated context

The `cyro-assistant` Edge Function now reads the following through the signed-in user's Supabase context:

- Explicit study goal, starting experience and weekly time.
- Existing teaching-level and language preferences.
- Verified Academy lesson completions and the published lesson catalogue.
- Verified solved challenge slugs and up to 50 most recent challenge submission outcomes.
- Up to 20 completed guided-lab activity identifiers already recorded in `cyro_learning_activity`.
- Private Phase 122 learning journals through the authenticated `get_my_learner_workspace` RPC: Chronicle decision count, evidence review count, tabletop task/correct-response counts and capstone stage/correct-response counts.
- Up to 18 recent category-level self-check outcomes, grouped into the latest three per category.

Missing or unavailable data is not represented as zero. Practice-room activity outside the existing server recorder remains browser-local. The assistant is instructed to treat activity as participation, not mastery, and to use repeated sample misses only for optional revision.

## Database changes

Migration: `202612070002_phase123_cyro_adaptive_learning_engine.sql`

### `cyro_adaptive_learning_preferences`

Stores only explicit learner choices:
- `learning_goal`: defense, web, offensive, investigation or engineering.
- `experience_level`: new, some or experienced.
- `weekly_time_hours`: 2, 4 or 7.

RLS restricts all CRUD operations to the row owner. Records cascade when the account is deleted.

### `cyro_skill_check_attempts`

Stores server-derived outcomes only:
- Category and allow-listed question ID.
- Boolean correctness calculated by the database.
- Question-set version and timestamp.

The table is readable only by its owner. Browser roles cannot insert, update or delete history directly. The authenticated `record_cyro_skill_check(jsonb)` RPC validates exactly six unique known question IDs and valid option IDs, calculates correctness server-side and retains the latest 60 category outcomes per learner. Selected options and free-text answers are not stored.

## Privacy and integrity boundaries

- No chat transcripts, credentials, flags, arbitrary content or inferred sensitive traits are stored.
- Plan preferences are explicitly selected by the learner; they are not inferred from behaviour.
- The browser cannot choose the user ID used by the self-check recorder; the RPC derives it from `auth.uid()`.
- The self-check is an informal sample, not a formal assessment, certification or mastery measure.
- Challenge submission counts and correctness are activity signals only; they are not converted into a competence score.
- The Guardian path remains a narrative/learning lens, not a curriculum restriction.
- No XP, achievements, CTF points, solves, leaderboard position or certification is awarded by adaptive planning or self-check submission.
- No new model provider, AI API, paid service or chat transcript store is introduced.

## Verification and deployment

1. Merge the stacked parent phases in dependency order; Phase 123 targets `phase-122-persistent-learner-workspace`.
2. Apply `supabase/migrations/202612070002_phase123_cyro_adaptive_learning_engine.sql` after the Phase 122 migration.
3. Run `supabase/verification/040_cyro_adaptive_learning_engine.sql`.
4. Deploy the updated `cyro-assistant` Edge Function.
5. Deploy the web frontend.
6. Test signed-in and guest plans, account switching, repeated self-checks, invalid RPC input, challenge history, missing Phase 122 data, offline save fallback and account deletion.

The migration and Edge Function changes are authored in this branch; they have **not** been applied or deployed to a live Supabase project. CI passing does not replace database verification or manual cross-account acceptance testing.
