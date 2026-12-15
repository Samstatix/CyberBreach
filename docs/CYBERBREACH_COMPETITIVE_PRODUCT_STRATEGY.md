# CyberBreach Competitive Product Strategy

**Status:** Product direction proposal for the development branch  
**Updated:** 14 December 2026  
**North star:** Build a free, browser-first cybersecurity learning and simulation ecosystem that takes a learner from zero knowledge to demonstrable, role-relevant practical ability.

## 1. The ambition

CyberBreach should compete with TryHackMe, Hack The Box and the educational CTF ecosystem now represented by CyLab Security Academy (formerly picoCTF). It should not try to win by copying their catalogues or claiming more labs.

The strategic opportunity is to connect the parts that learners currently experience separately:

1. Learn a concept with a clear explanation.
2. Practise it in a guided environment.
3. Apply it to an unfamiliar problem.
4. Produce a professional work artifact.
5. Receive feedback against a transparent rubric.
6. Record the evidence in a skill profile.
7. Get a next step based on demonstrated gaps.

The differentiator is not a larger menu of features. It is a coherent learning-to-work loop built around realistic, connected cybersecurity scenarios.

## 2. Competitor benchmark

This is a product-positioning snapshot, not a claim that CyberBreach is currently superior.

| Competitor | Demonstrated strength | Strategic lesson |
|---|---|---|
| TryHackMe | Accessible guided learning, browser-based practical rooms, offensive and defensive paths, classroom support and practical certifications | Remove setup friction and make the first success approachable |
| Hack The Box | Deep technical training, extensive modules and labs, job-role paths, open-ended practice and practical certifications | Technical depth, challenge quality and assessment credibility matter |
| CyLab Security Academy (formerly picoCTF) | Free educational platform, challenge library, webshell and competition-oriented learning heritage | Keep entry accessible and make problem-solving enjoyable |

Official references:
- TryHackMe learning paths: https://tryhackme.com/paths
- TryHackMe training: https://tryhackme.com/en-gb
- TryHackMe certifications: https://tryhackme.com/certifications
- HTB Academy: https://www.hackthebox.com/individuals/academy
- HTB Academy paths: https://academy.hackthebox.com/catalogue/paths
- CyLab Security Academy / picoCTF transition: https://www.picoctf.org/
- CyLab Security Academy service status: https://status.picoctf.org/

As checked on 14 December 2026:
- HTB Academy advertises 355+ modules, 25+ learning paths and 1,775+ hands-on labs.
- TryHackMe advertises 1,000+ training labs and has current foundational, offensive, defensive, cloud, AI-security and professional certification offerings.
- picoCTF.org now identifies itself as CyLab Security Academy; the status page lists the challenge library and browser-based webshell as operational.

We should not compete on raw catalogue size. We should compete on connected scenario design, learner feedback, evidence of ability, and accessible practice.

## 3. Current CyberBreach baseline

Audited against the competitive-platform-foundation branch on 14 December 2026.

| Area | Current evidence | Gap |
|---|---|---|
| Academy | 17 learner-facing courses and 55 original lessons, including the new 12-lesson CTF Foundations path | Expand toward 150+ lessons with deeper assessments and sequenced practical outcomes |
| CTF Arena | 48 catalogue records: 30 published, six expert drafts and twelve easy drafts (two per discipline) | The easy batch is authored but remains hidden until private answer provisioning and the controlled release gate pass |
| Labs | Broad browser-based lab and simulation catalogue | Many experiences use constrained or synthetic logic, not isolated live systems |
| Operations | Fictional incident-response cases and response workbenches | Scenarios need deeper shared evidence, multi-stage consequences and report assessment |
| CYRO | Authenticated AI assistant and deterministic adaptive study-plan engine | Adaptation is early; plans mostly sequence lessons, one practice room and challenges |
| Progression | XP, ranks, achievements, skill trees and evidence-based activity coverage | Activity completion must become stronger, reviewed evidence of practical capability |
| Community / competition | Team and competition foundations exist | Need recurring, well-run events and richer team missions |
| RangeForge | Persistent database control plane, queue, leases, worker heartbeat, learner console and provider-neutral contract | No production worker or real provider adapter is deployed |

