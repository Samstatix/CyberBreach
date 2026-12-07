# Phase 115 — The Evidence Archive

## Purpose
Give learners a case-board view of the synthetic evidence they have actually unlocked through completed story-campaign chapters. Keep timelines grouped by their fictional source rather than combining unrelated clocks.

## Learner experience
- Add `/evidence`, linked from the main navigation.
- Show collected evidence from completed chapters and clearly identify material that remains locked.
- Filter the archive by Sentinel, Phantom and Rogue campaign.
- Preserve each campaign's chapter order and original evidence lines.
- Parse a timestamp only when the source line contains one; never invent a time.
- Provide four working hypotheses for learners to assess: the sealed Sentinel archive, Phantom responsibility, Protocol rule failure and Cloudfall's origin.
- Let learners mark a hypothesis unresolved, supported or challenged. These are private working assessments, not official story facts.

## Evidence boundaries
- The board reads the existing account-linked campaign completion snapshot.
- All evidence is synthetic and comes from the public campaign catalogue.
- Evidence from different fictional organisations is not combined into one timeline.
- A completed chapter reveals its published evidence; locked chapters remain visibly unavailable on the board.
- Hypothesis assessments are stored locally in the current browser and clearly labelled as not synchronized to the learner's account.
- The archive does not infer attribution, causality or guilt.

## Validation
Unit tests cover empty archives, per-chapter unlocking, campaign completion, source grouping, timestamp parsing, invalid completion IDs and the hypothesis evidence boundaries.

## Release
No database migration is introduced. No production deployment or live target access is performed.
