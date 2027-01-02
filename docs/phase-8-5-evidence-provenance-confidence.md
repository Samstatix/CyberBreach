# Phase 8.5 — Evidence Provenance & Integrity

## Delivered
- Browser-side SHA-256 verification of each bundled evidence artifact against its declared manifest digest.
- Per-artifact status: verified, mismatch, unavailable or invalid manifest.
- Event counts per evidence artifact and total source coverage.
- Dedicated provenance view in the Advanced Investigation Engine.
- Explicit separation between file integrity, source authenticity, collection independence, completeness and analyst confidence.

## Trust boundaries
A matching SHA-256 digest proves only that the bytes currently bundled match the digest declared in the manifest. It does not authenticate the original collector, source system, timestamp accuracy, chain of custody or completeness. Distinct filenames do not prove independent collection. The engine does not derive an analyst confidence rating from integrity results.

## Verification
Tests include the standard SHA-256 known vector, per-file event coverage, tampered bytes, malformed digest declarations and unavailable Web Crypto.
