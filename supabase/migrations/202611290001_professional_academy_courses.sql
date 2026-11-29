-- Phase 48: register original professional Academy lessons for trusted completion.
-- Completion remains allow-listed through complete_academy_lesson; no client-side XP writes.
insert into public.academy_lesson_catalog (lesson_id, course_id, title, xp_reward, is_active) values
 ('re-elf-pe-anatomy','reverse-engineering-research','Executable anatomy: ELF and PE',25,true),
 ('re-static-analysis-control-flow','reverse-engineering-research','Static analysis and control-flow reasoning',25,true),
 ('re-patch-root-cause','reverse-engineering-research','Patch comparison and root-cause analysis',25,true),
 ('malware-safe-triage','malware-threat-intelligence','Safe triage and evidence preservation',25,true),
 ('malware-behaviour-indicators','malware-threat-intelligence','Behaviour indicators and persistence',25,true),
 ('malware-threat-intelligence-confidence','malware-threat-intelligence','Threat intelligence and confidence',25,true),
 ('soc-telemetry-foundations','soc-siem-operations','Telemetry: what your systems can tell you',25,true),
 ('soc-alert-correlation','soc-siem-operations','Alert triage and event correlation',25,true),
 ('soc-detection-engineering','soc-siem-operations','Detection engineering and tuning',25,true),
 ('bb-scope-rules-of-engagement','professional-bug-bounty','Scope, permission and rules of engagement',25,true),
 ('bb-safe-validation-impact','professional-bug-bounty','Safe validation and impact assessment',25,true),
 ('bb-professional-reporting','professional-bug-bounty','Write a high-quality vulnerability report',25,true),
 ('purple-rules-of-engagement','purple-team-operations','Rules of engagement and safe emulation',25,true),
 ('purple-telemetry-detection-mapping','purple-team-operations','Map behaviour to defensive telemetry',25,true),
 ('purple-retest-improvement','purple-team-operations','Retest, measure and improve',25,true),
 ('capstone-engagement-planning','professional-capstone','Plan the engagement',25,true),
 ('capstone-investigation-evidence','professional-capstone','Investigate and preserve evidence',25,true),
 ('capstone-professional-report','professional-capstone','Deliver the professional report',25,true)
on conflict (lesson_id) do update set
 course_id = excluded.course_id,
 title = excluded.title,
 xp_reward = excluded.xp_reward,
 is_active = excluded.is_active;
