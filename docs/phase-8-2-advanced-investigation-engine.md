# Phase 8.2 — Advanced Investigation Engine

This increment extends the Phase 8.1 Evidence Workbench, not the enterprise SOC or competitive scoring systems.

## Investigation lifecycle
1. Pin and reconstruct a UTC timeline across evidence sources.
2. Compare two case-specific hypotheses, assess support and confidence, cite evidence and explain alternatives.
3. Select a bounded defensive response, cite evidence, justify it and optionally review case-specific feedback.
4. Record limitations and concrete follow-up steps.
5. Export a versioned JSON handover with case/source identifiers, artifact digests, selected event records, claims, confidence and recommendations.

All three existing synthetic cases have authored reasoning and response prompts. The structured review requires three timeline events from at least two sources, valid nonduplicate citations, and substantive-length written sections. These checks measure structural completeness only, not analytical correctness. Feedback is instructional and available before export. The original evidence explorer, question checks and report functionality remain available. Drafts are local to the mounted case; switching or leaving clears them. No points, certifications, server persistence, live response actions or new verified lab counts are introduced.

## Verification
Run `npm run typecheck`, `npm test`, `npm run build` and `npm run security:scan` in a full checkout. The engine unit tests exercise fixture parsing, chronology, missing requirements, invalid citations, report provenance and state isolation. Browser acceptance: choose each case, pin events, assess hypotheses, choose a response, review feedback, complete the handover, export JSON, and reset. Validate that the original workflow still works.

## Future work
Independent content QA; richer evidence packs with verified provenance; optional authenticated draft sync under row-level security; private server-side assessment only after review. Never use this browser-visible practice rubric for ranking.
