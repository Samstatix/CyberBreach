# CyberBreach Learning and Challenge Quality Standard

## Learning experience
- Assume the learner may be new to the topic.
- Explain the concept in plain language before introducing dense terminology.
- Define essential technical terms at first use.
- Use small, worked examples and explain each step.
- Include a glossary and knowledge check for lessons.
- Connect the weakness, its impact and its mitigation.
- Keep explanations readable without removing technical accuracy.

## Phase 33 batch 1
- Expands the six original disciplines from three to five challenges each (30 total).
- Adds two new medium/hard static-evidence challenges per discipline.
- Every new prompt uses fictional evidence and includes a reproducible answer derivation, private walkthrough, defensive notes and reflection prompt.
- Challenge metadata is published through the migration; private answer material is never committed. Administrators must create an ignored private-content file with fresh unique flags and complete walkthroughs before loading the new challenge answers.

## Phase 107 — Multi-stage rooms and expert challenge drafts

- The Interactive Mission Room contains twelve guided investigations: six foundation rooms and six advanced rooms.
- Each advanced room has three sequential checkpoints. A checkpoint includes synthetic evidence, a task, three progressive hints, a verified explanation and a defensive/professional takeaway.
- Learners must verify a checkpoint before advancing. Switching rooms preserves answers and hints for the current browser session.
- Room exercises are practice-only. They do not award XP or competitive CTF points and do not contact real targets.
- Six additional expert CTF prompts are held as drafts, one per agreed category. Drafts are hidden from category counts and direct challenge routes.
- Draft metadata may be committed; flags, hashes and walkthroughs must never be committed.
- Promote a draft only after creating a fresh high-entropy flag, private reproducible walkthrough and defensive notes, then independently solving and testing the complete authenticated submission/reveal flow.
- Keep the exact-ID check for already-published challenge entries. Only explicitly selected draft entries with publishAfterProvision=true may be included in a private batch; the loader must verify that each exists as a draft, provision all private answers and walkthroughs, and then promote only those selected records.
- Keep browser catalogue entries marked draft until the separate local promotion command verifies the database status, active release-2 secret and private walkthrough for every challenge.

## Batch 2 — Beginner CTF release

- Adds an explicit easy tier to the database constraint and learner-facing difficulty taxonomy.
- Authors twelve original easy challenges: two each for Web Exploitation, Cryptography, Reverse Engineering, Binary Exploitation, Forensics and OSINT & Misc.
- Each challenge includes a fictional scenario, evidence artifact, objective, exact task, prerequisites, three progressive hints, safety boundary and private post-solve teaching material.
- Adds a twelve-lesson CTF Foundations Academy course, with two lessons aligned to each discipline.
- Restores seven previously authored Academy courses that were not included in the exported learner-facing course array. The exported catalogue now contains 17 courses and 55 lessons.
- New challenge metadata is inserted as draft. Flags, hashes and walkthroughs remain outside Git in the administrator-owned private-content file.
- The private loader retains exact matching for existing published challenges and supports explicit publishAfterProvision entries. It validates each selected draft, provisions its private answer and walkthrough, then promotes only those selected records.
- The local promotion command verifies all twelve database records, active release-2 secrets and private walkthroughs before changing the browser catalogue from draft to published.
- Do not merge or deploy the challenge catalogue as published until the migration, private loader and local promotion verification have all succeeded.

## Phase 108 — Connected learning pathways

- A recommended path should connect a relevant Academy course sequence, a goal-matched guided practice room and one or more related published CTF categories.
- Academy completion is read from the existing lesson-progress service; challenge completion is read from the existing verified progression service.
- Guided room completion is a local browser practice milestone only. It must not award XP, competitive points or imply a server-verified assessment.
- The recommended CTF shortcut is shown as ready only after the recommended course sequence and practice room are complete. This is a learning recommendation, not a restriction on the main CTF Arena.
- Keep local practice progress separate from Academy XP, scored lab tasks, Operations missions and competitive CTF solves.
- The operator skill tree must include all sixteen guided practice rooms and must use the published challenge catalogue only. Draft challenges must not appear in learner-facing progression.

## Challenge difficulty
- **Easy:** teaches one clearly scoped concept with a small, self-contained artifact and a direct, reproducible solve path. The learner should be able to complete it after the relevant beginner lesson.
- **Medium:** applies one core concept with a clear evidence trail.
- **Hard:** combines multiple concepts or requires the learner to adapt a technique.
- **Expert:** requires independent investigation, multi-step reasoning and validation.

Difficulty must come from reasoning, not missing instructions, arbitrary guessing or obscure flag formatting.

## Challenge package
Every published challenge includes:
- Stable ID and slug, category, difficulty, points and time estimate.
- Fictional scenario and explicit scope.
- Objective, task statement and supplied evidence or documented isolated environment.
- Prerequisites and three progressive hints.
- Reproducible intended solve path.
- Defensive explanation and reflection question.
- Tested flag digest and release/reset procedure.

## Scoring and solution security
- Never ship expected flags or full walkthroughs in the browser bundle.
- Store only flag digests in a private database table.
- Verify flags in a trusted database function using authenticated identity.
- Rate-limit submissions and make first-solve scoring atomic and idempotent.
- Store attempts without retaining plaintext submitted flags.
- Reveal walkthroughs only after the authenticated learner solves the challenge.
- Keep lesson completion separate from competitive points.

## Safety and privacy
- Use synthetic or explicitly licensed evidence.
- Never direct learners at real third-party targets.
- Keep OSINT subjects and places fictional; do not profile private individuals.
- Do not ask learners to submit personal credentials or confidential files.
- Real lab environments must be isolated, disposable and reviewed before public access.
- Include defensive lessons, not only offensive techniques.
