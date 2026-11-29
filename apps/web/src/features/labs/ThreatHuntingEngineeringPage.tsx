import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bug, CheckCircle2, Code2, FileSearch, Radar, ShieldCheck, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { buildHuntReport, detectionCoverage, huntCases, huntEvents, parseSigmaRule, parseYaraTrainingRule, runHuntQuery, testSigmaRule, testYaraTrainingRule, yaraSamples } from "./threatHuntingEngine";

const sigmaStarter=`title: Suspicious PowerShell Process
logsource:
  product: windows
detection:
  selection:
    process|contains: powershell.exe
  condition: selection
level: high
description: Detect a PowerShell process in the synthetic endpoint dataset
`;
const yaraStarter=`rule SuspiciousScript {
  strings:
    $a = "download-cradle"
    $b = "encodedcommand"
  condition:
    any of them
}`;
type Tab="hunt"|"sigma"|"yara"|"coverage";
export default function ThreatHuntingEngineeringPage(){
 const [tab,setTab]=useState<Tab>("hunt");
 const [query,setQuery]=useState(huntCases[0].starter);
 const [sigma,setSigma]=useState(sigmaStarter);
 const [yara,setYara]=useState(yaraStarter);
 const [activeCase,setActiveCase]=useState(huntCases[0].id);
 const [notes,setNotes]=useState("");
 const [reportOpen,setReportOpen]=useState(false);
 const result=useMemo(()=>runHuntQuery(query),[query]);
 const sigmaResult=useMemo(()=>parseSigmaRule(sigma),[sigma]);
 const sigmaMatches=useMemo(()=>sigmaResult.rule?testSigmaRule(sigmaResult.rule):[],[sigmaResult]);
 const yaraResult=useMemo(()=>parseYaraTrainingRule(yara),[yara]);
 const yaraMatches=useMemo(()=>yaraResult.rule?testYaraTrainingRule(yaraResult.rule,yaraSamples):[],[yaraResult]);
 const selectedCase=huntCases.find(c=>c.id===activeCase)??huntCases[0];
 const huntCorrect=result.matches.length===selectedCase.expected.length&&selectedCase.expected.every(id=>result.matches.some(e=>e.id===id));
 const report=buildHuntReport(selectedCase,query,result.matches,notes);
 const tabs:Array<{id:Tab;label:string;icon:typeof Radar}>=[{id:"hunt",label:"SIEM HUNTING",icon:Radar},{id:"sigma",label:"SIGMA RULES",icon:Code2},{id:"yara",label:"YARA BASICS",icon:Bug},{id:"coverage",label:"COVERAGE",icon:ShieldCheck}];
 return <section className="section-page labs-page">
  <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
  <div className="eyebrow">PHASE 52 / THREAT HUNTING & DETECTION ENGINEERING</div>
  <h1>Find the signal. Engineer the detection.</h1>
  <p className="section-description">Investigate a synthetic SIEM dataset, write constrained search queries, test Sigma-style detections, explore YARA string matching and identify where monitoring still has gaps.</p>
  <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Local training data only. This is a deliberately limited teaching parser, not a production SIEM, full Sigma implementation or YARA engine. No endpoint scans, file execution or network requests occur.</span></div>
  <div className="threat-stats">
   <div><strong>{huntEvents.length}</strong><span>SYNTHETIC EVENTS</span></div><div><strong>{huntCases.length}</strong><span>HUNT CASES</span></div><div><strong>{detectionCoverage.length}</strong><span>ATT&CK MAPPINGS</span></div><div><strong>2</strong><span>RULE LABS</span></div>
  </div>
  <div className="workbench-tabs threat-tabs" aria-label="Threat hunting tools">{tabs.map(item=>{const Icon=item.icon;return <button type="button" key={item.id} className={tab===item.id?"active":""} aria-pressed={tab===item.id} onClick={()=>{setTab(item.id);setReportOpen(false);}}><Icon size={15}/><span>{item.label}</span></button>;})}</div>
  {tab==="hunt"&&<div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">01 / SIEM THREAT HUNTING</span><h2>Search the event timeline</h2><p>Choose a hunt objective, write a query and inspect the matching records. The query language supports allow-listed fields, equality, contains and numeric comparisons joined by AND.</p></div>
   <div className="hunt-case-selector">{huntCases.map(c=><button type="button" key={c.id} className={activeCase===c.id?"selected":""} onClick={()=>{setActiveCase(c.id);setQuery(c.starter);setReportOpen(false);}}><strong>{c.title}</strong><small>{c.objective}</small></button>)}</div>
   <div className="workbench-learning compact"><strong>Hunt objective</strong><p>{selectedCase.objective}</p><p><strong>Hint:</strong> {selectedCase.hint}</p></div>
   <label className="guided-exercise-question" htmlFor="hunt-query">Training query</label><textarea id="hunt-query" rows={3} value={query} onChange={e=>setQuery(e.target.value)} spellCheck={false} className="threat-code-editor"/>
   <div className="threat-query-help">Examples: <code>severity == "critical"</code> · <code>process contains "powershell"</code> · <code>bytes &gt; 1000000</code></div>
   {result.error?<div className="guided-exercise-feedback">{result.error}</div>:<div className={huntCorrect?"guided-exercise-feedback correct":"guided-exercise-feedback"}><strong>{result.matches.length} matching events {huntCorrect?"· Objective matched":""}</strong><p>{huntCorrect?selectedCase.lesson:"Compare your results with the stated objective. A query can be syntactically valid but still too broad or too narrow."}</p></div>}
   <div className="threat-event-table"><div className="threat-table-heading"><strong>EVENT RESULTS</strong><span>{result.matches.length} / {huntEvents.length}</span></div>{result.matches.map(event=><article key={event.id}><div><strong>{event.id}</strong><span>{new Date(event.timestamp).toLocaleTimeString("en-GB",{timeZone:"UTC"})} UTC</span></div><div><strong>{event.event}</strong><span>{event.host} · {event.user}</span></div><div><span className={"threat-severity "+event.severity}>{event.severity.toUpperCase()}</span><small>{event.source} · {event.src_ip}</small></div><p>{event.details}</p></article>)}{!result.error&&result.matches.length===0&&<p className="workbench-hint">No records matched. Try a broader condition or review the field names.</p>}</div>
   <label className="guided-exercise-question" htmlFor="hunt-notes">Analyst interpretation</label><textarea id="hunt-notes" rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="What does the evidence establish? What remains uncertain? Which additional source would you correlate?"/>
   <button type="button" onClick={()=>setReportOpen(true)} disabled={Boolean(result.error)||result.matches.length===0}><FileSearch size={14}/> GENERATE HUNT REPORT</button>
   {reportOpen&&<div className="professional-report-output"><strong>Threat-hunting case report</strong><textarea rows={16} readOnly value={report}/></div>}
  </div>}
  {tab==="sigma"&&<div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">02 / DETECTION ENGINEERING</span><h2>Build a Sigma-style rule</h2><p>Write a small YAML-like training rule, parse the supported selection and test it against the synthetic endpoint and identity records.</p></div>
   <div className="workbench-learning compact"><strong>Rule-writing concept</strong><p>A Sigma rule describes a detection in a portable format. This teaching lab implements one selection field and one condition, not the complete Sigma specification or backend conversion.</p></div>
   <label className="guided-exercise-question" htmlFor="sigma-rule">Rule source</label><textarea id="sigma-rule" rows={13} value={sigma} onChange={e=>setSigma(e.target.value)} spellCheck={false} className="threat-code-editor"/>
   {sigmaResult.error?<div className="guided-exercise-feedback">{sigmaResult.error}</div>:<div className="guided-exercise-feedback correct"><strong>Rule parsed: {sigmaResult.rule?.title}</strong><p>Field: {sigmaResult.rule?.field} · Match: {sigmaResult.rule?.operator} · Value: {sigmaResult.rule?.value}</p><p>{sigmaMatches.length} matching events in the training dataset.</p></div>}
   <div className="threat-event-table"><div className="threat-table-heading"><strong>SIGMA TEST RESULTS</strong><span>{sigmaMatches.length} MATCHES</span></div>{sigmaMatches.map(e=><article key={e.id}><div><strong>{e.id}</strong><span>{e.timestamp}</span></div><div><strong>{e.event}</strong><span>{e.host} · {e.process}</span></div><p>{e.details}</p></article>)}</div>
  </div>}
  {tab==="yara"&&<div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">03 / FILE INDICATOR MATCHING</span><h2>Explore YARA rule logic</h2><p>Build a constrained rule with quoted strings and an any/all condition. Test it against fixed text samples; no files are opened or scanned.</p></div>
   <label className="guided-exercise-question" htmlFor="yara-rule">Training rule</label><textarea id="yara-rule" rows={11} value={yara} onChange={e=>setYara(e.target.value)} spellCheck={false} className="threat-code-editor"/>
   {yaraResult.error?<div className="guided-exercise-feedback">{yaraResult.error}</div>:<div className="guided-exercise-feedback correct"><strong>Rule parsed: {yaraResult.rule?.name}</strong><p>Condition: {yaraResult.rule?.condition} of strings · {yaraMatches.length} sample matches.</p></div>}
   <div className="threat-event-table"><div className="threat-table-heading"><strong>FIXED TRAINING SAMPLES</strong><span>{yaraSamples.length} SAMPLES</span></div>{yaraSamples.map(s=><article key={s.id}><div><strong>{s.id}</strong><span>{yaraMatches.includes(s.id)?"MATCH":"NO MATCH"}</span></div><p><code>{s.content}</code></p></article>)}</div>
   <div className="workbench-learning compact"><strong>Important limitation</strong><p>Real YARA supports a much richer syntax and file/memory scanning model. This exercise only teaches string indicators and basic any/all logic against harmless text.</p></div>
  </div>}
  {tab==="coverage"&&<div className="workbench-module">
   <div className="workbench-module-heading"><span className="eyebrow">04 / DETECTION COVERAGE REVIEW</span><h2>What can we actually detect?</h2><p>Map available telemetry to ATT&CK technique references and distinguish covered, partial and uncovered behaviours.</p></div>
   <div className="coverage-summary"><div><strong>{detectionCoverage.filter(x=>x.status==="covered").length}</strong><span>COVERED</span></div><div><strong>{detectionCoverage.filter(x=>x.status==="partial").length}</strong><span>PARTIAL</span></div><div><strong>{detectionCoverage.filter(x=>x.status==="gap").length}</strong><span>GAPS</span></div></div>
   <div className="coverage-list">{detectionCoverage.map(item=><article key={item.id}><div><strong>{item.technique}</strong><span>{item.id}</span></div><badge className={"coverage-status "+item.status}>{item.status.toUpperCase()}</badge><p><strong>Evidence:</strong> {item.source}</p><p><strong>Gap / next step:</strong> {item.gap}</p></article>)}</div>
   <div className="workbench-learning"><strong>Engineering principle</strong><p>A technique mapped to a log source is not automatically detected. Validate event completeness, query logic, alert thresholds, false positives and response ownership before calling coverage effective.</p></div>
  </div>}
  <div className="workbench-learning"><strong>Professional boundary</strong><p>Use these concepts only with data and systems you are authorised to monitor. Preserve timestamps, document query scope, validate detections with benign test data and never treat an alert as proof of attribution or compromise.</p></div>
 </section>;
}