The biggest product gap is not another menu item. The current parts do not yet behave as one continuous, evidence-producing learning system.

## 3A. Content expansion milestone — beginner batch 2

The competitive-platform-foundation branch now contains:
- A learner-facing Academy catalogue of 17 courses and 55 original lessons, including a new 12-lesson CTF Foundations path with two lessons aligned to each CTF discipline.
- Twelve original easy CTF challenge drafts, two per discipline, with static evidence, progressive hints, prerequisites, defensive outcomes and private post-solve teaching material.
- An explicit easy difficulty tier in the database schema, catalogue types, tests and Arena interface.
- A controlled private-answer release workflow. The twelve new challenge rows remain drafts until an administrator merges the private answer pack, applies the migration, runs the private loader and verifies the browser-catalogue promotion.

The twelve easy challenges are not included in the published count until that release gate passes. The current learner-facing scored catalogue therefore remains at 30 published challenges during this development stage.

## 3B. Content factory — 10,000 challenges and 1,000 labs

The new content target is 10,000 original scored CTF challenges and 1,000 guided practical labs. The target is deliberately larger than the first 12-challenge beginner batch. It is not a claim that the target has already been reached.

The content factory now includes:
- A 30-source public register with per-source license, commercial-use, redistribution, attribution, safety and subcollection metadata.
- Ten CTF disciplines: the original six plus Network & Protocol Analysis, Cloud/Containers/DevSecOps, ICS/IoT/Embedded Security and AI/LLM/Model Security.
- A CISA KEV generator that creates original multi-record vulnerability-triage candidates from unique public CVE records after checking the official CC0 license file.
- An Atomic Red Team generator that turns the MIT-licensed test index into original static detection-lab candidates. The source index snapshot reviewed contained 2,468 test rows and 355 technique YAML files. The generator excludes source commands, scripts, binaries and payloads.
- A separate private-answer pack for flags, lab answers and walkthroughs.
- A bulk importer that validates rights, source lineage, canonical hashes, public/private slug matching and content completeness before importing draft/candidate records.
- Database release gates, source provenance tables, secure lab answer storage, idempotent completion and private post-completion walkthrough access.

The source registry also records link-only platforms. Hack The Box, TryHackMe, PortSwigger, LetsDefend, CyberDefenders, Blue Team Labs Online and OverTheWire are external learner destinations and product benchmarks, not content to scrape or adapt. Non-commercial and per-file restricted CISA President's Cup content remains excluded unless the exact subpath and rights evidence permit use.

The next acquisition streams are MITRE ATT&CK STIX, NIST NVD/CWE, NIST CFReDS, OTRF Security Datasets, NIST NICE and rights-cleared CISA competition subpaths. Each stream requires its own provenance, rights, safety and originality review.

**Counting rule:** source records, raw Atomic tests, generated candidates, external links, duplicates and drafts do not count as published learner content. Only items that pass rights review, originality checks, technical validation, pedagogy review and staging acceptance count toward the 10,000/1,000 target.

The generator outputs have not yet been run against the full source snapshots and imported into authenticated Supabase staging. The current state is a working acquisition/import foundation, not a completed 10k/1k library.

## 4. Positioning: the connected cyber range

### Proposed product promise

**Learn the skill. Work the incident. Prove the ability.**

CyberBreach should be a place where a learner can move from a short lesson to a realistic task, investigate unfamiliar evidence, make decisions, create a work product and understand what to improve next.

### Signature experience: one breach, multiple roles

Build a persistent fictional enterprise scenario that supports several connected roles:

- **Attacker / red team:** assess a deliberately vulnerable, explicitly scoped training asset and document the weakness.
- **Defender / blue team:** investigate the resulting identity, endpoint, cloud and network telemetry; separate signal from noise.
- **Purple team:** convert the observed behaviour into a detection, test it against the evidence and tune false positives.
- **Incident commander:** prioritise actions, preserve evidence, coordinate containment and recovery, and communicate business impact.
- **Risk / GRC:** map the failure to controls, assess residual risk and produce a remediation plan.

These should not be five unrelated quizzes. They should share the same scenario state, asset inventory, timeline, evidence corpus and consequences. An individual can complete the journey; a team can divide the roles.

