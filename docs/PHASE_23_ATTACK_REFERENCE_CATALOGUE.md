# Phase 23 — MITRE ATT&CK Reference Catalogue

## Scope
Adds a versioned, queryable ATT&CK Enterprise technique reference catalogue and validates analyst technique mappings against active catalogue entries.

## Catalogue contents
The initial seed is a curated starter subset, not the complete MITRE ATT&CK Enterprise dataset. It includes technique and sub-technique IDs, names, descriptions, tactics, platforms, data sources, detection guidance, canonical ATT&CK URLs and parent relationships.

## Features
- Search by technique ID, name or description.
- Filter by tactic.
- Browse platforms and data sources.
- Open canonical ATT&CK reference pages.
- Validate up to 20 technique IDs at a time.
- Reject unknown, revoked or deprecated IDs when new assessments are saved.
- Keep ATT&CK technique mapping distinct from actor attribution and IOC confidence.

## Security
- Catalogue table has RLS enabled and direct browser table privileges revoked.
- Authenticated users read through bounded RPCs.
- Technique validation runs in the database and a trigger protects assessment writes regardless of client behaviour.
- Existing tenant-scoped assessment permissions remain unchanged.

## Catalogue limitations
The seed is curated and intentionally limited. It must not be described as a complete or continuously synchronized ATT&CK release. Before production use, maintainers should import and validate an official MITRE ATT&CK Enterprise release, preserve its version, and reconcile revoked/deprecated entries. Detection guidance in the starter subset is concise operational guidance, not a complete detection analytic.

## Verification
1. Apply Phase 21 and Phase 22 prerequisites before this migration.
2. Verify catalogue RLS and RPC grants.
3. Test technique search, tactic filters and result limits.
4. Test known, unknown, malformed, deprecated and revoked IDs.
5. Test assessment writes with known and unknown technique IDs.
6. Verify sub-technique parent relationships and canonical links.
7. Run application typecheck, tests, build and browser checks.
