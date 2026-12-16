#!/usr/bin/env node
/**
 * Validate a dated upstream CTF discovery index.
 * Usage: node scripts/validate-source-candidate-index.mjs data/source-candidates/file.jsonl
 * This validates discovery metadata only; it never promotes candidates into content counts.
 */
import { readFile } from "node:fs/promises";

const input = process.argv[2];
if (!input) throw new Error("Provide a JSONL source-candidate index path.");
const lines = (await readFile(input, "utf8")).split(/\r?\n/).filter((line) => line.trim());
const ids = new Set();
const counts = { total: 0, bySource: {}, rightsPending: 0, discoveryOnly: 0, countedAsContent: 0 };
const problems = [];

for (let index = 0; index < lines.length; index += 1) {
  counts.total += 1;
  let item;
  try { item = JSON.parse(lines[index]); }
  catch { problems.push({ line: index + 1, issue: "invalid_json" }); continue; }

  const issues = [];
  for (const key of ["candidate_id", "source_id", "title", "upstream_path", "source_url", "source_commit", "retrieved_at"]) {
    if (typeof item?.[key] !== "string" || !item[key].trim()) issues.push("missing:" + key);
  }
  if (item?.candidate_id && ids.has(item.candidate_id)) issues.push("duplicate_candidate_id");
  if (item?.candidate_id) ids.add(item.candidate_id);
  if (!/^https:\/\//.test(item?.source_url ?? "")) issues.push("invalid_source_url");
  if (!/^[0-9a-f]{40}$/.test(item?.source_commit ?? "")) issues.push("invalid_source_commit");
  if (item?.record_status !== "discovery_candidate") issues.push("candidate_must_remain_discovery_only");
  if (!String(item?.rights_status ?? "").startsWith("pending_")) issues.push("rights_must_remain_pending");
  if (item?.counted_as_cyberbreach_ctf !== false || item?.counted_as_lab !== false) issues.push("discovery_candidate_must_not_count_as_content");

  if (issues.length) problems.push({ line: index + 1, id: item?.candidate_id ?? null, issues });
  if (item?.source_id) counts.bySource[item.source_id] = (counts.bySource[item.source_id] ?? 0) + 1;
  if (String(item?.rights_status ?? "").startsWith("pending_")) counts.rightsPending += 1;
  if (item?.record_status === "discovery_candidate") counts.discoveryOnly += 1;
  if (item?.counted_as_cyberbreach_ctf === true || item?.counted_as_lab === true) counts.countedAsContent += 1;
}

console.log(JSON.stringify({ counts, uniqueIds: ids.size, problems }, null, 2));
if (problems.length) process.exitCode = 1;