The first implementation can use transparent, deterministic browser simulations and properly licensed public or original synthetic datasets. It must label simulations honestly. The same scenario model can later run inside a reviewed RangeForge environment.

## 5. The CyberBreach learning loop

Every flagship pathway should implement the same seven-step loop:

1. **Diagnose:** identify the learner's goal and prerequisite gaps without pretending a short quiz proves competence.
2. **Learn:** teach one clear concept with original explanations, examples, diagrams and references.
3. **Practise:** guide the learner through a bounded task with progressive hints.
4. **Apply:** present a new, less-scaffolded problem using different evidence.
5. **Produce:** ask for an artifact such as a query, detection rule, investigation timeline, remediation plan, script or report.
6. **Assess:** evaluate the result against a visible rubric; distinguish correctness, reasoning, evidence quality and communication.
7. **Adapt:** let CYRO recommend the next lesson or task based on actual mistakes and submitted work, with an explanation of why.

Completion, mastery and professional certification must remain distinct. XP is motivation, not proof of skill.

## 6. Priority roadmap

### P0 — Quality and truthfulness

- Audit every route for working controls, correct progress persistence, mobile usability, accessibility and meaningful empty/error states.
- Label each experience as a guided simulation, dataset investigation or real isolated environment.
- Remove dead links, placeholder tasks and unsupported claims.
- Ensure every scored action is server-verified and every learner-owned record is protected.
- Measure first meaningful success, task completion, repeat practice and learning retention with privacy-conscious analytics.

**Exit condition:** a new learner can register, find the right starting point, complete a lesson and practical exercise, retain progress and understand what to do next.

### P1 — Beginner on-ramp

- Add an explicit easy tier to all ten CTF disciplines.
- All ten discipline pages now have a beginner warm-up route. Four browser-safe foundation rooms were added earlier; the new AI prompt-boundary warm-up uses synthetic evidence. Warm-ups are unscored browser practice, not easy CTFs.
- Author at least two original, genuinely beginner-accessible scored challenges per discipline as the first batch (12 total).
- Add guided starter missions for Linux, networking, web requests, basic cryptography, file analysis and OSINT reasoning.
- Link each challenge to prerequisites, a relevant lesson, progressive hints, a post-solve explanation and a defensive or professional takeaway.
- Create clear beginner, intermediate and advanced progression without hiding the advanced catalogue.

**Exit condition:** a complete beginner can solve a first challenge without already knowing how to use specialist tools.

### P2 — Flagship connected incident campaign

- Build one end-to-end fictional enterprise breach with a consistent asset model and evidence timeline.
- Include identity, endpoint, network, cloud and application evidence.
- Provide investigation queries, event correlation, triage decisions, containment choices, detection authoring and reporting.
- Include benign baseline activity and ambiguous evidence so learners must reason rather than match one obvious string.
- Produce a professional incident report with evidence references, confidence, impact, timeline, actions and remediation.
- Add an individual route first, then a team route with role-specific responsibilities.

**Exit condition:** a learner can complete a coherent incident investigation and submit a work product that can be assessed.

### P3 — CYRO as a genuine learning coach

- Ground explanations in CyberBreach-owned course material and approved references.
- Provide progressive hints, not flags or full answers.
- Read the learner's current activity, mistakes and prior evidence only when authorised.
- Explain why a recommendation is relevant.
- Offer post-task debriefs and targeted remediation.
- Evaluate written reasoning against transparent rubrics, with human review for consequential assessments.
- Test prompt injection, answer leakage, hallucination, privacy boundaries and abuse limits.

**Exit condition:** CYRO improves the learner's next attempt rather than merely chatting or displaying a static plan.

### P4 — Evidence portfolio and career pathways

- Map learning outcomes to transparent role competencies and public frameworks such as NICE and MITRE ATT&CK where appropriate.
- Store evidence artifacts and rubric outcomes, not just completion ticks.
- Create role profiles for SOC analyst, incident responder, penetration tester, application security, cloud security and security engineering.
- Generate a shareable, opt-in portfolio with scenario, task, artifact, rubric and date.
- Make it clear which work was simulated, dataset-based or completed in a real isolated environment.
- Never describe a platform completion badge as an accredited professional certification.

