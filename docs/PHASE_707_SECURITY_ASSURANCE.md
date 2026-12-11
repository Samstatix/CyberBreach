# Phase 707 — Security assurance and software supply-chain visibility

## Objective

Add repeatable security checks to CyberBreach's own development lifecycle. The workflow is deliberately separate from the learner-facing cybersecurity curriculum: it scans the repository that ships the learning platform.

## Implemented workflow

`.github/workflows/security-assurance.yml` runs for pull requests to `main`, pushes to `main`, and manual dispatch.

| Control | Tool | Gate |
|---|---|---|
| Git-history secret detection | Gitleaks | Blocking |
| Dependency vulnerability audit | npm audit | Blocking for high/critical findings |
| Software bill of materials | npm CycloneDX SBOM | Retained report |
| Static application security analysis | Semgrep security-audit + secrets rules | Report-only baseline |
| Filesystem, dependency, secret and IaC scan | Trivy | Report-only baseline |
| Workflow contract regression | Node test | Blocking |

The workflow requests read-only repository permissions, checks out complete Git history for secret detection, avoids dependency lifecycle scripts during the SBOM job, uses bounded execution time and retains machine-readable reports for 14 days.

## Reviewed historical scanner baseline

The first full-history scan reported six `generic-api-key` matches. A later scan passed after applying only the six reviewed fingerprint exceptions. The first Semgrep image tag was also found not to exist; the workflow now uses Semgrep's documented official container image and must be re-run to verify that scan. The redacted report was reviewed by file, commit and line. The matches are non-secret test fixture strings and UI/lesson identifiers, plus a documentation phrase; no credential value was exposed in the redacted report. Their exact Gitleaks fingerprints are listed in the root `.gitleaksignore` so only these six historical occurrences are suppressed. Do not add broad path or rule exclusions. Any changed fingerprint or new finding must be reviewed independently. If a real credential is identified, revoke/rotate it immediately and then remove the historical value as appropriate.

## Why some scans are report-only initially

A scanner finding is not automatically an exploitable vulnerability. Semgrep and Trivy are initially report-only so maintainers can triage false positives, establish a baseline and fix real issues without silently suppressing results. After review, selected rules should become blocking gates with documented exceptions and expiry dates.

Gitleaks and the high/critical npm audit remain blocking. Gitleaks writes a redacted JSON report to the restricted workflow artifact; the workflow continues through the remaining scans, uploads available evidence, then fails the job if the historical scan found matches. This avoids losing diagnostic evidence when the first scanner detects a problem. Any real credential exposure requires immediate revocation/rotation; deleting a file or rewriting a commit does not invalidate a leaked credential.

## Important limitations

- This workflow is a source-repository assurance layer, not a penetration test or proof of production security.
- It does not scan the live Vercel deployment, Supabase project, Ollama host, DNS configuration or external service accounts.
- A clean scan does not prove that authorisation, RLS, tenant isolation or business logic is correct.
- GitHub Actions in this workflow are pinned to reviewed immutable commit SHAs. Gitleaks, Semgrep and Trivy are pinned by verified image digests from successful CI pulls. GitHub Actions are also pinned to immutable commit SHAs.
- The generated SBOM is evidence for the checked-out dependency graph; it does not certify every transitive package as safe.
- Reports may contain sensitive paths or findings. Keep access to workflow artifacts limited to trusted maintainers and never publish raw reports containing secrets.

## Acceptance checklist

- [ ] Confirm the workflow runs on a test pull request and on `main`.
- [ ] Review the restricted, redacted Gitleaks JSON artifact; confirm real findings and rotate any exposed credentials.
- [ ] Triage every Semgrep and Trivy HIGH/CRITICAL finding.
- [ ] Review the generated CycloneDX SBOM and dependency licence obligations.
- [ ] Convert reviewed, high-confidence Semgrep/Trivy rules into blocking gates.
- [ ] Pin Docker images by digest and GitHub Actions by immutable SHA.
- [ ] Confirm repository branch protection requires the security-assurance job before merge.

**Status:** workflow and regression contract added in this phase branch; execution and production branch-protection configuration must be verified after the PR is opened. No security certification is claimed.


## Verified CI evidence — 11 December 2026

The workflow completed successfully on commit `dc2b3db60ca310a605772aca266a4abe0d8f0f39` in pull-request CI.

| Check | Observed result |
|---|---|
| Gitleaks full-history scan | 0 unexcepted findings; six reviewed historical false-positive fingerprints are narrowly ignored |
| Semgrep | 0 findings; 0 scan errors |
| Trivy HIGH/CRITICAL filesystem, dependency, secret and IaC scan | 0 findings |
| npm high/critical dependency audit | Passed |
| CycloneDX SBOM | Generated with 65 components |
| Security workflow contract tests | Passed |
| Existing application CI | Typecheck, application tests, dependency audit, production build and emitted-bundle leak scan passed |

This is evidence for the exact repository commit and the scanners/configurations listed above. It is not evidence that the live Supabase, Vercel, DNS, Ollama or account-level security settings have been independently verified. Semgrep and Trivy remain report-only until maintainers review the scanner configuration and establish an exception process.
