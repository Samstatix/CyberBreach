# Batch 2 — Beginner CTF expansion

## What is included

This batch adds twelve original beginner challenges, two in each CTF discipline:

| Discipline | Challenge 1 | Challenge 2 |
|---|---|---|
| Web Exploitation | The Session Cookie Check | The Analyst Permission Matrix |
| Cryptography | The Encoding Shelf | The Matching Digest |
| Reverse Engineering | The First Four Bytes | Follow the Safe Branch |
| Binary Exploitation | Five Bytes Over | Find the Missing Guard |
| Forensics | The UTC Timeline | The First Digest Mismatch |
| OSINT & Misc | Trust the Original Source | What the Metadata Cannot Say |

Every challenge has a synthetic scenario, evidence artifact, clear objective, reproducible task, prerequisites, three progressive hints, a safety boundary and a private after-solve walkthrough with defensive notes and a reflection question.

The CTF Foundations Academy course adds twelve lessons, two aligned to each discipline. The course is available in the learner-facing Academy catalogue.

## Release status

The twelve challenge records are intentionally committed as drafts. The learner-facing scored catalogue remains at 30 published challenges until the private answer release is completed. The existing six expert drafts remain untouched.

The private answer pack is distributed separately and must never be committed to Git. It contains twelve fresh high-entropy flags and private walkthroughs. The public artifacts contain Base64-encoded proof values as the intended beginner puzzle mechanic; the plaintext flags and their hashes remain out of the repository.

## Controlled release procedure

Run these steps from a trusted local administrator environment, preferably against staging first.

1. Apply the migration at supabase/migrations/202612150001_phase108_beginner_ctf_batch.sql to the intended Supabase project. This adds the easy difficulty tier and inserts twelve draft metadata records.
2. Download the private Batch 2 JSON file supplied with this development handoff. Do not place it in a tracked repository path.
3. Merge the private entries into the existing ignored administrator file:

   npm run private:merge:ctf-batch-02 -- /absolute/path/to/cyberbreach_ctf_batch_02_private_content.json

4. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY only in the trusted administrator shell. Never use a VITE_ variable or expose the service-role key to the browser.
5. Load the private answers and walkthroughs:

   npm run private:load

   The loader checks that the existing published catalogue still matches exactly, verifies that the twelve selected new entries exist as drafts, provisions all release-2 flag hashes and walkthroughs, and promotes only those selected records after successful provisioning. The six expert drafts remain drafts.
6. Verify the database release and update the browser catalogue:

   npm run private:promote:ctf-batch-02

   This command checks all twelve database rows, their published status, active release-2 secrets and private walkthroughs before changing the twelve local catalogue entries from draft to published.
7. Run tests, typecheck, security scans and the production build. Review the diff; commit the catalogue status change only after the verification command succeeds.
8. Deploy the frontend only after the database and private-answer release has succeeded.

## Safety and quality gates

- Do not commit the private answer pack, supabase/private-content.json, plaintext flags, flag hashes or walkthroughs.
- Do not promote a challenge if its evidence, intended solution and private walkthrough disagree.
- The challenge tasks use fixed fictional artifacts only. They do not direct learners at real services, people or networks.
- Keep each difficulty tier meaningful. Easy challenges teach one bounded concept; they should not be made artificially difficult by hiding instructions or relying on obscure formatting.
- The challenge points are 75 each. Hints do not reduce score.
- Test the complete authenticated submission, first-solve scoring, rate limiting and post-solve walkthrough reveal in staging before public release.

## Expected catalogue after release

| State | Count |
|---|---:|
| Published before Batch 2 | 30 |
| New easy challenges | 12 |
| Published after successful release | 42 |
| Existing expert drafts retained | 6 |
| Total catalogue records | 48 |

The post-release difficulty mix will be 12 easy, 12 medium, 12 hard and 6 expert published challenges.
