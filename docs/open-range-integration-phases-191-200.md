# Phases 191–200 — Automated Dataset Intelligence & Open Cyber Range

## Implemented in this milestone
- Dataset provenance intake for the existing research dataset registry.
- Version, retrieval date, source URL, terms URL, format, attribution, SHA-256 and analyst-note fields.
- Licence decision states: unknown, link-only, permission-required and verified redistribution allowed.
- Local validation rules; redistribution claims require an explicit evidence citation.
- JSON manifest export. No automatic dataset downloads or third-party mirroring.
- Transparent five-part evidence rubric with duplicate reference removal and capped evidence bonus.
- Five guided learning tracks mapped to the open-resource catalogue.

## Phase roadmap
- **191 — Dataset Intake & Provenance:** source, version, date, checksum and licence evidence.
- **192 — Licence and Reuse Review:** explicit unknown/link-only/permission-required/verified states.
- **193 — Evidence Manifest Export:** portable JSON record beside the source artefact.
- **194 — Sigma Rule Practice Path:** YAML rule, test events and false-positive notes.
- **195 — YARA Rule Practice Path:** rules tested against harmless fixtures.
- **196 — Network Detection Path:** Zeek and Suricata offline analysis.
- **197 — External CTF Companion Workflow:** evidence-based proof without scraping provider platforms.
- **198 — Transparent Evidence Rubric:** objective, method, outputs, uncertainty and remediation.
- **199 — Competency Learning Tracks:** SOC/DFIR, detection, network, web/API and CTF fundamentals.
- **200 — Open Cyber Range Console:** combined provenance, scoring and learning path experience.

## Limitations
- The manifest validates field structure and internal consistency; it does not query a licence registry or independently prove legal permission.
- SHA-256 is recorded as supplied; the UI does not yet hash a selected dataset file in this console. Use the existing local evidence workbench to calculate hashes.
- Resource completion remains learner-submitted evidence. No third-party platform accounts are accessed or synced.
- Dataset downloading, mirroring and redistribution are intentionally not automatic.
