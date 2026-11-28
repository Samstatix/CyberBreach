# Supabase Edge Functions

CyberBreach uses two Supabase Edge Functions:

- `cyro-assistant` — authenticated teaching requests routed to a privately hosted Ollama-compatible chat endpoint.
- `delete-account` — verifies the signed-in user and deletes only that user's Auth account through the server-side admin client.

The repository root README is the source of truth for the full application setup. The production deployment gate is documented in [`docs/RELEASE_READINESS.md`](../../docs/RELEASE_READINESS.md).

## Requirements

- Supabase CLI compatible with the linked Supabase project.
- Deno for local function checks.
- A Supabase project with all migrations in `supabase/migrations` applied in filename order.
- The frontend's public Supabase URL and publishable/anon key configured separately in the web deployment.

## Configure function secrets

Set these secrets in the Supabase project. Never prefix them with `VITE_`, commit them, or expose them to browser code.

Required by both functions:
- `CYBERBREACH_ALLOWED_ORIGIN` — exact allowed browser origin, for example `https://cyberbreach.example.com`.

Required by `cyro-assistant`:
- `CYRO_OLLAMA_URL` — reachable HTTPS chat-completions-compatible Ollama endpoint.
- `CYRO_OLLAMA_MODEL` — model identifier already available on that endpoint.

Optional for `cyro-assistant`:
- `CYRO_OLLAMA_API_KEY` — bearer credential when the endpoint requires it.
- `CYRO_TIMEOUT_MS` — request timeout; the function clamps this to 10–60 seconds.
- `CYRO_MAX_TOKENS` — response token cap; the function clamps this to 100–800 tokens.

Required by `delete-account`:
- Supabase's server-side `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` function secrets. The service-role key must remain server-side.

Example:

```bash
supabase secrets set CYBERBREACH_ALLOWED_ORIGIN=https://cyberbreach.example.com
supabase secrets set CYRO_OLLAMA_URL=https://your-private-ollama-gateway.example.com/api/chat
supabase secrets set CYRO_OLLAMA_MODEL=your-tested-model
```

Do not paste real credentials into shell history, issue comments, pull requests, or chat transcripts. Use your secret manager's secure input flow for API keys.

## Deploy

From the repository root, after linking the intended Supabase project and applying migrations:

```bash
supabase functions deploy cyro-assistant
supabase functions deploy delete-account
```

Deploy only after the relevant secrets are configured. Keep the Ollama host private behind the HTTPS gateway; do not point browser code directly at Ollama.

## Local validation

```bash
deno check supabase/functions/cyro-assistant/index.ts
deno check supabase/functions/delete-account/index.ts
```

The repository CI runs these checks. Passing them validates function types, not the live Supabase secrets, database migration state, Ollama reachability, CORS origin, model availability, or account-deletion behavior. Verify those items against staging before production use.

## Security behavior

- Both functions reject browser origins other than the configured exact origin.
- Both require a verified Supabase bearer token.
- CYRO derives the learner identity from the verified JWT, reads only that learner's learning preferences and progress, applies database-backed per-user rate limits, and sends requests to the server-configured model endpoint.
- The browser never receives the Ollama API key or service-role key.
- Account deletion derives the user ID from the verified JWT; it never accepts a target user ID from the request body.

See [`docs/security-review.md`](../../docs/security-review.md) and [`docs/RELEASE_READINESS.md`](../../docs/RELEASE_READINESS.md) for the remaining staging and production verification requirements.
