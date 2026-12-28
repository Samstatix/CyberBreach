#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const inputs = process.argv.slice(2);
if (!inputs.length) { console.error("Usage: node scripts/validate-substantial-labs.mjs <batch.jsonl> [...]"); process.exit(2); }
const ids = new Set(), fingerprints = new Set();
const counts = { total: 0, valid: 0, approved: 0, needsReview: 0, byDiscipline: {} };
const errors = [], nonempty = value => typeof value === "string" && value.trim().length > 0;
const add = (file, line, id, issue) => errors.push({ file, line, id: id ?? null, issue });
for (const file of inputs) {
  const lines = (await readFile(file, "utf8")).split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index].trim()) continue;
    counts.total += 1; let record;
    try { record = JSON.parse(lines[index]); } catch { add(file,index+1,null,"invalid_json"); continue; }
    const id = record?.id, issue = name => add(file,index+1,id,name);
    for (const key of ["id","kind","title","discipline","difficulty","summary","learning_objectives","artifact","provenance","rights","quality"]) if (record?.[key] == null) issue("missing:"+key);
    if (!["guided_lab","dataset_lab"].includes(record?.kind)) issue("invalid_lab_kind");
    if (!/^[a-z0-9][a-z0-9._-]{2,119}$/.test(id ?? "")) issue("invalid_id");
    if (id && ids.has(id)) issue("duplicate_id"); ids.add(id);
    if (!nonempty(record?.title) || record.title.length>180) issue("invalid_title");
    if (!nonempty(record?.summary) || record.summary.length>1000) issue("invalid_summary");
    if (!Array.isArray(record?.learning_objectives) || record.learning_objectives.length<2 || !record.learning_objectives.every(nonempty)) issue("invalid_learning_objectives");
    const a=record?.artifact;
    if (!Array.isArray(a?.files) || a.files.length<1 || !a.files.every(f=>nonempty(f?.name)&&nonempty(f?.content))) issue("missing_evidence_files");
    else for (const {name,content} of a.files) {
      const rows=content.trim().split(/\r?\n/);
      if (/\.jsonl$/i.test(name)) {
        try { for(const row of rows) JSON.parse(row); }
        catch { issue("invalid_jsonl_evidence"); }
      }
      // The original teaching fixtures use a plain, unquoted CSV subset.
      if(record?.provenance?.source_type==="original" && /\.csv$/i.test(name) && !content.includes('"')){
        const width=rows[0].split(",").length;
        if(width<2 || rows.length<2 || rows.some(row=>row.split(",").length!==width)) issue("invalid_csv_evidence");
      }
      if(/\.log$/i.test(name)&&rows.length===1&&content.includes("\\n")) issue("escaped_log_separator");
    }
    if (!Array.isArray(a?.tasks) || a.tasks.length<3 || !a.tasks.every(t=>nonempty(t?.id)&&nonempty(t?.instruction)&&nonempty(t?.expected_evidence))) issue("insufficient_case_specific_tasks");
    if (!Array.isArray(a?.hints) || a.hints.length<3 || !a.hints.every(nonempty)) issue("insufficient_hint_ladder");
    if (!Array.isArray(a?.rubric?.criteria) || a.rubric.criteria.length<3 || !a.rubric.criteria.every(nonempty) || !nonempty(a?.rubric?.scoring)) issue("missing_assessment_rubric");
    if (!nonempty(a?.reset)) issue("missing_reset_instructions");
    if (!["browser_static","isolated_runtime"].includes(a?.execution)) issue("unsupported_execution_mode");
    if (!["none","allowlisted"].includes(a?.network_access)) issue("unsafe_network_policy");
    if (a?.contains_real_credentials!==false || a?.contains_personal_data!==false) issue("unsafe_evidence_declaration");
    const p=record?.provenance;
    if (!nonempty(p?.source_id)||!nonempty(p?.source_url)||!nonempty(p?.author)||!nonempty(p?.retrieved_at)) issue("incomplete_provenance");
    if (!["original","derived_from_public_dataset","licensed_import"].includes(p?.source_type)) issue("invalid_source_type");
    const r=record?.rights;
    if (!nonempty(r?.reuse_basis)||!nonempty(r?.attribution)||typeof r?.redistribution_allowed!=="boolean") issue("incomplete_rights_record");
    if (r?.redistribution_allowed===true && !["original_work","permissive_license","explicit_permission","public_domain"].includes(r?.reuse_basis)) issue("unsupported_redistribution_basis");
    const q=record?.quality;
    if (!["discovered","rights_pending","ingested","needs_review","approved","retired"].includes(q?.status)) issue("invalid_quality_status");
    if (q?.status==="approved" && (q?.artifact_verified!==true||q?.solution_verified!==true||q?.safety_reviewed!==true||!nonempty(q?.reviewer))) issue("approved_without_independent_gates");
    const fp=createHash("sha256").update(JSON.stringify({title:String(record?.title??"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(),artifact:a??null})).digest("hex");
    if (fingerprints.has(fp)) issue("duplicate_content_fingerprint"); fingerprints.add(fp);
    const rowErrors=errors.filter(e=>e.file===file&&e.line===index+1);
    if (!rowErrors.length) { counts.valid++; counts.byDiscipline[record.discipline]=(counts.byDiscipline[record.discipline]??0)+1; if(q.status==="approved") counts.approved++; else counts.needsReview++; }
  }
}
console.log(JSON.stringify({counts,errors},null,2));
if(errors.length) process.exitCode=1;
