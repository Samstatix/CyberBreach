# Phase 106 — Story Campaign System

## Purpose
Introduce multi-chapter, evidence-led learning campaigns that connect the existing Academy and Cyber Labs experiences without replacing individual missions.

## Learner experience
- Three original campaigns: Signal in the Noise (Sentinel), The Glass Protocol (Phantom), and Cloudfall (Rogue).
- Three chapters per campaign, with a briefing, synthetic evidence, a decision point, optional hint, debrief and learning point.
- Chapters unlock in order. Returning learners can reopen completed chapters.
- The Campaign Hub is available at `/campaigns` and linked from Cyber Labs.
- Campaigns are available to all learning paths; the path label is thematic, not an access restriction.

## Progression and security
- The browser catalogue contains chapter content and choice labels only. Correct choices are provisioned separately and stored as bcrypt hashes in `campaign_step_secrets`.
- `complete_campaign_step` derives the learner from `auth.uid()`, validates the answer server-side, checks the previous chapter, rate-limits attempts, records outcomes and awards idempotent personal XP.
- Campaign XP uses the `campaign_step_complete` ledger event and is deliberately excluded from the existing faction-contribution event allow-list and competitive CTF scoring.
- Completion rows are readable only by the owning learner. Direct browser writes to catalog, secrets, attempts and completion tables are revoked.
- Guest users can preview campaign content but must sign in to submit decisions and synchronize progress.

## Deployment
1. Apply `supabase/migrations/202612070001_story_campaign_system.sql`.
2. Add exactly nine `campaignSteps` answer entries to the ignored local `supabase/private-content.json` file, one for each chapter. The tracked example file shows the required shape with placeholders. Use only a valid choice ID from that chapter; the private-content loader rejects missing, duplicate, unknown or invalid step/choice IDs. Never commit the real private file or its correct-choice values.
3. Run `npm run private:load` in a trusted administrator shell with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The loader sends each choice to the service-role-only `set_private_campaign_step_answer` RPC, which stores only a bcrypt hash.
4. Run `npm run security:scan`, `npm run typecheck`, `npm test` and `npm run build`.
5. Verify all nine secret rows exist in staging and test chapter unlock, incorrect/correct decisions, retry after an incorrect choice, duplicate submission, rate limiting and account isolation. Do not enable campaign submissions in production until all nine answers have been provisioned.

## Boundaries
All three campaigns are offline fictional exercises. The Glass Protocol does not send HTTP requests or target real websites. Cloudfall does not connect to a cloud provider. Signal in the Noise does not contact identities, endpoints or IP addresses. Campaign completion is a learning record, not a professional certification or evidence of real-world system compromise.
