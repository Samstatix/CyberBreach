# CyberBreach Edge Functions

Start with the [clean setup guide](../../docs/FRESH_SETUP.md). Deploy from the repository root. Confirm the target project before each command.

## Account deletion

Deploy `npx supabase functions deploy delete-account --project-ref YOUR_PROJECT_REF`. The function reads SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY from the server runtime. Check that these are available in the hosted function. Never copy the service-role key into frontend settings. Test with a disposable account only.

## Optional tutor

Leave CYRO disabled until the database, access controls and provider are verified. Configure CYRO_OLLAMA_URL, CYRO_OLLAMA_MODEL and, if needed, CYRO_OLLAMA_API_KEY in the function environment. Deploy `npx supabase functions deploy cyro-assistant --project-ref YOUR_PROJECT_REF` to staging. Follow the shutdown instructions below. Do not expose the model endpoint to browser code.

Deploy event ingestion and vendor adapters separately only when those integrations are configured and reviewed.

## Shared browser-origin policy

Both `cyro-assistant` and `delete-account` use the same exact-origin setting: `CYBERBREACH_ALLOWED_ORIGIN`. Set it to the production site origin (scheme and host only). Do not use wildcard CORS. Preview deployments should use a separate environment and explicit origin value rather than weakening the production allow-list. Requests without an Origin header are intended only for trusted server-to-server use and must still carry valid user authentication.


## CYRO authenticated rate limits

Migration `202611280013_cyro_rate_limits.sql` enforces a database-backed per-user limit of 20 requests per fixed minute window and 200 requests per fixed hour window. The Edge Function calls the RPC after JWT verification and fails closed if the rate-limit service is unavailable. Browser roles cannot read or modify the counter table directly. Apply migration 013 before deploying the updated Edge Function. These limits are per account; gateway-level abuse monitoring and operational alerting remain required.

## CYRO availability and shutdown

Conversation is off by default. First verify the authenticated function in a separate staging project. Set CYBERBREACH_ALLOWED_ORIGIN to an exact HTTPS origin without trailing slash, CYRO_ENABLED=true on the Edge Function and the existing model settings. The model URL cannot contain credentials, a query or a fragment. Supply authentication through the server-side API key. Responses over 128 KiB are rejected even when streamed.

After service checks pass, build the standalone client with VITE_CYRO_ENABLED=true or the embedded client with NEXT_PUBLIC_CYRO_ENABLED=true. The launcher also requires Supabase configuration. For shutdown disable CYRO_ENABLED at the function first, verify a 503 for a same-origin POST, then rebuild with the public flag removed. A client switch alone cannot disable direct API calls. Existing releases need the updated function deployed before they honor the backend switch. No automatic retry occurs. Confirm the disabled client can complete a lesson without calling the model.
