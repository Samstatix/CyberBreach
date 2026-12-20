import { useState } from "react";
import { missions, startRange, setRule, setIsolation, setLogging, saveSnapshot, restoreSnapshot, verify, assess, compareBaseline, type Mission, type Rule } from "./virtualRange";
function download(data:unknown) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const link=document.createElement("a");link.href=url;link.download="cyberbreach-range-report.json";
  document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function VirtualRangePanel(){
  const [id,setId]=useState(missions[0].id);
  const [pending,setPending]=useState("");
  const selected=missions.find(m=>m.id===id)??missions[0];
  return <section className="workbench-control-card" aria-label="Virtual cyber range">
    <h2>Virtual Cyber Range</h2>
    <p>Configure a fictional network, preserve necessary services and verify the results. This browser-only model uses fixed training nodes and flows; it does not run commands, open sockets, or deploy virtual machines.</p>
    <label>Choose mission<select value={pending||id} onChange={e=>setPending(e.target.value===id?"":e.target.value)}>
      {missions.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}
    </select></label>
    {pending && pending!==id && <div><p>Switch missions? Current configuration and notes will be lost unless exported.</p>
      <button type="button" className="secondary-button" onClick={()=>{setId(pending);setPending("");}}>Switch mission</button>
      <button type="button" className="secondary-button" onClick={()=>setPending("")}>Cancel</button></div>}
    <RangeWorkspace key={selected.id} mission={selected}/>
  </section>;
}
function RangeWorkspace({mission}:{mission:Mission}){
  const [state,setState]=useState(()=>startRange(mission.id));
  const [notes,setNotes]=useState("");
  const [confirm,setConfirm]=useState<"reset"|"restore"|"">("");
  const [inspect,setInspect]=useState<"topology"|"policy"|"traffic"|"audit">("topology");
  const result=assess(state);
  const baseline=compareBaseline(state);
  const name=(id:string)=>mission.nodes.find(n=>n.id===id)?.name??id;
  const output=inspect==="topology"?mission.nodes.map(n=>n.name+" ["+n.zone+"] — "+(state.config.isolated.includes(n.id)?"isolated":"online")).join("\n"):
    inspect==="policy"?mission.flows.map(f=>f.id+" — "+state.config.rules[f.id]).join("\n"):
    inspect==="traffic"?(result.fresh?state.observations.map(o=>o.flow+" — "+o.outcome+" ("+o.reason+")"+(o.logged?" [logged]":" [logging off]")).join("\n"):"Run traffic verification for the current configuration."):
    state.audit.join("\n");
  return <>
    <h3>{mission.title}</h3><p>{mission.situation}</p>
    <div className="workbench-output"><small>MISSION CHECKS</small><strong>{result.passed} / {result.total}</strong></div>
    <p role="status">{result.complete?"Mission complete — all objectives verified.":result.fresh?"Current configuration verified; review remaining objectives.":"Traffic checks pending: run verification after configuration changes."}</p>
    <h4>Network topology and endpoint controls</h4>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"12px"}}>
      {mission.nodes.map(n=><div className="workbench-control-card" key={n.id}>
        <strong>{n.name}</strong><p>{n.zone} · {n.role}</p>
        <label><input type="checkbox" checked={state.config.isolated.includes(n.id)} onChange={e=>setState(prev=>setIsolation(prev,n.id,e.target.checked))}/> Isolate endpoint</label>
        <small>{state.config.isolated.includes(n.id)?"Isolated (both directions)":"Online"}</small>
      </div>)}
    </div>
    <h4>Firewall policy · directed connections</h4>
    <p>Rules apply only to the listed fictional flows. Isolation overrides an allow rule.</p>
    {mission.flows.map(f=><div className="guided-exercise" key={f.id}>
      <strong>{name(f.from)} → {name(f.to)}</strong><p>{f.service} · {f.description}</p>
      <label>Policy<select value={state.config.rules[f.id]} onChange={e=>setState(prev=>setRule(prev,f.id,e.target.value as Rule))}>
        <option value="allow">Allow</option><option value="deny">Deny</option>
      </select></label>
      {result.fresh&&state.observations.filter(o=>o.flow===f.id).map(o=><p key={o.flow}>Observed: {o.outcome} — {o.reason}</p>)}
    </div>)}
    <label><input type="checkbox" checked={state.config.logging} onChange={e=>setState(prev=>setLogging(prev,e.target.checked))}/> Enable simulated traffic audit logging</label>
    <div className="workbench-learning">
      <h4>Verify and assess</h4>
      <button type="button" className="secondary-button" onClick={()=>{setState(verify);setInspect("traffic");}}>Run traffic verification</button>
      <ul>{result.checks.map(c=><li key={c.id}>{c.passed?"Passed":"Pending / unmet"} — {c.text}</li>)}</ul>
    </div>
    <div className="workbench-learning">
      <h4>Change impact preview</h4>
      <p>Compare the initial policy to the current model. This predicts effective access; run traffic verification separately to validate objectives.</p>
      <ul>{baseline.flows.map(f=><li key={f.id}><strong>{f.id}</strong>: configured {f.configuredBefore} → {f.configuredAfter}; effective {f.effectiveBefore} → {f.effectiveAfter} ({f.reason})</li>)}</ul>
      <p>Newly isolated: {baseline.isolatedAdded.map(name).join(", ")||"None"}. Reconnected: {baseline.isolatedRemoved.map(name).join(", ")||"None"}. Logging: {baseline.loggingBefore?"on":"off"} → {baseline.loggingAfter?"on":"off"}.</p>
    </div>
    <h4>Range inspector</h4>
    <p>Read-only views of the simulation; no shell or real network access. The audit retains the last 100 entries.</p>
    <label>Inspect<select value={inspect} onChange={e=>setInspect(e.target.value as typeof inspect)}>
      <option value="topology">Topology</option><option value="policy">Policy</option><option value="traffic">Traffic results</option><option value="audit">Change audit</option>
    </select></label>
    <pre className="web-security-code" style={{whiteSpace:"pre-wrap"}}>{output}</pre>
    <h4>Configuration snapshot</h4>
    <button type="button" className="secondary-button" onClick={()=>setState(saveSnapshot)}>{state.snapshot?"Replace snapshot":"Save snapshot"}</button>
    <button type="button" className="secondary-button" disabled={!state.snapshot} onClick={()=>setConfirm("restore")}>Restore snapshot</button>
    <button type="button" className="secondary-button" onClick={()=>setConfirm("reset")}>Reset mission</button>
    {confirm&&<div><p>{confirm==="reset"?"Reset configuration, snapshot, audit and notes?":"Restore saved configuration? Traffic verification must be repeated."}</p>
      <button type="button" className="secondary-button" onClick={()=>{if(confirm==="reset"){setState(startRange(mission.id));setNotes("");setInspect("topology");}else setState(restoreSnapshot);setConfirm("");}}>Confirm</button>
      <button type="button" className="secondary-button" onClick={()=>setConfirm("")}>Cancel</button></div>}
    <h4>Analyst handoff</h4>
    <label>Explain changes, preserved services and remaining limitations<textarea rows={4} maxLength={3000} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
    <button type="button" className="secondary-button" onClick={()=>download({version:2,practiceOnly:true,missionId:mission.id,state,assessment:result,baseline,notes})}>Export mission report</button>
    <p>Practice-only session state; written notes are not graded. Export before leaving. The model represents only these directed flows, not a real network.</p>
  </>;
}