**Exit condition:** learners can show what they actually did and explain the evidence behind each claimed skill.

### P5 — Competitive and collaborative ecosystem

- Run recurring seasons and scheduled individual/team events.
- Provide beginner, intermediate and advanced divisions.
- Create team missions where members have complementary roles.
- Use server-verified scoring, sensible anti-cheat controls, challenge rotation and transparent rules.
- Add post-event debriefs so competition also produces learning.
- Support school, university and club events without pay-to-win mechanics.

**Exit condition:** competitions are reliable, fair and connected to learning pathways.

### P6 — Real isolated RangeForge environments

- Select a KVM-capable Firecracker host or another reviewed provider.
- Implement and deploy the actual provider adapter and worker.
- Enforce tenant isolation, default-deny egress, CPU/memory/disk/time ceilings and secret separation.
- Prove idempotent creation, orphan discovery, crash recovery and verified teardown.
- Run independent security review and controlled staging before opening any learner access.

**Exit condition:** real resources can be provisioned and destroyed safely, with operational evidence and cost controls.

## 7. Non-negotiable product principles

1. **Learning stays free.** No premium-only challenge advantages, paid flags, or pay-to-win leaderboards.
2. **Browser-first.** A learner should not need to install a local development stack to begin.
3. **Honest environment labels.** A simulated terminal must never be marketed as a real shell or live VM.
4. **Original content.** Do not copy proprietary competitor rooms, challenge text, flags or walkthroughs. Use original work and appropriately licensed, attributed public datasets.
5. **Depth before volume.** A small, tested, high-quality pathway is better than a large catalogue of shallow screens.
6. **Evidence over gamification.** XP and ranks motivate; assessed artifacts demonstrate capability.
7. **Safety by design.** Real offensive exercises require explicit scope and isolation; learner input must never become arbitrary host execution.
8. **Accessibility.** Support keyboard navigation, readable explanations, mobile layouts and reduced motion.
9. **Privacy.** Learner work is private by default; portfolio sharing is opt-in.
10. **No unsupported claims.** Do not claim job readiness, mastery, certification or real infrastructure without the evidence to support it.

## 8. What we should build next

Do not start another broad feature phase.

The first connected incident campaign vertical slice is now implemented as Operation: Silent Ledger. It reuses the existing SOC event, detection and correlation engines and adds a learner workflow for evidence selection, detection coverage, proportionate response planning and downloadable reporting. It is deliberately labelled as a fixed synthetic browser simulation; it does not connect to live systems, award competitive points or claim certification.

The next step is to harden and extend this vertical slice with account-backed evidence persistence, a genuine beginner learning prerequisite, rubric feedback and additional roles. P1 beginner CTF accessibility remains a priority; the first batch should be 12 original easy challenges, two per discipline, after private answer provisioning is ready.

The first vertical slice should be small but complete:

- One fictional organisation and asset inventory.
- One original incident with a coherent, attributed evidence pack.
- One beginner lesson.
- One guided investigation.
- One independent decision task.
- One detection or remediation artifact.
- One assessed incident report.
- One CYRO debrief.
- One saved evidence record in the learner's progression profile.

Build the full loop end to end before multiplying scenarios. Then expand the same architecture across more disciplines and roles.

## 9. How we will know we are becoming competitive

Track outcomes rather than feature counts:

- Time from registration to first meaningful practical success.
- Beginner completion rate for the first pathway.
- Percentage of learners who move from lesson to independent task.
- Task retry and improvement rate after feedback.
- Quality and completeness of submitted work artifacts.
- Pathway completion and return practice over time.
- Team event participation and fair-scoring incidents.
- Real-lab provisioning success, teardown verification and cost per session.
- Learner-reported clarity, usefulness and confidence, separately from measured performance.

Do not publish numerical success claims until the product has real usage data.

---

**Strategic decision:** CyberBreach will not try to be a smaller copy of three established platforms. It will aim to be the most coherent free learning-to-practical-evidence journey it can become, with connected offensive, defensive and collaborative scenarios as its signature experience.
