import { useMemo,useState } from "react";
import { datasetSources } from "./dataBackedLabEngine";
import { openCyberResources } from "./OpenResourceIntegrationHub";
import { createDatasetManifest,gradeLabEvidence,getLearningTrack,validateDatasetManifest,type LicenceDecision,type LearningTrack,type DatasetManifest } from "./openRangeIntegrationEngine";
import "./openRangeIntegrationConsole.css";
const sourceById=Object.fromEntries(datasetSources.map(x=>[x.id,x]));
const resourceNameById=Object.fromEntries(openCyberResources.map(x=>[x.id,x.name]));
const initial=datasetSources[0];
export default function OpenRangeIntegrationConsole(){
 const [sourceId,setSourceId]=useState<string>(initial.id),[version,setVersion]=useState(""),[retrievedAt,setRetrievedAt]=useState(new Date().toISOString().slice(0,10)),[hash,setHash]=useState(""),[termsUrl,setTermsUrl]=useState<string>(initial.url),[licence,setLicence]=useState<LicenceDecision>("unknown"),[permission,setPermission]=useState(""),[notes,setNotes]=useState(""),[manifest,setManifest]=useState<DatasetManifest|null>(null),[track,setTrack]=useState<LearningTrack>("SOC & DFIR"),[rubric,setRubric]=useState({objectiveMet:false,methodExplained:false,outputsAttached:false,limitationsDiscussed:false,remediationProvided:false}),[refs,setRefs]=useState("");
 const source=sourceById[sourceId]??initial;
 const candidate=useMemo(()=>createDatasetManifest({datasetId:source.id,datasetName:source.name,provider:source.provider,sourceUrl:source.url,termsUrl,datasetVersion:version,retrievedAt,sha256:hash.trim().toLowerCase(),format:source.format,attribution:source.provider+" — cite the original dataset and associated publication where applicable.",licenceDecision:licence,redistributionEvidence:permission,analystNotes:notes}),[source,termsUrl,version,retrievedAt,hash,licence,permission,notes]);
 const issues=validateDatasetManifest(candidate);
 const grade=gradeLabEvidence({...rubric,evidenceReferences:refs.split(/[,\\n]/)});
 const selectedTrack=getLearningTrack(track);
 function exportManifest(){if(issues.length)return;const blob=new Blob([JSON.stringify(candidate,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="cyberbreach-"+source.id+"-manifest.json";a.click();URL.revokeObjectURL(url);setManifest(candidate);}
 function loadSource(id:string){const next=sourceById[id]??initial;setSourceId(id);setTermsUrl(next.url);setVersion("");setHash("");setLicence("unknown");setPermission("");setNotes("");setManifest(null);}
 return <section className="cb-openrange-console">
 <header><div><span>PHASES 191–200 · OPEN CYBER RANGE</span><h3>Dataset Intelligence & Learning Path Console</h3><p>Prepare provenance manifests, review redistribution decisions and build evidence-led learning paths. This console does not download third-party datasets automatically.</p></div><b>LOCAL-FIRST</b></header>
 <div className="cb-openrange-columns">
 <article className="cb-openrange-panel"><h4>Dataset provenance intake</h4><label>Dataset<select value={sourceId} onChange={e=>loadSource(e.target.value)}>{datasetSources.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><div className="cb-openrange-source"><b>{source.provider}</b><span>{source.format}</span><a href={source.url} target="_blank" rel="noreferrer">Open original provider ↗</a><small>{source.license}</small></div>
 <label>Dataset release / version<input value={version} onChange={e=>setVersion(e.target.value)} placeholder="e.g. release name or publication version"/></label>
 <label>Retrieval date<input type="date" value={retrievedAt} onChange={e=>setRetrievedAt(e.target.value)}/></label>
 <label>Terms / licence URL<input type="url" value={termsUrl} onChange={e=>setTermsUrl(e.target.value)}/></label>
 <label>SHA-256 (optional)<input value={hash} onChange={e=>setHash(e.target.value)} placeholder="64 hexadecimal characters"/></label>
 <label>Redistribution decision<select value={licence} onChange={e=>setLicence(e.target.value as LicenceDecision)}><option value="unknown">Unknown — investigate before reuse</option><option value="link-only">Link to original; do not mirror</option><option value="permission-required">Permission required</option><option value="verified-redistribution-allowed">Verified permission to redistribute</option></select></label>
 <label>Evidence supporting permission<textarea value={permission} onChange={e=>setPermission(e.target.value)} placeholder="Exact licence clause, URL section or written permission. Required if redistribution is permitted."/></label>
 <label>Analyst notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Version details, file name, source-specific caveats…"/></label>
 <div className={issues.length?"cb-openrange-warnings":"cb-openrange-valid"}>{issues.length?issues.map((x,i)=><small key={i}>{x.field}: {x.message}</small>):<small>Manifest fields pass local validation. This does not independently verify the publisher's licence or file checksum.</small>}</div>
 <button type="button" disabled={issues.length>0} onClick={exportManifest}>Export provenance manifest</button>{manifest&&<small>Manifest prepared for {manifest.datasetName}. Keep it beside the original evidence file.</small>}
 </article>
 <article className="cb-openrange-panel"><h4>Evidence-based lab grading</h4><p>Score a learner's investigation using a transparent rubric. This is a local practice rubric, not an external platform certificate.</p>
 {([{key:"objectiveMet",label:"Investigation objective addressed"},{key:"methodExplained",label:"Method and query explained"},{key:"outputsAttached",label:"Outputs or observations supplied"},{key:"limitationsDiscussed",label:"Limitations and uncertainty discussed"},{key:"remediationProvided",label:"Defensive recommendation supplied"}] as const).map(x=><label className="cb-openrange-check" key={x.key}><input type="checkbox" checked={rubric[x.key]} onChange={e=>setRubric(v=>({...v,[x.key]:e.target.checked}))}/>{x.label}</label>)}
 <label>Evidence references (comma-separated)<textarea value={refs} onChange={e=>setRefs(e.target.value)} placeholder="event-12, packet-44, sigma-test-3"/></label>
 <div className="cb-openrange-score"><strong>{grade.score}/100</strong><span>{grade.passed?"Baseline passed":"Baseline not yet passed"}</span><small>{grade.feedback}</small>{grade.criteria.map(x=><div key={x.key}><span>{x.label}</span><b>{x.met?x.points:0}/{x.points}</b></div>)}</div>
 </article>
 </div>
 <article className="cb-openrange-panel"><h4>Build a practical learning path</h4><label>Choose a track<select value={track} onChange={e=>setTrack(e.target.value as LearningTrack)}>{["SOC & DFIR","Detection Engineering","Network Security","Web & API","CTF & Fundamentals"].map(x=><option key={x}>{x}</option>)}</select></label><p>{selectedTrack.description}</p><div className="cb-openrange-path">{selectedTrack.steps.map(step=><div key={step.phase+step.title}><span>PHASE {step.phase}</span><b>{step.title}</b><small>Resources: {step.resourceIds.map(id=>resourceNameById[id]??sourceById[id]?.name??id).join(" · ")}</small><small>Submission: {step.deliverable}</small></div>)}</div></article>
 <footer>Third-party resources remain owned and hosted by their original providers. A manifest is a record of analyst review, not proof that a licence is valid. Confirm terms, attribution, dataset integrity and authorisation before use.</footer>
 </section>;
}
