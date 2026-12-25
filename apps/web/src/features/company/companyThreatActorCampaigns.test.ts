import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230009_threat_actor_campaign_intelligence.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatActorCampaignsPage.tsx",import.meta.url)),"utf8");
const app=readFileSync(fileURLToPath(new URL("../../app/App.tsx",import.meta.url)),"utf8");
const iocPage=readFileSync(fileURLToPath(new URL("./CompanyThreatIntelligencePage.tsx",import.meta.url)),"utf8");
const verification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/032_threat_actor_campaign_tracking.sql",import.meta.url)),"utf8");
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
});
