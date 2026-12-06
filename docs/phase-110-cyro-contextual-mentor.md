# Phase 110 — CYRO Contextual Mentor

## Objective

Make CYRO feel like a useful learning companion by adapting the suggested help to the learner's current CyberBreach area and maintaining a consistent, natural teaching voice.

## Context-aware guidance

The floating assistant now derives a small page guide from the current route and approved public curriculum metadata.

- Academy lesson pages show the course and lesson name, with actions to explain the lesson, check understanding and connect concepts.
- Academy course pages offer a course overview, a sensible starting lesson and a short quiz.
- Published CTF challenge pages show the challenge title, category and difficulty. CYRO can break down the brief, provide progressive hints and review prerequisites.
- CTF category pages offer category-specific methodology and fundamentals.
- Guided practice rooms identify the selected mission and active stage from the route query.
- Professional missions identify the selected case and stage.
- Other labs, Security Operations, Learning Progression, AI Security Research, Community and the dashboard each receive relevant quick actions.
- Unknown routes receive a useful general starting point.

These are optional, user-triggered suggestions. CYRO does not automatically send messages, interrupt a task or monitor user activity.

## Safe challenge context

For a published CTF challenge, the client sends only a small allow-listed metadata object: title, category, difficulty, summary, objective, prerequisites and tags. The Edge Function validates and bounds each field before including it in the model context.

Challenge artifacts, task answer strings, progressive hint text and flags are not sent through this new challenge-context object. The system instructions explicitly prohibit revealing flags, final answers or complete solutions. Existing server-side challenge verification and post-solve walkthrough access are unchanged.

## Stage-aware practice-room help

The practical mission context helper now accepts an optional stage index. CYRO receives the evidence and task for the stage selected in the URL instead of always receiving the first stage. Professional mission context already used the selected stage and now has matching route-specific quick actions.

## Companion personality and continuity

CYRO's system instructions now establish a consistent voice: warm, calm, curious, patient, concise and quietly confident. The prompt encourages specific acknowledgements, continuity within the supplied conversation, one useful next move and a different explanation method when a learner remains confused. It avoids forced praise, forced jokes, theatrical roleplay and claims of human emotion or awareness.

The conversation is still held in component memory only. CYRO does not claim cross-session memory. The page guide is derived from the current route and supplied curriculum metadata; it does not inspect the learner's screen or browser.

The repeated-confusion detector now uses word-boundary matching so phrases such as "I'm confused" and "I still don't understand" can trigger an alternative explanation after repeated signals.

## Validation

The page-guide tests cover Academy lessons, published CTF metadata boundaries, draft challenge exclusion, active guided-practice stages, professional mission stages and unknown routes. CI additionally runs the complete TypeScript, curriculum/application test, Edge Function validation, security scan, dependency audit and production build suite.

## Non-goals

- No cross-session chat history or long-term AI memory.
- No unsolicited pop-ups, automatic messages or activity monitoring.
- No anonymous AI chat or changes to Supabase authentication and rate limiting.
- No challenge flag, hidden answer or full-solution disclosure.
- No new database migration, scoring change, deployment or Vercel configuration change.
