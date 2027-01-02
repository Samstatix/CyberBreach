#!/usr/bin/env node
/**
 * Validate a JSONL content corpus and report quality-approved records.
 * Usage: node scripts/validate-content-corpus.mjs path/to/content.jsonl
 */
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const inputs = process.argv.slice(2);
if (!inputs.length) throw new Error("Provide at least one JSONL corpus path.");
const lines = (await Promise.all(inputs.map(async file => (await readFile(file,"utf8")).split(/\r?\n/).map((text,index)=>({file,line:index+1,text})).filter(row=>row.text.trim())))).flat();
const ids = new Set(), fingerprints = new Map();
const counts = { total:0, approved:0, hostedTasks:0, hostedChallengesAndLabs:0, referenceOnly:0, byKind:{}, byDiscipline:{}, rejected:0 };
const problems = [];
for (let index=0; index<lines.length; index+=1) {
  counts.total += 1;
  let record;
  try { record=JSON.parse(lines[index].text); } catch { problems.push({file:lines[index].file,line:lines[index].line,issue:"invalid_json"}); counts.rejected+=1; continue; }
  const errors=[];
  for (const key of ["id","kind","title","discipline","difficulty","provenance","rights","quality"]) if (record?.[key] == null) errors.push("missing:"+key);
  if (record?.id && ids.has(record.id)) errors.push("duplicate_id");
  if (record?.id) ids.add(record.id);
  if (!["ctf_task","challenge","guided_lab","dataset_lab","lesson","reference"].includes(record?.kind)) errors.push("invalid_kind");
  if (!record?.provenance?.source_url || !record?.provenance?.source_id) errors.push("missing_provenance");
  if (!record?.rights?.license && !["link_only","original_work"].includes(record?.rights?.reuse_basis)) errors.push("license_or_basis_missing");
  if (record?.rights?.reuse_basis==="link_only" && record?.rights?.redistribution_allowed!==false) errors.push("link_only_must_not_be_redistributable");
  if (record?.rights?.redistribution_allowed===true && !["permissive_license","explicit_permission","public_domain","original_work"].includes(record?.rights?.reuse_basis)) errors.push("unsupported_redistribution_basis");
  if (record?.quality?.status==="approved" && (!record.quality.artifact_verified || !record.quality.solution_verified || !record.quality.safety_reviewed)) errors.push("approved_without_quality_gates");
  if (record?.kind==="ctf_task" && record?.provenance?.source_type==="original") {
    const a=record.artifact;
    const nonempty=value=>typeof value==="string" && value.trim().length>0;
    if (!a || !["text_puzzle","self_contained_text_challenge"].includes(a.type) ||
      !nonempty(a.prompt) || !nonempty(a.evidence) || !nonempty(a.answer_format??a.flag_format) ||
      !Array.isArray(a.hints) || a.hints.length<2 || !a.hints.every(nonempty) ||
      a.answer_storage!=="private_answer_key_required_before_scoring") errors.push("invalid_original_task_artifact");
    if (typeof a?.evidence==="string" && /^(Submit|Choose one:)\b/i.test(a.evidence)) errors.push("evidence_looks_like_submission_instruction");
  }
  const fingerprint=createHash("sha256").update(JSON.stringify({
    title:String(record?.title||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(),
    artifact:record?.artifact??null, upstream_id:record?.provenance?.upstream_id??null
  })).digest("hex");
  if (fingerprints.has(fingerprint)) errors.push("duplicate_fingerprint"); else fingerprints.set(fingerprint,record?.id);
  if (errors.length) { counts.rejected+=1; problems.push({file:lines[index].file,line:lines[index].line,id:record?.id??null,issues:errors}); continue; }
  counts.byKind[record.kind]=(counts.byKind[record.kind]||0)+1;
  counts.byDiscipline[record.discipline]=(counts.byDiscipline[record.discipline]||0)+1;
  if (record.quality.status==="approved") {
    counts.approved+=1;
    if (record.kind==="ctf_task" && record.rights.reuse_basis!=="link_only") counts.hostedTasks+=1;
    if (["challenge","guided_lab","dataset_lab"].includes(record.kind) && record.rights.reuse_basis!=="link_only") counts.hostedChallengesAndLabs+=1;
    if (record.rights.reuse_basis==="link_only") counts.referenceOnly+=1;
  }
}
console.log(JSON.stringify({counts,problems:problems.slice(0,200)},null,2));
if (counts.rejected>0) process.exitCode=1;
