import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230009_threat_actor_campaign_intelligence.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatActorCampaignsPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");
const iocPage=readFileSync(fileURLToPath(new URL("./CompanyThreatIntelligencePage.tsx",import.meta.url)),"utf8");
const casePage=readFileSync(fileURLToPath(new URL("./CompanyThreatCasesPage.tsx",import.meta.url)),"utf8");
const correlationPage=readFileSync(fileURLToPath(new URL("./CompanyThreatCorrelationPage.tsx",import.meta.url)),"utf8");
const attackPage=readFileSync(fileURLToPath(new URL("./CompanyAttackCoveragePage.tsx",import.meta.url)),"utf8");
const detectionCoveragePage=readFileSync(fileURLToPath(new URL("./CompanyDetectionCoveragePage.tsx",import.meta.url)),"utf8");
const detectionCoverageMigration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230013_detection_coverage_validation.sql",import.meta.url)),"utf8").toLowerCase();
const detectionCoverageVerification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/036_detection_coverage_validation.sql",import.meta.url)),"utf8");
const attackMigration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230012_mitre_attack_coverage.sql",import.meta.url)),"utf8").toLowerCase();
const correlationMigration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230011_threat_intelligence_correlation_engine.sql",import.meta.url)),"utf8").toLowerCase();
const correlationVerification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/034_threat_intelligence_correlations.sql",import.meta.url)),"utf8");
const verification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/032_threat_actor_campaign_tracking.sql",import.meta.url)),"utf8");
const caseMigration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230010_threat_investigation_cases_and_evidence.sql",import.meta.url)),"utf8").toLowerCase();
const caseVerification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/033_threat_investigation_cases.sql",import.meta.url)),"utf8");
describe("Phase 26 threat actor and campaign intelligence",()=>{
 it("creates workspace-scoped actor and campaign entities",()=>{
  expect(migration).toContain("company_workspace_threat_actors");
  expect(migration).toContain("company_workspace_threat_campaigns");
  expect(migration).toContain("unique(workspace_id,id)");
 });
 it("uses tenant-scoped composite relationships for actor, campaign and IOC links",()=>{
  expect(migration).toContain("foreign key(workspace_id,actor_id)");
  expect(migration).toContain("foreign key(workspace_id,campaign_id)");
  expect(migration).toContain("foreign key(workspace_id,indicator_id)");
 });
 it("keeps tables private and exposes membership-checked RPCs",()=>{
  expect(migration).toContain("enable row level security");
  expect(migration).toContain("revoke all on public.company_workspace_threat_actors");
  expect(migration).toContain("auth.uid()");
  expect(migration).toContain("company_workspace_members");
 });
 it("records campaign indicator links and ATT&CK techniques with evidence",()=>{
  expect(migration).toContain("company_workspace_threat_campaign_indicators");
  expect(migration).toContain("company_workspace_threat_campaign_techniques");
  expect(migration).toContain("evidence_note");
  expect(migration).toContain("benign_context");
 });
 it("maintains a timestamped campaign timeline and audit trail",()=>{
  expect(migration).toContain("company_workspace_threat_campaign_events");
  expect(migration).toContain("threat_campaign.event_added");
  expect(migration).toContain("threat_campaign.updated");
 });
 it("does not infer actor attribution from indicator correlation",()=>{
  expect(migration).toContain("unassessed");
  expect(migration).toContain("attribution_rationale");
  expect(page).toContain("Attribution is an analytical hypothesis, not proof of identity.");
 });
 it("registers the workbench and links it from the IOC library",()=>{
  expect(app).toContain('path="company/threat-actors"');
  expect(page).toContain("get_company_workspace_threat_actor_campaigns");
  expect(iocPage).toContain("/company/threat-actors");
 });
 it("requires a rationale and nonzero confidence for assessed attribution",()=>{
  expect(migration).toContain("p_attribution_level<>'unassessed' and (length(trim(coalesce(p_attribution_rationale,'')))<20 or p_confidence=0)");
  expect(page).toContain('required={attribution!=="unassessed"}');
  expect(page).toContain('required={campaignAttribution!=="unassessed"}');
 });
 it("requires evidence notes for IOC and ATT&CK relationships",()=>{
  expect(migration).toContain("length(trim(coalesce(p_evidence_note,'')))<8");
  expect(page).toContain("indicatorNote.trim().length<8");
  expect(page).toContain("techniqueNote.trim().length<8");
 });
 it("audits IOC and technique relationship changes",()=>{
  expect(migration).toContain("threat_campaign.indicator_linked");
  expect(migration).toContain("threat_campaign.technique_linked");
 });
 it("captures actor motivation and sophistication and separate link confidence",()=>{
  expect(page).toContain("p_motivation:actorMotivation.trim()");
  expect(page).toContain("p_sophistication:actorSophistication");
  expect(page).toContain("p_confidence:indicatorConfidence");
  expect(page).toContain("p_confidence:techniqueConfidence");
 });
 it("uses valid dollar-quoted PL/pgSQL function terminators",()=>{
  expect(migration).not.toContain("end;$;");
  expect(migration).toContain("update_company_workspace_threat_campaign");
  expect(migration).toContain("end;$$;");
 });
 it("provides fail-fast database verification for RLS, RPC grants and workspace foreign keys",()=>{
  expect(verification).toContain("do $");
  expect(verification).toContain("relrowsecurity");
  expect(verification).toContain("has_table_privilege");
  expect(verification).toContain("has_function_privilege");
  expect(verification).toContain("SECURITY DEFINER RPC or fixed search_path");
  expect(verification).toContain("Expected at least 6 workspace-scoped foreign keys");
 });
 it("creates tenant-scoped investigation cases and evidence records",()=>{
  expect(caseMigration).toContain("company_workspace_threat_cases");
  expect(caseMigration).toContain("company_workspace_threat_case_evidence");
  expect(caseMigration).toContain("foreign key(workspace_id,case_id)");
 });
 it("supports campaign-to-case relationships with explicit rationale",()=>{
  expect(caseMigration).toContain("company_workspace_threat_case_campaigns");
  expect(caseMigration).toContain("possibly_related");
  expect(caseMigration).toContain("length(trim(coalesce(p_rationale,''))) not between 8 and 2000");
 });
 it("validates workspace membership before assigning a case",()=>{
  expect(caseMigration).toContain("assignee must be a member of this workspace");
  expect(caseMigration).toContain("company_workspace_members where workspace_id=p_workspace_id and user_id=p_assigned_to");
 });
 it("validates evidence hashes, reliability and provenance metadata",()=>{
  expect(caseMigration).toContain("64}$");
  expect(caseMigration).toContain("p_sha256 !~");
  expect(caseMigration).toContain("unverified");
  expect(caseMigration).toContain("source_reference");
 });
 it("audits case creation, updates, campaign links and evidence additions",()=>{
  expect(caseMigration).toContain("threat_case.created");
  expect(caseMigration).toContain("threat_case.updated");
  expect(caseMigration).toContain("threat_case.campaign_linked");
  expect(caseMigration).toContain("threat_case.evidence_added");
 });
 it("provides fail-fast security verification for case tables and RPCs",()=>{
  expect(caseVerification).toContain("relrowsecurity");
  expect(caseVerification).toContain("has_table_privilege");
  expect(caseVerification).toContain("has_function_privilege");
  expect(caseVerification).toContain("SECURITY DEFINER RPC or fixed search_path");
 });

 it("registers a dedicated investigation case management route",()=>{
  expect(app).toContain('path="company/threat-cases"');
  expect(app).toContain('import("../features/company/CompanyThreatCasesPage")');
  expect(page).toContain('to="/company/threat-cases"');
 });
 it("loads cases and campaigns through workspace-scoped RPCs",()=>{
  expect(casePage).toContain('get_company_workspace_threat_cases');
  expect(casePage).toContain('get_company_workspace_threat_actor_campaigns');
  expect(casePage).toContain('get_company_workspace_members');
 });
 it("supports case lifecycle, severity, priority and workspace member assignment",()=>{
  expect(casePage).toContain('update_company_workspace_threat_case');
  expect(casePage).toContain('p_assigned_to:assignee||null');
  expect(casePage).toContain('["open","triage","investigating","contained","resolved","closed"]');
 });
 it("records evidence provenance and validates optional SHA-256 input",()=>{
  expect(casePage).toContain('add_company_workspace_threat_case_evidence');
  expect(casePage).toContain('/^[a-f0-9]{64}$/i');
  expect(casePage).toContain('source_reference');
 });
 it("links campaigns to cases with rationale and confidence",()=>{
  expect(casePage).toContain('link_company_workspace_threat_case_campaign');
  expect(casePage).toContain('campaignRationale.trim().length<8');
  expect(casePage).toContain('possibly_related');
 });

 it("registers and links the threat correlation review interface",()=>{
  expect(app).toContain('path="company/threat-correlations"');
  expect(app).toContain('import("../features/company/CompanyThreatCorrelationPage")');
  expect(casePage).toContain('to="/company/threat-correlations"');
  expect(page).toContain('to="/company/threat-correlations"');
 });
 it("correlates shared indicators across campaigns without benign-context links",()=>{
  expect(correlationMigration).toContain("shared_indicator_across_campaigns");
  expect(correlationMigration).toContain("x.relationship<>'benign_context'");
  expect(correlationMigration).toContain("having count(distinct x.campaign_id)>=2");
  expect(correlationMigration).toContain("not proof that the campaigns share an operator");
 });
 it("correlates repeated SHA-256 evidence across separate cases",()=>{
  expect(correlationMigration).toContain("shared_hash_across_cases");
  expect(correlationMigration).toContain("having count(distinct e.case_id)>=2");
  expect(correlationMigration).toContain("group by lower(e.sha256)");
 });
 it("preserves reviewed findings and tracks current versus historical findings",()=>{
  expect(correlationMigration).toContain("is_current boolean not null default true");
  expect(correlationMigration).toContain("set is_current=false");
  expect(correlationMigration).toContain("is_current=true");
 });
 it("restricts correlation reads and writes through workspace-authorized RPCs",()=>{
  expect(correlationMigration).toContain("get_company_workspace_threat_correlations");
  expect(correlationMigration).toContain("refresh_company_workspace_threat_correlations");
  expect(correlationMigration).toContain("review_company_workspace_threat_correlation");
  expect(correlationPage).toContain("get_company_workspace_threat_correlations");
  expect(correlationPage).toContain("refresh_company_workspace_threat_correlations");
  expect(correlationPage).toContain("review_company_workspace_threat_correlation");
 });

 it("keeps the campaign update RPC body correctly dollar-quoted",()=>{
  expect(migration).toContain("end;$;");
  expect(migration).not.toMatch(/as \$(\r?\n)declare/);
 });
 it("provides fail-fast verification for correlation table and RPC security",()=>{
  expect(correlationVerification).toContain("relrowsecurity");
  expect(correlationVerification).toContain("has_table_privilege");
  expect(correlationVerification).toContain("has_function_privilege");
  expect(correlationVerification).toContain("SECURITY DEFINER RPC or fixed search_path");
 });

 it("registers the MITRE ATT&CK coverage route and campaign navigation",()=>{
  expect(app).toContain('path="company/attack-coverage"');
  expect(app).toContain('import("../features/company/CompanyAttackCoveragePage")');
  expect(page).toContain('to="/company/attack-coverage"');
  expect(correlationPage).toContain('to="/company/attack-coverage"');
 });
 it("reports the canonical fourteen ATT&CK tactics and campaign technique mappings",()=>{
  expect(attackMigration).toContain("get_company_workspace_attack_coverage");
  expect(attackMigration).toContain("'command and control'");
  expect(attackMigration).toContain("'privilege escalation'");
  expect(attackMigration).toContain("'mapped_tactic_count'");
  expect(attackPage).toContain("tacticOrder");
 });
 it("exports mapped techniques as an ATT&CK Navigator layer with confidence semantics",()=>{
  expect(attackPage).toContain('domain:"enterprise-attack"');
  expect(attackPage).toContain("techniqueID:t.technique_id");
  expect(attackPage).toContain("Scores represent analyst-recorded mapping confidence");
  expect(attackPage).toContain("cyberbreach-attack-navigator-layer.json");
 });
 it("restricts ATT&CK coverage data to authorized workspace members",()=>{
  expect(attackMigration).toContain("company_workspace_members");
  expect(attackMigration).toContain("'auditor'");
  expect(attackMigration).toContain("revoke all on function public.get_company_workspace_attack_coverage");
  expect(attackMigration).toContain("grant execute on function public.get_company_workspace_attack_coverage(uuid) to authenticated");
 });

 it("registers the defensive detection coverage route and navigation",()=>{
  expect(app).toContain('path="company/detection-coverage"');
  expect(app).toContain('import("../features/company/CompanyDetectionCoveragePage")');
  expect(attackPage).toContain('to="/company/detection-coverage"');
  expect(detectionCoveragePage).toContain('get_company_workspace_detection_coverage');
 });
 it("maps detection rules to ATT&CK techniques with rationale and bounded confidence",()=>{
  expect(detectionCoverageMigration).toContain("company_workspace_detection_rule_techniques");
  expect(detectionCoverageMigration).toContain("map_company_detection_rule_to_technique");
  expect(detectionCoverageMigration).toContain("length(trim(coalesce(p_rationale,''))) not between 8 and 2000");
  expect(detectionCoverageMigration).toContain("mapping_confidence integer not null default 50 check(mapping_confidence between 0 and 100)");
 });
 it("requires explicit validation outcomes before reporting validated detection coverage",()=>{
  expect(detectionCoverageMigration).toContain("record_company_detection_technique_validation");
  expect(detectionCoverageMigration).toContain("validation_status='passed'");
  expect(detectionCoverageMigration).toContain("validated_rule_count");
  expect(detectionCoveragePage).toContain("A rule mapping alone is not considered validated coverage");
 });
 it("keeps detection coverage workspace-scoped and governance controlled",()=>{
  expect(detectionCoverageMigration).toContain("enable row level security");
  expect(detectionCoverageMigration).toContain("from public,anon,authenticated");
  expect(detectionCoverageMigration).toContain("'owner','admin','security_lead'");
  expect(detectionCoverageMigration).toContain("set search_path=public,pg_temp");
 });
 it("provides fail-fast verification for detection coverage RPC security",()=>{
  expect(detectionCoverageVerification).toContain("has_function_privilege");
  expect(detectionCoverageVerification).toContain("relrowsecurity");
 });

 it("rejects null technique identifiers and validation statuses at the database boundary",()=>{
  expect(detectionCoverageMigration).toContain("p_technique_id is null");
  expect(detectionCoverageMigration).toContain("p_status is null");
 });
 it("provides a defensive detection coverage route from the rule library",()=>{
  expect(detectionCoveragePage).toContain('to="/company/detection-coverage"');
  expect(readFileSync(fileURLToPath(new URL("./CompanyDetectionRulesPage.tsx",import.meta.url)),"utf8")).toContain('to="/company/detection-coverage"');
 });

});
