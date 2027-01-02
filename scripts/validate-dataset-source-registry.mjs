#!/usr/bin/env node
import { readFile } from "node:fs/promises";
const files=process.argv.slice(2);
if(!files.length){console.error("Usage: node scripts/validate-dataset-source-registry.mjs <registry.jsonl> [...]");process.exit(2);}
const ids=new Set(),errors=[],counts={records:0,approvedReferenceOnly:0,approvedTransform:0,approvedMirror:0,metadataOnly:0,countedAsContent:0};
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const err=(file,line,id,issue)=>errors.push({file,line,id:id??null,issue});
for(const file of files){const lines=(await readFile(file,"utf8")).split(/\r?\n/);for(let i=0;i<lines.length;i++){if(!lines[i].trim())continue;counts.records++;let r;try{r=JSON.parse(lines[i]);}catch{err(file,i+1,null,"invalid_json");continue;}const id=r?.source_id,add=x=>err(file,i+1,id,x);
if(!/^[a-z0-9][a-z0-9._-]{2,119}$/.test(id??""))add("invalid_source_id");if(id&&ids.has(id))add("duplicate_source_id");if(id)ids.add(id);
for(const k of ["title","publisher","canonical_url","source_family","source_status"])if(!nonempty(r?.[k]))add("missing:"+k);
for(const u of [r?.canonical_url,r?.dataset_page_url])if(u&&!/^https:\/\//.test(u))add("non_https_source_url");
if(!Array.isArray(r?.disciplines)||!r.disciplines.length)add("missing_disciplines");
const rights=r?.rights??{},privacy=r?.privacy??{},security=r?.security??{},acq=r?.acquisition??{},count=r?.counting??{};
if(!["unknown","pending","approved","rejected","withdrawn"].includes(rights.status))add("invalid_rights_status");
if(rights.status==="approved"&&(!nonempty(rights.terms_url)||!nonempty(rights.evidence_url)||!nonempty(rights.reviewer)||!nonempty(rights.reviewed_at)||rights.decision==="not_reviewed"))add("rights_approved_without_evidence_and_reviewer");
if(rights.decision==="redistribution_allowed"&&rights.status!=="approved")add("redistribution_without_approved_rights");
if(!["unknown","pending","cleared","restricted","rejected"].includes(privacy.status))add("invalid_privacy_status");
if(privacy.status==="cleared"&&(!nonempty(privacy.reviewer)||!nonempty(privacy.reviewed_at)||!nonempty(privacy.minimisation)))add("privacy_cleared_without_review_record");
if(!["unknown","pending","cleared","restricted","rejected"].includes(security.status))add("invalid_security_status");
if(security.status==="cleared"&&(!["clean","not_applicable"].includes(security.malware_scan)||security.quarantine!==false||!["none","not_applicable"].includes(security.active_content)))add("security_cleared_without_scan_and_quarantine_release");
if(!["metadata_only","upstream_link","controlled_download","approved_mirror","synthetic_derivative"].includes(acq.mode))add("invalid_acquisition_mode");
if(["controlled_download","approved_mirror"].includes(acq.mode)&&(!/^[a-f0-9]{64}$/.test(acq.artifact_sha256??"")||!nonempty(acq.acquired_at)||!nonempty(acq.storage_ref)))add("acquired_artifact_missing_integrity_metadata");
if(acq.mode==="approved_mirror"&&(rights.decision!=="redistribution_allowed"||rights.status!=="approved"||privacy.status!=="cleared"||security.status!=="cleared"))add("mirror_without_rights_privacy_security_approval");
if(["approved_reference_only","approved_transform","approved_mirror"].includes(r.source_status)&&(rights.status!=="approved"||privacy.status!=="cleared"||security.status!=="cleared"))add("source_approved_before_all_review_gates");
if(r.source_status==="approved_reference_only"&&rights.decision!=="reference_only")add("reference_only_status_mismatch");
if(r.source_status==="approved_transform"&&!["transform_allowed","redistribution_allowed"].includes(rights.decision))add("transform_status_without_permission");
if(count.count_as_ctf===true||count.count_as_lab===true)add("source_metadata_must_not_count_as_ctf_or_lab");
if(count.count_as_dataset_asset===true&&(!["approved_transform","approved_mirror"].includes(r.source_status)||rights.status!=="approved"||privacy.status!=="cleared"||security.status!=="cleared"))add("dataset_asset_count_before_approval");
if(acq.mode==="metadata_only")counts.metadataOnly++;
if(r.source_status==="approved_reference_only")counts.approvedReferenceOnly++;
if(r.source_status==="approved_transform")counts.approvedTransform++;
if(r.source_status==="approved_mirror")counts.approvedMirror++;
if(count.count_as_ctf||count.count_as_lab)counts.countedAsContent++;
}}
console.log(JSON.stringify({counts,uniqueSourceIds:ids.size,errors},null,2));if(errors.length)process.exitCode=1;
