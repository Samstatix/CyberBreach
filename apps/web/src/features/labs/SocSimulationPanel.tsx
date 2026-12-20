import { useState } from "react";
import { alerts, actions, dispositions, priorities, startShift, advance, visibleAlerts, review, metrics, shiftDebrief, lastMinute, type Alert, type Severity, type Disposition, type Action, type Review } from "./socSimulation";
const dispositionLabels:Record<Disposition,string>={benign:"Benign / explained",investigate:"Needs investigation",incident:"Confirmed incident in exercise"};
const actionLabels:Record<Action,string>={close_verified:"Close with evidence",request_context:"Request more context",escalate_containment:"Escalate to incident lead for containment"};
const blank=()=>({priority:"",disposition:"",action:"",citations:[] as string[],notes:""});
function exportShift(data:unknown) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const link=document.createElement("a");
  link.href=url;link.download="cyberbreach-soc-shift.json";document.body.append(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function SocSimulationPanel() {
  const [shift,setShift]=useState(startShift);
  const [selected,setSelected]=useState(alerts[0].id);
  const [query,setQuery]=useState("");
  const [severity,setSeverity]=useState("all");
  const [status,setStatus]=useState("all");
  const [drafts,setDrafts]=useState<Record<string,ReturnType<typeof blank>>>({});
  const [message,setMessage]=useState("");
  const [confirmReset,setConfirmReset]=useState(false);
  const m=metrics(shift);
  const debrief=shiftDebrief(shift);
  const queue=visibleAlerts(shift).filter(a=>
    (severity==="all"||a.severity===severity) &&
    (status==="all"||(status==="reviewed"?!!shift.reviews[a.id]:!shift.reviews[a.id])) &&
    [a.id,a.title,a.source,a.asset].some(s=>s.toLowerCase().includes(query.toLowerCase().trim())));
  const current=queue.find(a=>a.id===selected)??queue[0];
  const draft=current?drafts[current.id]??blank():blank();
  return <section className="workbench-control-card" aria-label="SOC analyst simulation">
    <h2>SOC Analyst Shift</h2>
    <p>Review fictional alerts as they arrive. Each minute is advanced manually; all evidence and response actions are simulated. Practice feedback only, no ranked points or account credit.</p>
    <div className="workbench-grid">
      <div className="workbench-output"><small>SIMULATED MINUTE</small><strong>{shift.minute} / {lastMinute}</strong></div>
      <div className="workbench-output"><small>PENDING ALERTS</small><strong>{m.pending} / {m.arrived} arrived</strong></div>
      <div className="workbench-output"><small>REVIEWED</small><strong>{m.reviewed} / {alerts.length}</strong></div>
      <div className="workbench-output"><small>PRACTICE CHECKS</small><strong>{m.points} / {m.possible} assessed</strong></div>
    </div>
    <button type="button" className="secondary-button" disabled={shift.minute===lastMinute} onClick={()=>{setShift(advance(shift));setMessage("");}}>Advance one minute</button>
    <button type="button" className="secondary-button" onClick={()=>exportShift({practiceOnly:true,version:2,minute:shift.minute,metrics:m,debrief,reviews:shift.reviews,drafts:Object.fromEntries(Object.entries(drafts).filter(([id])=>!shift.reviews[id]))})}>Export shift report</button>
    <button type="button" className="secondary-button" onClick={()=>setConfirmReset(true)}>Reset shift</button>
    {confirmReset && <div><p>Reset all decisions and notes for this shift?</p><button type="button" onClick={()=>{setShift(startShift());setDrafts({});setSelected(alerts[0].id);setQuery("");setSeverity("all");setStatus("all");setConfirmReset(false);setMessage("");}}>Confirm reset</button><button type="button" onClick={()=>setConfirmReset(false)}>Cancel</button></div>}
    {m.complete && <p role="status">Shift complete. {m.points} of {m.possible} rubric checks matched. Review explanations and export your report.</p>}
    <div className="workbench-grid">
      <aside className="workbench-control-card">
        <h3>Alert queue</h3>
        <label>Search alerts<input value={query} onChange={e=>setQuery(e.target.value)} maxLength={100} placeholder="ID, asset, source or title"/></label>
        <label>Sensor severity<select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="all">All</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></label>
        <label>Review status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All</option><option value="pending">Pending</option><option value="reviewed">Reviewed</option></select></label>
        <p role="status">{queue.length} matching alerts</p>
        {queue.map(a=><button type="button" key={a.id} className="secondary-button" aria-pressed={current?.id===a.id}
          onClick={()=>{setSelected(a.id);setMessage("");}}>{a.id} · {a.title} — {a.severity} · {shift.reviews[a.id]?"Reviewed":"Pending"}</button>)}
        {queue.length===0&&<p>No matching alerts. Change filters or advance the clock.</p>}
      </aside>
      <div className="workbench-result-card">
        {current?<AlertWorkspace key={current.id} alert={current} draft={draft} result={shift.reviews[current.id]}
          onChange={next=>setDrafts(prev=>({...prev,[current.id]:next}))}
          submit={()=>{try{const next=review(shift,current.id,{...draft,priority:draft.priority as Severity,disposition:draft.disposition as Disposition,action:draft.action as Action});setShift(next);setDrafts(prev=>Object.fromEntries(Object.entries(prev).filter(([id])=>id!==current.id)));setMessage("Decision recorded.");}catch{setMessage("Complete all decision fields, evidence and notes before submitting.");}}}/>:<p>Select an alert to inspect its evidence.</p>}
        {message&&<p role="status">{message}</p>}
      </div>
    </div>
    <div className="workbench-learning">
      <h3>Shift handoff and debrief</h3>
      <p>Mean simulated delay before review: {debrief.meanReviewDelay===null?"Not assessed":debrief.meanReviewDelay.toFixed(1)+" minutes"}. This is not a real response-time SLA.</p>
      <ul>{Object.entries(debrief.dimensions).map(([dimension,count])=><li key={dimension}>{dimension}: {count} / {debrief.reviewed} reviewed alerts matched</li>)}</ul>
      <h4>Outstanding queue</h4>
      {debrief.pending.length?<ul>{debrief.pending.map(a=><li key={a.id}>{a.id}: {a.title} · {a.sensorSeverity} sensor severity · waiting {a.waitingMinutes} simulated min</li>)}</ul>:<p>No arrived alerts remain pending.</p>}
      <p>Analyst-marked incidents: {debrief.incidentReviews.join(", ")||"None"}. Context requests: {debrief.contextRequests.join(", ")||"None"}. These reflect submitted decisions, not independently verified outcomes.</p>
    </div>
    <p>Notes are not automatically graded. Feedback checks priority, disposition, response choice and exact required evidence citations (one point each). Sensor severity is not necessarily the correct analyst priority. Progress and drafts are session-only; export before leaving.</p>
  </section>;
}
function AlertWorkspace({alert,draft,result,onChange,submit}:{alert:Alert;draft:ReturnType<typeof blank>;result?:Review;onChange:(draft:ReturnType<typeof blank>)=>void;submit:()=>void}) {
  return <>
    <h3>{alert.id}: {alert.title}</h3>
    <p>{alert.source} · {alert.asset} · sensor severity {alert.severity} · minute {alert.minute}</p>
    <h4>Evidence timeline</h4>
    <ul>{alert.evidence.map(e=><li key={e.id}><strong>{e.id} · minute {e.minute} · {e.source}</strong><p>{e.detail}</p></li>)}</ul>
    {result?<div className="workbench-learning">
      <h4>Decision review: {result.points} / 4</h4>
      <ul>
        <li>Priority: {result.matches.priority?"Matched":"Review"} — expected {alert.expected.priority}</li>
        <li>Disposition: {result.matches.disposition?"Matched":"Review"} — expected {dispositionLabels[alert.expected.disposition]}</li>
        <li>Response: {result.matches.action?"Matched":"Review"} — expected {actionLabels[alert.expected.action]}</li>
        <li>Citations: {result.matches.evidence?"Matched":"Review"} — expected {alert.expected.citations.join(", ")}</li>
      </ul>
      <p>{alert.explanation}</p>
      <h4>Your submitted assessment</h4>
      <p>{result.decision.priority} · {dispositionLabels[result.decision.disposition]} · {actionLabels[result.decision.action]}</p>
      <p>Evidence: {result.decision.citations.join(", ")}</p><p>{result.decision.notes}</p>
    </div>:<>
      <label>Analyst priority<select value={draft.priority} onChange={e=>onChange({...draft,priority:e.target.value})}><option value="">Choose priority</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Disposition<select value={draft.disposition} onChange={e=>onChange({...draft,disposition:e.target.value})}><option value="">Choose disposition</option>{dispositions.map(d=><option key={d} value={d}>{dispositionLabels[d]}</option>)}</select></label>
      <label>Simulated response<select value={draft.action} onChange={e=>onChange({...draft,action:e.target.value})}><option value="">Choose response</option>{actions.map(a=><option key={a} value={a}>{actionLabels[a]}</option>)}</select></label>
      <fieldset><legend>Cite only the decisive evidence records</legend>{alert.evidence.map(e=><label key={e.id}><input type="checkbox" checked={draft.citations.includes(e.id)} onChange={ev=>onChange({...draft,citations:ev.target.checked?[...draft.citations,e.id]:draft.citations.filter(id=>id!==e.id)})}/>{e.id} — {e.source}</label>)}</fieldset>
      <label>Analyst rationale<textarea rows={4} maxLength={2000} value={draft.notes} onChange={e=>onChange({...draft,notes:e.target.value})} placeholder="Explain observations, uncertainties and why this response is appropriate."/></label>
      <button type="button" className="secondary-button" disabled={!draft.priority||!draft.disposition||!draft.action||!draft.citations.length||!draft.notes.trim()} onClick={submit}>Submit and lock decision</button>
    </>}
  </>;
}
