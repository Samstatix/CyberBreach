# Phase 101 — Student Battle Arena and Learning Tools

## What already existed

CyberBreach already has one identity system and a database. Do not create a second student database or install CTFd as a competing identity/scoring system.

- Supabase Auth: email/password sign-up, sign-in, password recovery and account deletion.
- PostgreSQL `profiles`: username, display name, profile privacy and leaderboard opt-in.
- `xp_ledger` and `get_player_progress`: server-synchronized learning progression.
- `challenge_solves` and `get_public_leaderboard`: verified individual CTF scoring and opt-in public leaderboard.
- `teams`, `team_members` and `get_public_team_leaderboard`: team creation, invite codes and opt-in team rankings.
- `competition_events`: scheduled individual and team competitions.

Students use the existing `/account` page. A successful Supabase Auth sign-up automatically creates a profile through the existing database trigger.

## Battle Arena

### Formats
- **Duel:** one student challenges another student's username.
- **Team war:** a team owner challenges another team by its slug. The invited team owner accepts.
- **Battle duration:** 5–60 minutes.
- **Challenge set:** 3–8 published challenges selected at invitation time.
- **Team size:** 2–4 students on each side. This small-team limit is enforced by the database when a war is issued and again when it is accepted.

- **Hybrid game loop:** real cybersecurity CTF flags decide tactical sector captures; category labels make the missions feel like objectives in a strategy battle rather than a plain quiz.

### Match lifecycle
`pending` → `active` → `completed`

An invited student or invited team owner can accept or decline. Acceptance snapshots the participants and starts the timer. Membership changes after acceptance do not change the battle roster. A battle is finalized when its end time is reached and a participant loads the battle snapshot or inbox.

### Scoring
- The first side to submit a correct flag for a challenge claims its battle points.
- A challenge can be claimed only once per battle, regardless of how many teammates submit it.
- Flags are verified on the server against private challenge hashes.
- Submissions are rate-limited. Plaintext flags are never stored.
- Battle points and win/loss records are separate from Academy XP and the global CTF leaderboard.
- On finalization, every participant receives 10 learning XP for a loss, 15 XP for a draw, or 25 XP for a win. The reward is written once per student per battle to the existing XP ledger.
- Battle wins unlock platform achievements: First Victory, Battle Veteran (five wins), and Team Operative (three completed team wars).
- A student receives normal global CTF XP only if it is their first-ever solve of that challenge.

### Rankings and privacy
Individual battle rankings include only profiles with `show_on_leaderboard=true`. Team-war rankings include only teams with `is_public=true`. Public rows contain display names/team names and aggregate match records, never emails. The existing account visibility preference controls individual visibility.

## Free tools strategy

| Tool | Intended use | Integration status |
|---|---|---|
| Supabase Auth + PostgreSQL | Student accounts, progress, teams, scores and match state | Already in use |
| Supabase Realtime | Battle state and solve notifications | Used by the Battle Arena; RPC snapshots remain authoritative |
| Monaco Editor | Code editor in guided programming and security labs | Recommended next integration |
| xterm.js | Browser terminal presentation for isolated lab sessions | Recommended next integration |
| H5P + Lumi | Authoring interactive lessons, quizzes, branching scenarios and interactive video | Recommended content-authoring workflow; player integration is a later task |
| OWASP Juice Shop | Deliberately vulnerable web application for isolated web-security labs | Recommended optional container-based lab |
| CTFd | Standalone CTF platform | Not installed: it would duplicate CyberBreach's existing challenge, account, team and leaderboard systems |

### Safe lab boundaries
Never expose a host shell or intentionally vulnerable application directly to the public internet. Run each practical lab in a disposable, isolated container or VM with CPU, memory, time and network limits. Disable outbound access by default, prevent access to host mounts and secrets, and destroy the environment after the session. xterm.js is only a terminal UI; it is not a secure execution sandbox.

H5P is free/open-source when self-hosted; the managed H5P.com service is separate. Lumi can be used to author and export H5P packages. Review licenses and hosting requirements before deployment.

## Deployment

1. Ensure Phase 100 and earlier migrations are merged and applied.
2. Apply `202612040017_student_battle_arena.sql`.
3. Apply `202612040018_battle_rewards_and_small_teams.sql`.
4. Deploy the frontend route `/battles`.
5. Run `037_student_battle_arena.sql` in staging.
6. Test duel invitation, accept/decline, flag submission, expiry, tie, 2–4 member team roster snapshot, balanced XP rewards, battle badges and leaderboard opt-in with test accounts and teams.
7. Validate Realtime subscriptions under the project's actual plan limits.

## Known MVP boundaries

- Opponents are invited by username or team slug; automatic matchmaking is not included.
- Battle completion is lazily finalized when a participant refreshes the battle inbox or snapshot after the timer expires.
- The current interface refreshes snapshots as a fallback, even when Realtime events are available.
- No external exploit targets or public shell execution are provided by this feature.
- No H5P player or Juice Shop container is deployed by this migration; those are separate, isolated learning-tool integrations.
