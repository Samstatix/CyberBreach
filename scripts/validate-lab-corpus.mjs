#!/usr/bin/env node
/**
 * Validate original guided-lab JSONL records before staging.
 * Usage: node scripts/validate-lab-corpus.mjs path/to/labs.jsonl
 * This validator never promotes records; it only reports readiness.
 */
import { readFile } from "node:fs/promises";

const input = process.argv[2];
if (!input) throw new Error("Usage: node scripts/validate-lab-corpus.mjs <labs.jsonl>");
const lines = (await readFile(input, "utf8")).split(/\r?\n/).filter((line) => line.trim());
const ids = new Set();
const counts = { total: lines.length, candidates: 0, readyForReview: 0, approved: 0, rejected: 0 };
const issues = [];

for (let i = 0; i < lines.length; i += 1) {
  let r;
  try { r = JSON.parse(lines[i]); }
  catch { issues.push({ line: i + 1, errors: ["invalid_json"] }); counts.rejected += 1; continue; }
  const errors = [];
  if (!r.id || ids.has(r.id)) errors.push(!r.id ? "missing_id" : "duplicate_id");
  if (r.id) ids.add(r.id);
  if (r.kind !== "guided_lab" && r.kind !== "dataset_lab") errors.push("invalid_lab_kind");
  if (!r.title || r.title.length < 8) errors.push("invalid_title");
  if (!Array.isArray(r.learning_objectives) || r.learning_objectives.length < 2) errors.push("insufficient_learning_objectives");
  if (!r.provenance?.source_url || !r.provenance?.source_id) errors.push("missing_provenance");
  if (!r.rights?.reuse_basis || !r.rights?.license || !r.rights?.attribution) errors.push("incomplete_rights");
  if (r.rights?.reuse_basis === "link_only" && r.rights?.redistribution_allowed !== false) errors.push("link_only_redistribution_must_be_false");
  const a = r.artifact;
  if (!a || !Array.isArray(a.files) || a.files.length < 1) errors.push("missing_evidence_files");
  else for (const [j, f] of a.files.entries()) {
    if (!f.name || typeof f.content !== "string" || f.content.length < 20) errors.push("invalid_evidence_file:" + j);
  }
  if (!Array.isArray(a?.tasks) || a.tasks.length < 3) errors.push("fewer_than_three_steps");
  if (!Array.isArray(a?.rubric?.criteria) || a.rubric.criteria.length < 3) errors.push("insufficient_rubric");
  if (!Array.isArray(a?.hints) || a.hints.length < 2) errors.push("insufficient_hint_ladder");
  if (!a?.reset) errors.push("missing_reset_procedure");
  if (r.runtime?.requires_network === true && r.runtime?.network_isolated !== true) errors.push("unsafe_network_runtime");
  if (r.quality?.status === "approved" && (
    r.quality.artifact_verified !== true ||
    r.quality.solution_verified !== true ||
    r.quality.safety_reviewed !== true
  )) errors.push("approved_without_all_quality_gates");
  if (errors.length) {
    counts.rejected += 1;
    issues.push({ line: i + 1, id: r.id ?? null, errors });
    continue;
  }
  counts.candidates += 1;
  if (r.quality?.status === "needs_review") counts.readyForReview += 1;
  if (r.quality?.status === "approved") counts.approved += 1;
}
console.log(JSON.stringify({ counts, issues }, null, 2));
if (counts.rejected > 0) process.exitCode = 1;
