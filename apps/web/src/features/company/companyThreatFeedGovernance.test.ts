import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

const migration=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612230016_threat_feed_quarantine_review.sql",import.meta.url)),"utf8").toLowerCase();
const verification=readFileSync(fileURLToPath(new URL("../../../../../supabase/verification/039_threat_feed_quarantine_review.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./CompanyThreatFeedPage.tsx",import.meta.url)),"utf8");

describe("Phase 28.3 threat feed quarantine and review",()=>{
 it("stores tenant-scoped observations with per-source deduplication and review states",()=>{
  expect(migration).toContain("company_workspace_threat_feed_observations");
  expect(migration).toContain("company_workspace_threat_feed_batches");
  expect(migration).toContain("get_company_workspace_threat_feed_batch_history");
  expect(migration).toContain("unique(workspace_id,source_id,indicator_type,value_norm)");
  expect(migration).toContain("status in ('pending','approved','rejected','expired')");
  expect(migration).toContain("enable row level security");
  expect(migration).toContain("from public,anon,authenticated");
 });
 it("validates bounded batches and indicator formats before staging",()=>{
  expect(migration).toContain("jsonb_array_length(p_records) not between 1 and 500");
  expect(migration).toContain("invalid sha-256 hash");
  expect(migration).toContain("url must use http or https");
  expect(migration).toContain("v_conf:=least(v_conf,v_source.trust_score)");
 });
 it("deduplicates repeat observations without re-opening reviewed items",()=>{
  expect(migration).toContain("on conflict(workspace_id,source_id,indicator_type,value_norm) do update");
  expect(migration).toContain("status='pending'");
  expect(migration).toContain("last_seen_at=now()");
 });
 it("does not activate staged indicators until governance approval",()=>{
  expect(migration).toContain("status='approved'");
  expect(migration).toContain("only workspace governance roles can approve or reject feed indicators");
  expect(migration).toContain("insert into public.company_workspace_threat_indicators");
  expect(migration).toContain("enabled,expires_at,created_by");
 });
 it("audits approvals and rejections and exposes a read-only queue",()=>{
  expect(migration).toContain("threat_feed.indicator_approved");
  expect(migration).toContain("threat_feed.indicator_rejected");
  expect(migration).toContain("get_company_workspace_threat_feed_review_queue");
  expect(migration).toContain("'auditor'");
 });
 it("integrates staging and approve/reject actions into the threat feed page",()=>{
  expect(page).toContain("stage_company_workspace_threat_feed_batch");
  expect(page).toContain("get_company_workspace_threat_feed_review_queue");
  expect(page).toContain("review_company_workspace_threat_feed_observation");
  expect(page).toContain("APPROVE & ACTIVATE");
  expect(page).toContain("REJECT");
 });
 it("provides fail-fast verification for RLS, deduplication and secured RPC grants",()=>{
  expect(verification).toContain("has_table_privilege");
  expect(verification).toContain("has_function_privilege");
  expect(verification).toContain("unique");
  expect(verification).toContain("company_workspace_threat_sources");
 });
});
