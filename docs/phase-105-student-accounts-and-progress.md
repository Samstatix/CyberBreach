# Phase 105 — Student accounts and learning progress

## Account onboarding
- Supabase Auth remains the single identity provider; no parallel password store or custom auth tables are introduced.
- Registration now collects a display name as well as a unique username, email and password.
- Registration metadata sends both username and display name to the existing `handle_new_user()` profile trigger.
- Email confirmation returns learners to `/account` on the current deployment origin.
- Existing sign-in, password reset, password update, sign-out, profile editing, privacy opt-in and account deletion remain in place.
- Profile settings link directly to the learner progression page.

## Learner progress
- The home dashboard now surfaces a progress snapshot for guests and authenticated learners: total XP, level, lessons completed and verified CTF solves.
- The card links authenticated learners to the full progression view and guests to account creation.
- The same progress snapshot is displayed above Sentinel, Phantom and Rogue dashboard experiences.
- The full progression page continues to show skill trees, achievements, verified CTF solves, missions and lab tasks.
- Authenticated progression is sourced from `get_player_progress()`; challenge and mission/lab XP remains server-verified and idempotent.
- Guest Academy lesson progress remains local until sign-in; the existing Academy sync flow imports allow-listed lessons through `complete_academy_lesson()`.

## Security
- Passwords remain managed only by Supabase Auth.
- Browser code uses only the Supabase publishable/anon key.
- XP and competitive scores remain server-authoritative; clients cannot write XP ledger rows.
- Public leaderboard visibility remains opt-in.

## Production setup checklist
1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel for Production, Preview and Development.
2. Apply all ordered migrations in `supabase/migrations` to the production Supabase project.
3. In Supabase Authentication URL Configuration, set the production Site URL and allow the production `/account` redirect URL (plus local development URL for local testing).
4. Enable email confirmation and configure the project's email delivery provider before public registration.
5. Test registration, confirmation, login, logout, password recovery, lesson completion, CTF solve, mission completion and progress sync across a second browser/device.

## Validation
- Account validation tests cover username, display name and bio constraints.
- GitHub Actions runs typecheck, application tests, dependency audit and production build before merge.
