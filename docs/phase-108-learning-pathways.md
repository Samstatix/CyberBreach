# Phase 108 — Connected Learning Pathways

## Objective

Connect CyberBreach's Academy, browser-based practice rooms and CTF Arena into a clear learning journey without merging their distinct scoring and verification rules.

## Learner journey

**Academy → Guided Practice → CTF**

1. The learner selects experience level, learning goal and weekly study time in the existing Learning Path Finder.
2. CyberBreach recommends a course sequence using the existing Academy curriculum.
3. The result shows the learner's verified lesson completion count and a goal-matched practice room.
4. The learner completes the room's final checkpoint to record a local practice milestone.
5. The recommended CTF category shortcuts become available when both the recommended course sequence and practice room are complete.

The CTF Arena remains accessible independently from the main navigation. The pathway's CTF state is a recommended learning sequence, not a site-wide access-control rule.

## Goal mappings

| Learning goal | Guided practice room | Recommended CTF category |
|---|---|---|
| Defend systems | Incident Containment | Forensics |
| Secure websites and APIs | Web API Authorization | Web Exploitation |
| Ethical security testing | Web API Authorization | Web Exploitation, Binary Exploitation |
| Investigate digital evidence | Digital Forensics Timeline | Forensics, OSINT & Misc |
| Build security engineering skills | Pipeline Trust Review | Reverse Engineering, Cryptography |

Each recommendation resolves against the actual mission and published challenge catalogues. Draft CTF entries are not counted or linked.

## Practice progress and scoring boundaries

- Completing the last correct checkpoint in a guided room stores its mission ID in browser local storage.
- The learner can revisit a completed room or reset its local completion.
- The operator profile reads the same local practice milestones and displays a dedicated Guided Practice Rooms skill tree.
- Local practice progress does not synchronize across devices, does not award XP, does not award leaderboard points and is not a server-verified assessment.
- Academy lesson completion continues to use the existing Academy progress service.
- CTF solves continue to use the existing authenticated, server-authoritative challenge verification and scoring flow.
- Existing Operations missions and scored lab tasks remain separate progress types.

## CTF draft visibility

The skill-tree challenge helper now reads from `getPublishedChallenges()` rather than the raw catalogue. This closes a learner-facing visibility gap in which unpublished expert drafts could otherwise appear in operator skill trees even though the CTF category page and direct challenge route correctly excluded them.

## Validation

Automated tests cover:
- Goal-specific course, room and CTF category mappings.
- Real room IDs and published challenge counts for every recommendation.
- Local completion, deduplication, invalid-value filtering and room reset.
- Twelve guided practice nodes in the operator skill tree.
- Published-only challenge nodes, with draft slugs excluded.
- Existing Operations and Linux lab skill-tree mappings.
- Existing lesson and CTF progress models remain unchanged.

## Non-goals

This phase does not introduce a new database table or Supabase migration, does not sync guided practice completion across devices, does not award XP for local practice, does not change CTF scoring, does not publish expert drafts, and does not modify Vercel or production Supabase configuration.
