# CyberBreach public-data, metadata and disclosure policy

## 1. What is public by design

The browser receives HTML, JavaScript, CSS, images, public route names and public client configuration. A user can inspect these using browser developer tools. This is normal for a web application and cannot be hidden by minification, obfuscation or robots.txt.

The Supabase publishable/anon key is designed to be public. It must be paired with correct Row Level Security, least-privilege grants and server-side authorisation. A service-role key, database password, private model API key, signing secret, cloud credential or private key must never enter browser code, HTML metadata, source maps, public assets or logs.

## 2. Metadata classification

### Public metadata
- Product name, public description, public social preview, public learning routes.
- Public curriculum titles and public challenge descriptions that are intentionally published.
- Public dataset names, publisher names, official links and dataset update timestamps.

### Internal metadata (do not expose without an explicit product decision)
- Internal hostnames, private IPs, database names and connection strings.
- Deployment environment names, internal service topology, non-public API routes and debug endpoints.
- Source maps for production bundles where they reveal implementation details not intended for public distribution.
- Internal issue identifiers, deployment identifiers, staff contact details and operational notes.

### Secrets and personal data (never public)
- Service-role/API secrets, private keys, passwords, access tokens and signing material.
- Learner email addresses, private progress, team membership, private messages, submissions and account identifiers where not intentionally public.
- CYRO prompts or transcripts containing personal or confidential information.
- Private challenge flags, hashes, answer maps and walkthroughs.

## 3. Public data library

The initial public library is a curated link catalogue, not a mirror or bulk redistribution service. It identifies the publisher, intended learning use and safe-handling caveat. Before downloading, caching, indexing or redistributing a dataset, maintainers must review the publisher's licence, terms, rate limits, attribution, update cadence and privacy implications. Every catalogue record should carry a licence/reuse status, format, publisher update cadence and retrieval or review date when the data is mirrored. A source marked review-required must remain a link-out only until the exact terms are checked; an open label is not a substitute for retaining the licence text and attribution.

Threat feeds and malware samples are untrusted. Never auto-open indicators, execute samples, or serve malware from CyberBreach's origin. Start with metadata and hashes. Any sample-based exercise must use a separately isolated, disposable environment.

## 4. Error handling and telemetry

- Public error pages must not reveal stack traces, SQL errors, tokens, internal paths, request headers or personal data.
- Error references should be random or opaque and must not encode user IDs, timestamps of sensitive actions or server internals.
- Production telemetry must be first-party, minimised, access-controlled, rate-limited and retention-limited.
- Do not ship exception details to third-party analytics by default.
- Keep detailed diagnostics in access-controlled server logs with secrets and personal data redacted.

## 5. Indexing is not access control

robots.txt, noindex, hidden navigation, route guards and frontend code obfuscation do not secure data. Sensitive records must be protected by backend authentication, row-level security, explicit authorisation, least-privilege database grants and negative cross-account tests.

## 6. Release checks

- Inspect HTML metadata, headers, source maps, manifests, JS/CSS bundles and static assets.
- Run secret scanning against the full Git history and actual production build output.
- Confirm no privileged keys or internal endpoints appear in the browser.
- Verify RLS and role boundaries using separate test accounts.
- Verify public pages are crawlable and private pages do not leak data even if requested directly.
- Review legal/licensing terms before public dataset redistribution.

## 7. Live CISA KEV feed

The public-data page can load the CISA-maintained `cisagov/kev-data` JSON mirror on explicit user action. The browser request omits credentials, uses a fixed HTTPS host/path, applies a 12-second timeout and a 12 MB response limit, validates the expected schema and CVE identifiers, and renders all upstream strings as React text. It does not fetch arbitrary URLs supplied by feed records. The mirror is a convenience delivery path; CISA's catalogue remains the authoritative publisher. A failed or stale feed must be clearly labelled rather than silently treated as current.


## 8. Dataset provenance requirements

For every mirrored or cached dataset, retain a machine-readable manifest with: publisher and canonical URL, dataset and release/version identifier, retrieval timestamp (UTC), file name and media type, SHA-256 checksum, exact licence URL and licence text/version, attribution requirements, privacy/de-identification notes, transformation history, and responsible reviewer. Never silently overwrite a dataset version. Keep raw source material immutable and derive classroom subsets as separate, checksummed artefacts. For link-only resources, display the publisher, intended learning use, safe-handling note and a clear statement that CyberBreach does not host or certify the source data.
