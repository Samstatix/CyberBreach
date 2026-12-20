# Phase 9 — SOC Analyst Simulation
A browser-only shift preview in /labs/original-evidence. Six distinct synthetic alerts arrive in six manually controlled simulated minutes. The queue supports text search, sensor severity and review-state filters. Learners inspect evidence, assign an analyst priority, choose a disposition and response, select decisive record IDs and record rationale. A submitted decision locks; feedback checks four rubric fields and explains the expected outcome. The written rationale is not graded. All six alerts must be reviewed to finish; the clock alone cannot complete a shift.

- Six original alert scenarios: identity false positive, unapproved cloud grant, endpoint telemetry gap, unauthorized data export, verified backup recovery, and unexplained service identity activity.
- Eighteen fictional evidence records; no network actions, actual data, credentials, live telemetry or executable commands. Response choices are simulated, not operational.
- Browser-only session state, reset confirmation, JSON shift export. Not account synced and not competitive scoring. Client-side expected answers are visible in the bundle.
- Tests cover time bounds, future alerts, independently specified decisions, completion, locking, rubric checks, malformed responses, and fixture integrity.
- These are unreviewed practice scenarios, not six verified substantial labs. Human review and usability testing remain before release. Next: separate multi-case scenario packs, richer timeline correlation, instructor review, and a dedicated SOC route/navigation after review.
