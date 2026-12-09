import {useMemo,useState} from "react";
import {labBlueprints,validateLabBlueprint,createRangeExport,estimateRangeResources} from "./rangeBlueprintEngine";
import "./rangeBlueprintDesigner.css";
export default function RangeBlueprintDesigner(){
 const [selected,setSelected]=useState("mini-soc"),[ack,setAck]=useState(false),[customName,setCustomName]=useState("");
 const base=labBlueprints.find(x=>x.id===selected)??labBlueprints[0];
 const blueprint=useMemo(()=>({...base,name:customName.trim()||base.name}),[base,customName]);
 const result=validateLabBlueprint(blueprint),estimate=estimateRangeResources(blueprint);
 function exportBlueprint(){const payload=createRangeExport(blueprint);const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="cyberbreach-"+blueprint.id+"-range-blueprint.json";a.click();URL.revokeObjectURL(url);}
 return <section className="cb-range-designer"><header><div><span>PHASES 201–210 · LAB-AS-CODE</span><h3>Cyber Range Blueprint Designer</h3><p>Design reproducible, segmented training environments inspired by open cyber-range projects. This exports a reviewed blueprint only; it does not launch infrastructure.</p></div><b>NO AUTO-DEPLOY</b></header>
 <div className="cb-range-layout"><aside><h4>Choose an environment</h4>{labBlueprints.map(x=><button type="button" key={x.id} className={selected===x.id?"selected":""} onClick={()=>{setSelected(x.id);setCustomName("");setAck(false);}}><b>{x.name}</b><small>{x.difficulty} · {x.nodes.length} nodes</small></button>)}</aside>
 <main><label>Range name<input value={customName} onChange={e=>setCustomName(e.target.value)} placeholder={base.name}/></label><p>{base.description}</p><div className="cb-range-nodes">{base.nodes.map(n=><article key={n.id}><span>{n.segment.toUpperCase()} · {n.role}</span><b>{n.name}</b><small>{n.purpose}</small><small>{n.cpu} vCPU · {n.memoryGb} GB RAM</small><code>{n.image}</code></article>)}</div>
 <div className="cb-range-stats"><div><b>{estimate.nodeCount}</b><small>Nodes</small></div><div><b>{estimate.cpu}</b><small>vCPU</small></div><div><b>{estimate.memoryGb} GB</b><small>RAM</small></div></div>
 <h4>Learning outcomes</h4><ul>{base.learningOutcomes.map(x=><li key={x}>{x}</li>)}</ul>
 <h4>Preflight validation</h4><div className="cb-range-validation">{result.issues.length?result.issues.map((x,i)=><p key={i} className={x.severity}><b>{x.severity.toUpperCase()} · {x.code}</b> {x.message}</p>):<p className="ok">No blocking blueprint issues found. This is structural validation, not a security certification.</p>}</div>
 <label className="cb-range-ack"><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/> I will deploy only in an isolated environment I own or am authorised to administer, using fake data and reviewed images.</label>
 <button type="button" disabled={!result.canExport||!ack} onClick={exportBlueprint}>Export range blueprint (JSON)</button>
 </main></div>
 <footer>Open-source inspiration: <a href="https://github.com/stratosphereips/stratocyberlab" target="_blank" rel="noreferrer">StratoCyberLab</a>, <a href="https://github.com/LelioCosta/orion-range" target="_blank" rel="noreferrer">Orion Range</a>, <a href="https://github.com/stoptalkingishh/cei-labs-engine" target="_blank" rel="noreferrer">CEI Labs Engine</a> and <a href="https://github.com/Auditware/k8-labs" target="_blank" rel="noreferrer">k8-labs</a>. These projects have different requirements and licences; inspect each upstream repository before reuse. CyberBreach does not copy their source code or provision their infrastructure.</footer>
 </section>;
}
