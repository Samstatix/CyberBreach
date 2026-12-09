import{useMemo,useState}from"react";
import{Activity,Search,Filter}from"lucide-react";
import{filterSiemEvents,getSiemSources,siemEvents,siemSeverities,type SiemSeverity}from"./siemInvestigation";
export default function SiemInvestigationLab(){
 const[severity,setSeverity]=useState<"all"|SiemSeverity>("all");
 const[source,setSource]=useState("all");
 const[query,setQuery]=useState("");
 const[selected,setSelected]=useState("EVT-4107");
 const sources=useMemo(()=>getSiemSources(siemEvents),[]);
 const visible=useMemo(()=>filterSiemEvents(siemEvents,severity,source,query),[severity,source,query]);
 const event=visible.find(e=>e.id===selected)??visible[0];
 return <section className="siem-investigation-lab" aria-labelledby="siem-lab-title">
 <div className="siem-lab-heading"><div><span className="eyebrow"><Activity size={13}/> 25 / INTERACTIVE SIEM INVESTIGATION LAB</span><h3 id="siem-lab-title">Turn noisy telemetry into an evidence-led investigation.</h3></div><span className="adaptive-account-state">{visible.length}/{siemEvents.length} EVENTS</span></div>
 <p>Explore a fictional security event stream. Filter, select and assess records without connecting to a live SIEM or accessing real systems.</p>
 <div className="siem-lab-filters"><label><Search size={12}/> SEARCH<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Event, asset or keyword"/></label><label><Filter size={12}/> SEVERITY<select value={severity} onChange={e=>setSeverity(e.target.value as "all"|SiemSeverity)}>{siemSeverities.map(s=><option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label><label>SOURCE<select value={source} onChange={e=>setSource(e.target.value)}>{sources.map(s=><option key={s} value={s}>{s==="all"?"ALL SOURCES":s}</option>)}</select></label></div>
 <div className="siem-lab-layout"><div className="siem-event-list" aria-label="Synthetic SIEM events">{visible.map(e=><button type="button" key={e.id} className={event?.id===e.id?"active":""} onClick={()=>setSelected(e.id)}><span>{e.time} · {e.id}</span><strong>{e.event}</strong><small>{e.source} / {e.asset}</small><em className={"severity-"+e.severity}>{e.severity.toUpperCase()}</em></button>)}{visible.length===0&&<p className="siem-empty">No synthetic events match these filters.</p>}</div>
 {event?<article className="siem-event-detail" aria-live="polite"><span>SELECTED EVENT · {event.id}</span><h4>{event.event}</h4><div><b>TIME / SOURCE</b><p>{event.time} · {event.source}</p></div><div><b>ASSET</b><p>{event.asset}</p></div><div><b>OBSERVATION</b><p>{event.summary}</p></div><div><b>INVESTIGATION GUIDANCE</b><p>{event.disposition}</p></div><small>Severity is a triage hint, not a confirmed incident classification.</small></article>:<article className="siem-event-detail"><h4>Select a matching event</h4><p>Adjust the filters to inspect the synthetic event stream.</p></article>}</div>
 <small>All records are fabricated training fixtures. No network traffic is collected, no SIEM is queried and no response action is executed.</small>
 </section>;
}
