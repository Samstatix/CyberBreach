# Phase 16 — Threat Hunting Workbench

## Goal

Expose the repository's existing threat-hunting, Sigma-style and YARA-style training engines through a coherent learner-facing SOC investigation workspace.

## Included

- Three guided hunt scenarios using the synthetic security event dataset.
- Allow-listed query console supporting AND-combined conditions, equality, inequality, contains and numeric comparisons for byte counts.
- Explicit query limits and rejection of unsupported syntax and unknown fields.
- Event-level result inspection across identity, endpoint, DNS, proxy, cloud, network and email telemetry.
- Analyst interpretation notes and downloadable text hunt report.
- Constrained Sigma-like YAML parser and rule test against synthetic event records.
- Constrained YARA-like string rule parser and test against harmless synthetic text samples.
- MITRE ATT&CK detection coverage view that explicitly shows covered, partial and gap states.
- Learner-facing `/labs/threat-hunting` route linked from the original evidence lab library.
- Existing regression coverage for query parsing, unsafe syntax rejection, Sigma/YARA subsets and coverage gaps.

## Safety and interpretation

All records and samples are fictional. The query language is allow-listed and does not execute SQL, shell commands, arbitrary code or network requests. Sigma/YARA parsers support limited educational subsets and are not full standards implementations. No production telemetry, SIEM integration, endpoint scan, credential test or response action is performed. Detection matches and ATT&CK mappings are investigative leads, not proof of compromise.

## Verification

Run focused threat-hunting tests, full `npm test`, `npm run typecheck` and `npm run build` against the exact PR head. Complete browser accessibility, usability and content review before merge.
