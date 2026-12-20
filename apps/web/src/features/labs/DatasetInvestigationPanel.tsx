import { useState } from "react";
import { datasetInvestigations, type DatasetInvestigation, type DatasetQuestion } from "./datasetInvestigationData";

function normalize(value:string, type:string) {
  return type==="event_ids"
    ? value.split(",").map(part=>part.trim().toUpperCase()).sort().join(",")
    : value.trim().toUpperCase();
}
function download(name:string, content:string) {
  const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;
  link.download=name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function DatasetInvestigationPanel() {
  const [selected,setSelected]=useState(datasetInvestigations[0].id);
  const lab=datasetInvestigations.find(item=>item.id===selected) ?? datasetInvestigations[0];
  return <div className="workbench-control-card">
    <h2>Dataset Investigation Practice</h2>
    <p>Investigate fictional logs, check your evidence against deterministic answers and write an analyst report. This is unreviewed, session-only practice; it awards no CTF points or verified lab completions.</p>
    <label>Choose a case
      <select value={selected} onChange={e=>setSelected(e.target.value)}>
        {datasetInvestigations.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    <CaseWorkspace key={lab.id} lab={lab}/>
  </div>;
}
function CaseWorkspace({lab}:{lab:DatasetInvestigation}) {
  const [responses,setResponses]=useState<Record<string,string>>({});
  const [results,setResults]=useState<Record<string,boolean>>({});
  const [report,setReport]=useState("");
  const [revealed,setRevealed]=useState<Record<string,boolean>>({});
  const correct=lab.questions.filter(q=>results[q.id]===true).length;
  function check(q:DatasetQuestion) {
    setResults(prev=>({...prev,[q.id]:normalize(responses[q.id]??"",q.type)===normalize(q.answer,q.type)}));
  }
  return <>
    <h3>{lab.title}</h3>
    <p>{lab.summary}</p>
    <ul>{lab.objectives.map(item=><li key={item}>{item}</li>)}</ul>
    <div className="workbench-evidence-list">
      <h3>Evidence files</h3>
      {lab.evidence.map(file=><details key={file.name}>
        <summary>{file.name}</summary>
        <button type="button" className="secondary-button" onClick={()=>download(file.name,file.content)}>Download evidence</button>
        <pre className="web-security-code">{file.content}</pre>
        <p style={{overflowWrap:"anywhere"}}>SHA-256: {file.sha256}</p>
      </details>)}
    </div>
    <h3>Evidence checks</h3>
    <p role="status">{correct} / {lab.questions.length} current answers match. Revealed answers are allowed in practice.</p>
    {lab.questions.map((q,i)=><article className="guided-exercise" key={q.id}>
      <h4>{i+1}. {q.prompt}</h4>
      <label>Answer
        <input value={responses[q.id]??""} maxLength={1000} onChange={e=>{
          const value=e.target.value;
          setResponses(prev=>({...prev,[q.id]:value}));
          setResults(prev=>{const next={...prev};delete next[q.id];return next;});
        }}/>
      </label>
      <button type="button" className="secondary-button" disabled={!responses[q.id]?.trim()} onClick={()=>check(q)}>Check answer</button>
      {results[q.id]!==undefined && <p role="status">{results[q.id]?"Matches the evidence.":"Not yet. Review the relevant records and try again."}</p>}
      <details><summary>Hint</summary><p>{q.hint}</p></details>
      <button type="button" className="secondary-button" onClick={()=>setRevealed(prev=>({...prev,[q.id]:!prev[q.id]}))}>{revealed[q.id]?"Hide explanation":"Show explanation"}</button>
      {revealed[q.id] && <div><p>Expected answer: {q.answer}</p><ul>{q.supportingEvents.map(item=><li key={item}>{item}</li>)}</ul></div>}
    </article>)}
    <h3>Analyst report</h3>
    <label>{lab.reportPrompt}<textarea rows={6} maxLength={8000} value={report} onChange={e=>setReport(e.target.value)}/></label>
    <h4>Self-review rubric</h4>
    <ul>{lab.rubric.map(item=><li key={item}>{item}</li>)}</ul>
    <p>Your written report requires human review; the evidence checks do not grade it.</p>
    <button type="button" className="secondary-button" onClick={()=>download(lab.id+"-report.json",JSON.stringify({
      caseId:lab.id,sourceDigest:lab.sourceDigest,practiceOnly:true,
      evidenceChecks:lab.questions.map(q=>({question:q.prompt,response:responses[q.id]??"",matched:results[q.id]??null})),
      report
    },null,2))}>Export my report</button>
    <button type="button" className="secondary-button" onClick={()=>{setResponses({});setResults({});setReport("");setRevealed({});}}>Reset case</button>
    <p>Switching cases or leaving this workspace clears session notes. Export your report first if needed.</p>
  </>;
}
