# Phase 5 — substantial lab factory

Status: development branch. All new records are candidates, not published inventory.

## Purpose
Phase 4 provides 10,000 deterministic self-check practice instances. They are useful drills, but they are not 10,000 independently authored CTFs. This phase grows the real lab catalogue through evidence-rich, multi-step investigations.

## Acceptance contract
Every substantial lab must include a stable ID, measurable learning objectives, named evidence files, at least three distinct tasks with expected evidence, three progressive hints, a rubric with three criteria, reset instructions, explicit execution/network boundaries, credential and personal-data declarations, source/version, rights and attribution, plus artifact, solution and safety verification by a named independent reviewer before approval.

Competitive answers remain server-authoritative. Client-visible self-check answers never award competitive points. The validator is a structural gate only; passing does not prove correctness, licence validity or runtime safety. Valid records remain candidates until human review.

## 1,000-lab portfolio allocation
These are planning targets, not inventory claims. Each lab receives exactly one primary domain.

| Primary domain | Target |
|---|---:|
| SOC, log analysis and detection engineering | 140 |
| Digital forensics and incident response | 130 |
| Network analysis and protocol investigation | 100 |
| Web application security | 100 |
| API and identity security | 80 |
| Cloud and Kubernetes security | 100 |
| Linux and Windows administration/defence | 90 |
| Malware triage and reverse engineering | 70 |
| Mobile, IoT and embedded security | 60 |
| DevSecOps and software supply chain | 60 |
| OSINT, threat intelligence and GRC | 70 |
| **Total** | **1,000** |

AI/LLM security is cross-tagged within web/API, cloud and DevSecOps until a separate primary allocation is approved. Cross-tags do not increase totals.

## Dataset transformation workflow
1. Discover canonical publisher, title, version, format, size and discipline.
2. Review exact dataset terms, attribution, privacy, malware handling and redistribution conditions. Quarantine uncertain material.
3. Pin a version and checksum. Keep large binaries out of Git; host only where terms and security controls permit.
4. Document a reproducible subset or synthetic derivative and preserve the transformation script.
5. Author an original scenario, evidence questions, expected findings, hint ladder, rubric and reset.
6. Independently reproduce expected findings against pinned evidence; add positive/negative tests where appropriate.
7. Scan files, remove secrets/PII, assess active content and prohibit unsafe live targets or outbound callbacks.
8. Publish only after review; keep competitive answers server-side; record retirement conditions.

## Factory lanes
- Original synthetic investigations: authored by CyberBreach and labelled synthetic.
- Public-dataset transformations: dataset-specific rights/privacy checks; never copy upstream prompts or answer keys.
- Permissively licensed imports: pin commit and individual artifact licence; preserve notices.
- Reference-only integrations: link upstream when reuse rights are unclear. These are not hosted-lab counts.

## Current count treatment
The Phase 4 10,000 instances remain practice variants, not CTF inventory. The 1,313 upstream discoveries and 38 dataset leads remain discovery records. The 20 prior evidence labs and new seed records remain candidates until independent review and release gates pass. Published totals must not change merely because a generator or validator succeeds.
