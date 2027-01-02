# Content Counting, Deduplication and Quality Standard

## Two independent targets
- **10,000+ CTF items:** individually addressable learner records. These may be playable CyberBreach challenges or external catalogue listings, but must be labelled accurately.
- **1,000+ challenges and labs:** distinct practical activities with a task, evidence/target, learner action, success criteria and validation. Only CyberBreach-playable or permission-cleared activities count.
- Do not add the two totals together.

## Counting matrix

| Record type | 10K CTF total | 1K practical total |
|---|---:|---:|
| Original playable CTF challenge | Yes | Yes |
| Permission-cleared imported challenge | Yes | Yes |
| External challenge listing with stable URL and category | Yes, marked external | No |
| Original dataset investigation with unique evidence and answer rubric | Yes | Yes |
| Distinct hands-on lab module | Yes | Yes |
| Cosmetic paraphrase of same question | No additional count | No additional count |
| Same challenge mirrored by multiple archives | One canonical record | One |
| Writeup, video, event page, course description | No | No |
| Raw PCAP, disk image, CVE, log row or dataset record | No | No |
| Difficulty variant | Only after human review confirms materially different evidence and reasoning | Same |

## Required fields
id, title, slug, content_type, discipline, subcategory, difficulty, estimated_minutes, learning_objectives, prompt_or_task, evidence_manifest, expected_output, validation_method, hints, explanation_ref, source_id, source_url, source_version, license_id, attribution, reuse_mode, safety_scope, dedupe_key, status, reviewer, created_at, updated_at.

External catalogue-only records require an external URL and an original concise description. Never reproduce proprietary challenge text.

## Deduplication
1. Exact upstream ID / canonical URL.
2. SHA-256 for artifacts and attachments.
3. Normalized title + event + category.
4. Semantic similarity review for paraphrased duplicates.
5. Human review for variants and multi-part tasks.

Duplicate source copies add provenance to the canonical record, not another count.

## Quality gates
- Stable ID and URL; rights decision complete.
- Correct category and difficulty; clear learner task.
- Expected answer and scoring independently tested.
- Progressive hints; no answer leakage.
- No live third-party target or real credential.
- No malware execution or dangerous payload.
- Browser-only experience: simulated terminal, simulated SIEM, synthetic evidence, safe isolated targets. No learner-side Node, npm, Python, Docker or local VM setup.
- Answers, flags and grading secrets remain server-side.
- Accessibility, mobile and keyboard checks complete.

## Dashboard counters
Report unique CTF catalogue records, playable CyberBreach CTFs, external listings, permission-cleared imports, original CTFs, practical challenges/labs, pending rights review, pending QA, and rejected/duplicate records. Do not present discovery leads as available challenges.