# CyberBreach Release and Integration Checklist

## Product completeness
- [ ] All six CTF categories have reviewed medium, hard and expert challenges.
- [ ] Every challenge has three progressive hints and a reproducible solve path.
- [ ] Flag verification and first-solve scoring run in the trusted database function.
- [ ] Full walkthroughs are inaccessible before a solve.
- [ ] Academy progress is separate from competitive scoring.
- [ ] Eleven skill trees display completion across lessons, CTF challenges and Operations missions.
- [ ] Cyber Academy includes the Reverse Engineering, Binary Exploitation and OSINT foundation paths.
- [ ] XP, levels, ranks and achievements are calculated from trusted progress records.
- [ ] Correct Operations mission answers award 100 XP once and incorrect answers can be retried.
- [ ] All four Linux browser-lab tasks require their matching evidence command and award 50 XP once each.
- [ ] Linux browser-lab submissions are rate-limited per user and task.
- [ ] Completing all four Linux tasks unlocks the Linux Investigator achievement.
- [ ] Competitive leaderboard points exclude Academy and Operations XP.
- [ ] Public leaderboard visibility is opt-in and reversible.
- [ ] Team membership is limited to one team per account and invitation codes are stored only as hashes.
- [ ] Team invitation rotation invalidates previous codes.
- [ ] Team member views expose usernames/display names only, never emails.
- [ ] Team owners alone can dissolve teams or change public visibility.
- [ ] Users can leave a team, and owners can dissolve their team.
- [ ] Public team leaderboard excludes all non-CTF XP.
- [ ] Public team rankings count verified CTF points only and require owner opt-in.
- [ ] Only moderator/admin roles can create, publish or cancel competition events.
- [ ] The initial Cybersecurity Director account is promoted through trusted SQL, never through the browser.
- [ ] Event registration closes at the scheduled start time.
- [ ] Individual and team event registrations enforce the event format.
- [ ] Team event rosters are snapshotted atomically at registration while membership changes are serialized against the snapshot.
- [ ] Event scores count verified correct flag attempts for selected challenges inside the event window.
- [ ] A team receives each selected challenge's points once even when multiple roster members solve it.
- [ ] Previously solved challenges can be re-submitted during an event for event-only credit.
- [ ] Event leaderboards never accept client-submitted points.
- [ ] Moderators can view drafts and cancel published events.
- [ ] Individual event leaderboards display the participant name captured at registration.
- [ ] Team event leaderboards retain the team name and roster snapshot even if the team later changes.
- [ ] Browser simulations cannot reach the host operating system.
- [ ] Six workbench modules use synthetic data only and make no external target requests.
- [ ] Web authorization simulator distinguishes vulnerable and secure server-side object checks.
- [ ] Crypto workbench labels Base64 as encoding, not encryption.
- [ ] Memory visualizer does not execute or write to real process memory.
- [ ] Forensics and OSINT exercises use fictional records and documentation-only IP ranges.
- [ ] External lab links use official provider pages.
- [ ] Operations and AI research content has been reviewed.

## Source repository security
- [ ] Follow the temporary public-repository decision documented in `docs/security-review.md`.
- [ ] Treat all answer material in public Git history as compromised; rotate every CTF flag, Operations answer and lab answer.
- [ ] Keep public seed files limited to challenge metadata, prompts, evidence and progressive hints.
- [ ] Confirm Operations frontend options contain no `correct` flags, semantic answer IDs or per-option answer feedback.
- [ ] Confirm guest Operations and Linux practice do not validate answers or award mission/lab XP locally.
- [ ] Provision flags and walkthroughs only through the ignored private-content file and trusted administrator loader.
- [ ] Store Operations and lab answers only as bcrypt hashes in private tables.
- [ ] Confirm private-content files are ignored by Git and never appear in public source or build artifacts.
- [ ] Run `npm run security:scan` successfully before every merge/release.
- [ ] Do not rely on a later repository visibility change to retract old public history.
- [ ] Keep private deployment material out of public source, build artifacts and browser bundles.
- [ ] Keep `main` as the consolidated development baseline; merge reviewed phase branches through pull requests after CI.

## Supabase setup
- [ ] Apply migrations `202611270001` through `202611270010` in filename order and run the public metadata seed after migrations.
- [ ] Load fresh private content using `npm run private:load` after migration 010.
- [ ] Verify RLS on every user-facing table.
- [ ] Verify challenge secrets and solutions cannot be selected by anon/authenticated roles.
- [ ] Verify a user cannot submit for another user or write their own score.
- [ ] Verify rate limiting and duplicate-solve behavior.
- [ ] Verify leaderboard opt-in and opt-out.
- [ ] Verify the public leaderboard counts only `challenge_solve` ledger events, excluding Academy, Operations and lab XP.
- [ ] Verify CTF, Operations and lab answer tables are private and completion records are user-owned.
- [ ] Verify migration 010 removed legacy answer columns and deactivated exposed CTF flags.
- [ ] Verify the service-role-only private answer setter RPCs cannot be called by anon/authenticated roles.
- [ ] Verify bcrypt Operations/lab checks, rate limits and advisory-lock behavior.
- [ ] Verify Academy and Operations XP cannot be written directly by browser clients.
- [ ] Verify `get_player_progress` returns only the authenticated user's records.
- [ ] Configure email confirmation, password recovery redirect URLs and password policies.
- [ ] Deploy the JWT-verified `delete-account` Edge Function with server-only service-role credentials.
- [ ] Verify account deletion removes profile, CTF, Academy, XP, lab and team records.
- [ ] Verify a caller cannot delete another account by changing request data.
- [ ] Verify profile edits cannot change the user's role or other protected fields.

## Frontend validation
- [ ] `npm run security:scan`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Test direct navigation and refresh on nested routes.
- [ ] Test mobile, keyboard and screen-reader navigation.
- [ ] Test no-Supabase browse mode and configured account mode.
- [ ] Verify no flags, service keys or private walkthroughs appear in built assets.

## Later Next.js/Vercel integration
- [ ] Copy the feature source from this repository only after review.
- [ ] Import generated namespaced CSS in the Next.js root layout.
- [ ] Mount the module at `/cybersecurity` with the matching basename.
- [ ] Configure only public Supabase variables in the browser environment.
- [ ] Apply migrations and seed the intended Supabase project.
- [ ] Verify Vercel preview routes, auth redirects, CSS isolation and scoring.
- [ ] Keep the main website's existing routes and deployments unchanged until approved.

## Hosted labs
- [ ] Provider architecture and threat model approved.
- [ ] No privileged containers, host mounts or public Docker socket.
- [ ] Default-deny network egress and strict resource limits.
- [ ] Session expiry, abuse limits and automatic teardown.
- [ ] Logging and incident-response process established.
- [ ] Independent security review completed before public activation.


## Company workspaces (migration 014)
- [ ] Apply 202612010014_company_workspaces.sql in staging.
- [ ] Run supabase/verification/014_company_workspaces.sql as database owner.
- [ ] Test workspace creation with two separate authenticated accounts.
- [ ] Verify a non-member cannot read another workspace's audit history.
- [ ] Verify invitations expire, are single-use and require the invited email address.
- [ ] Verify admin cannot invite another admin and non-admin roles cannot issue invitations.
- [ ] Verify ownership transfer is owner-only, updates the workspace creator reference and writes an audit event.
- [ ] Verify the former owner becomes an admin and can subsequently delete their account without orphaning the workspace.
