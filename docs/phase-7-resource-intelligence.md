# Phase 7 — Automated Resource Intelligence

## Scope
Phase 7 introduces allowlisted, metadata-only GitHub repository connectors. It discovers upstream repository identity, default branch, latest commit and update time. It does not download repository trees, challenge payloads, writeups, binaries, datasets or executable content.

## Pipeline
1. Read the reviewed connector manifest.
2. Validate provider, repository slug and exact API host.
3. Fetch repository metadata from GitHub's public REST API.
4. Fetch the latest commit metadata for the default branch.
5. Enforce HTTPS, exact host allowlist, redirect denial, timeout and response-size limits.
6. Emit discovery-candidate JSONL records with rights pending and all content-count flags false.
7. Feed records into the existing source-candidate validator and human review queue.

## Operational controls
- No user-supplied URLs, arbitrary hosts, URL redirects or dynamic endpoint templates.
- No repository archive, raw file, git clone or recursive tree download.
- No tokens or credentials required for the public metadata connector.
- A GitHub rate-limit response is a retry-later condition, not a reason to bypass controls.
- Connector output is discovery metadata, never a challenge or lab.
- Licence checks must be performed at repository and individual asset level before any reuse.
- Source commits are pinned to support change detection and provenance.

## Run
`npm run connectors:github` emits candidate JSONL to standard output.
Pipe the output to a file only after reviewing the run, then validate it with:
`node scripts/validate-source-candidate-index.mjs <candidate-file.jsonl>`

## Next extensions
Add dedicated adapters for NIST CFReDS metadata, Digital Corpora catalogue metadata, CIC dataset catalogue pages and approved RSS/JSON feeds. Each adapter must have its own host allowlist, parser, size limits, test fixtures and rights status defaults. Do not add generic URL crawling.
