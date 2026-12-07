# Phase 115 — Investigation and Evidence Board

## Purpose

Give learners a safe workspace to review a fictional incident record, compare competing explanations and understand why evidence limitations matter.

## Case: The Signal at the Edge

The board contains six synthetic records: an authentication sequence, DNS telemetry, endpoint process alert, maintenance record, witness statement and resolver configuration snapshot. Every item has a source, observation time, description and explicit limitation.

Three hypotheses are available:
- Possible identity misuse
- Possible benign maintenance activity
- Possible telemetry or configuration artifact

Each hypothesis links to records as supporting, challenging or contextual evidence. These relationships are investigation prompts, not an automated verdict or confidence score.

## Learner experience

- The `/investigation` route provides an evidence register and hypothesis workspace.
- Learners can mark source records reviewed.
- Learners can compare the evidence links for each hypothesis.
- Review marks persist in local browser storage under separate guest and authenticated-account keys.
- The interface explains that the case is unresolved and that evidence requires corroboration, provenance and context.
- CYRO provides investigation-specific guidance for separating observations from conclusions, comparing hypotheses and choosing safe follow-up checks.

## Safety and integrity

All records are fictional, fixed training data. No real people, accounts, organisations, networks or systems are represented. No external target is contacted. Learner review marks do not modify evidence or create server-side case records. The board does not assert guilt or automatically select a hypothesis.

## Validation

Unit tests validate unique evidence IDs, complete hypothesis references, local review-ID sanitization, account/guest storage isolation and evidence-link resolution. CYRO route tests cover uncertainty-aware evidence coaching. CI must pass before merge.
