# Supabase Edge Functions

CyberBreach uses two Supabase Edge Functions:

- `cyro-assistant` — authenticated teaching requests routed to a privately hosted Ollama-compatible chat endpoint.
- `delete-account` — verifies the signed-in user and deletes only that user's Auth account through the server-side admin client.

The repository root README is the source of truth for full application setup. The production deployment gate is documented in [`docs/RELEASE_READINESS.md`](../../docs/RELEASE_READINESS.md).

## Requirements

- Supabase CLI compatible with the linked project.
- Deno for local function checks.
- All migrations in `supabase/migrations` applied in filename order.
- Frontend public Supabase URL and publishable/anon key configured separately in the web deployment.

## Function secrets

Never commit secrets, expose them to browser code, or prefix them with `VITE_`.

Both functions:
- `CYBERBREACH_ALLOWED_ORIGIN` — exact allowed browser origin (scheme and host only).

`cyro-assistant`:
- `CYRO_OLLAMA_URL` — reachable HTTPS Ollama-compatible chat endpoint.
- `CYRO_OLLAMA_MODEL` — model identifier available on that endpoint.
- Optional: `CYRO_OLLAMA_API_KEY`, `CYRO_TIMEOUT_MS` (10–60 seconds), and `CYRO_MAX_TOKENS` (100–800).

`delete-account`:
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` server-side function secrets. Never expose the service-role key to the browser.

Configure secrets through the Supabase dashboard or CLI secret manager. Do not paste real credentials into shell history, issue comments, pull requests, or chat transcripts.

## Deploy

From the repository root, after linking the intended project, applying migrations, and configuring secrets:

```bash
supabase functions deploy cyro-assistant
supabase functions deploy delete-account
```

Keep Ollama private behind the HTTPS gateway; browser code must never call Ollama directly.

## Local validation

```bash
deno check supabase/functions/cyro-assistant/index.ts
deno check supabase/functions/delete-account/index.ts
```

CI runs these checks. Passing them validates function types, not live secrets, migration state, Ollama reachability, CORS configuration, model availability, or account-deletion behavior. Verify those items against staging before production use.

## Security behavior

- Both functions reject browser origins other than the configured exact origin and require a verified Supabase bearer token.
- CYRO derives learner identity from the verified JWT, reads only that learner's preferences and progress, applies database-backed per-user rate limits, and calls the server-configured model endpoint.
- The browser never receives the Ollama API key or service-role key.
- Account deletion derives the user ID from the verified JWT; it never accepts a target user ID from the request body.

See [`docs/security-review.md`](../../docs/security-review.md) and [`docs/RELEASE_READINESS.md`](../../docs/RELEASE_READINESS.md) for staging and production verification requirements.
