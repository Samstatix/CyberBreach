import { useMemo, useState } from "react";
import { Activity, AlertTriangle, Crosshair, Download, FileSearch, Filter, ListChecks, Network, RotateCcw, ShieldCheck, Upload } from "lucide-react";
import { parseSecurityEvents, type EventSeverity, type SecurityEvent } from "./socWorkbench";
import { runThreatHunt, starterHuntRules, type HuntFinding } from "./threatHuntEngine";

const sample = [
  {timestamp:"2026-12-12T09:12:42Z",severity:"medium",event_type:"failed_login",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Authentication failed"},
  {timestamp:"2026-12-12T09:13:02Z",severity:"medium",event_type:"failed_login",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Authentication failed"},
  {timestamp:"2026-12-12T09:13:22Z",severity:"medium",event_type:"failed_login",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Authentication failed"},
  {timestamp:"2026-12-12T09:13:42Z",severity:"medium",event_type:"failed_login",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Authentication failed"},
  {timestamp:"2026-12-12T09:14:02Z",severity:"high",event_type:"failed_login",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Multiple failed authentication attempts from one source"},
  {timestamp:"2026-12-12T09:15:11Z",severity:"medium",event_type:"authentication",source_ip:"198.51.100.24",destination_ip:"10.10.4.12",user:"analyst.test",host:"vpn-gateway-01",message:"Authentication succeeded after repeated failures"},
  {timestamp:"2026-12-12T09:16:40Z",severity:"high",event_type:"process_start",source_ip:"10.10.4.12",destination_ip:"",user:"analyst.test",host:"WS-044",message:"Unusual PowerShell child process observed; hash 44d88612fea8a8f36de82e1278abb02f"},
  {timestamp:"2026-12-12T09:18:03Z",severity:"critical",event_type:"dns_query",source_ip:"10.10.4.12",destination_ip:"203.0.113.77",user:"analyst.test",host:"WS-044",message:"Repeated DNS requests to cdn-update.test"},
  {timestamp:"2026-12-12T09:18:13Z",severity:"medium",event_type:"dns_query",source_ip:"10.10.4.12",destination_ip:"203.0.113.77",query:"cdn-update.test",user:"analyst.test",host:"WS-044",message:"DNS query cdn-update.test"},
  {timestamp:"2026-12-12T09:18:23Z",severity:"medium",event_type:"dns_query",source_ip:"10.10.4.12",destination_ip:"203.0.113.77",query:"cdn-update.test",user:"analyst.test",host:"WS-044",message:"DNS query cdn-update.test"},
  {timestamp:"2026-12-12T09:19:27Z",severity:"high",event_type:"network_connection",source_ip:"10.10.4.12",destination_ip:"203.0.113.77",user:"analyst.test",host:"WS-044",message:"Unexpected outbound connection to 203.0.113.77"},
  {timestamp:"2026-12-12T09:22:10Z",severity:"medium",event_type:"file_write",source_ip:"10.10.4.12",destination_ip:"",user:"analyst.test",host:"WS-044",message:"Executable written to a user temporary directory"},
  {timestamp:"2026-12-12T09:25:48Z",severity:"info",event_type:"endpoint_isolation",source_ip:"10.10.4.12",destination_ip:"",user:"soc.analyst",host:"WS-044",message:"Training simulation: endpoint isolated by analyst"},
];
const severities: EventSeverity[] = ["critical","high","medium","low","info","unknown"];
const label = (value: string) => value.replace(/_/g," ").replace(/\b\w/g,(letter)=>letter.toUpperCase());
const defang = (value: string) => value.replace(/\./g,"[.]").replace(/@/g,"[@]");

export default function PublicSocWorkbench() {
  const [input,setInput] = useState("");
  const [events,setEvents] = useState<SecurityEvent[]>([]);
  const [indicators,setIndicators] = useState<ReturnType<typeof parseSecurityEvents>["indicators"]>([]);
  const [error,setError] = useState("");
  const [severity,setSeverity] = useState("all");
  const [query,setQuery] = useState("");
  const [caseTitle,setCaseTitle] = useState("Unclassified security event investigation");
  const [notes,setNotes] = useState("");
  const [parsedAt,setParsedAt] = useState("");
  const [showAll,setShowAll] = useState(false);
  const [huntFindings,setHuntFindings] = useState<HuntFinding[]>([]);
  const [huntRan,setHuntRan] = useState(false);

  function runParse(value=input) {
    try {
      const result = parseSecurityEvents(value);
      setEvents(result.events); setIndicators(result.indicators); setError(""); setParsedAt(new Date().toISOString()); setSeverity("all"); setQuery(""); setShowAll(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to parse these records."); }
  }
  const filtered = useMemo(() => events.filter((event) => {
    const term = query.trim().toLowerCase();
    return (severity==="all" || event.severity===severity) && (!term || [event.timestamp,event.eventType,event.source,event.destination,event.user,event.host,event.message].join(" ").toLowerCase().includes(term));
  }),[events,severity,query]);
  const counts = useMemo(() => Object.fromEntries(severities.map((key)=>[key,events.filter((event)=>event.severity===key).length])) as Record<EventSeverity,number>,[events]);
  const highRisk = counts.critical+counts.high;
  const timeline = useMemo(()=>[...events].filter(e=>e.timestampMs!==null).sort((a,b)=>(a.timestampMs??0)-(b.timestampMs??0)),[events]);
  const displayed = showAll ? filtered : filtered.slice(0,100);

  function loadSample() { const value=JSON.stringify(sample,null,2);setInput(value);runParse(value); }
  function runHunt() { const result=runThreatHunt(events,starterHuntRules);setHuntFindings(result.findings);setHuntRan(true); }
  function clear() { setInput("");setEvents([]);setIndicators([]);setError("");setNotes("");setQuery("");setSeverity("all");setParsedAt("");setHuntFindings([]);setHuntRan(false); }
  function exportReport() {
    const report = { product:"CyberBreach SOC Investigation Workbench",schemaVersion:1,exportedAt:new Date().toISOString(),case:{title:caseTitle,analystNotes:notes},summary:{totalEvents:events.length,highRiskEvents:highRisk,indicatorCount:indicators.length,severityCounts:counts},indicators:indicators.map(({value,type,count,eventIds})=>({value,type,count,eventIds})),timeline:timeline.map(({id,timestamp,severity,eventType,source,destination,user,host,message})=>({id,timestamp,severity,eventType,source,destination,user,host,message})),hunt:{rulesEvaluated:starterHuntRules.length,findings:huntFindings},limitations:["Offline parsing and detection only; no remote enrichment or attribution is performed.","Rule matches are investigation leads, not proof of malicious activity.","Starter rules implement a limited learning subset, not full Sigma specification or production SIEM parity.","Threshold rules use the best available timestamp window and require consistent source fields.","Timestamps are interpreted using the browser runtime; validate timezone and source clock drift.","Review source data handling and privacy obligations before importing logs."]};
    const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="cyberbreach-investigation-report.json";anchor.click();URL.revokeObjectURL(url);
  }

  return <section className="cb-soc-workbench" aria-labelledby="cb-soc-title">
    <div className="cb-soc-heading"><div><span className="cb-error-code">OFFLINE ANALYSIS · LOCAL PROCESSING</span><h2 id="cb-soc-title">SOC Investigation Workbench</h2><p>Import or paste JSON, NDJSON or CSV security events. Build a searchable event timeline, review common indicators and write an evidence-led case note. Data is processed in this browser and is not sent to CyberBreach servers.</p></div><FileSearch size={27}/></div>
    <div className="cb-soc-input-panel">
      <div className="cb-soc-input-top"><label htmlFor="cb-soc-input">EVENT DATA · JSON / NDJSON / CSV</label><span>MAX 1 MB · 5,000 EVENTS</span></div>
      <textarea id="cb-soc-input" value={input} onChange={e=>setInput(e.target.value)} placeholder={'Paste a JSON array, newline-delimited JSON or CSV with headers.\n\nExample: timestamp,severity,source_ip,message'} spellCheck={false}/>
      <div className="cb-soc-input-actions"><button type="button" onClick={loadSample}><Activity size={14}/> LOAD TRAINING SAMPLE</button><button type="button" onClick={()=>runParse()} disabled={!input.trim()}><Upload size={14}/> ANALYSE EVENTS</button><button type="button" className="quiet" onClick={clear}><RotateCcw size={14}/> CLEAR</button></div>
      {error&&<p className="cb-soc-error" role="alert"><AlertTriangle size={15}/>{error}</p>}
      <p className="cb-soc-privacy"><ShieldCheck size={14}/> Local-only parsing. Do not paste secrets, credentials, personal data or production logs unless you have permission and a lawful basis.</p>
    </div>
    {events.length>0&&<>
      <div className="cb-soc-case-meta"><label>CASE TITLE<input value={caseTitle} maxLength={120} onChange={e=>setCaseTitle(e.target.value)}/></label><span>Analysed {new Date(parsedAt).toLocaleString()}</span></div>
      <div className="cb-soc-kpis">
        <div><span>TOTAL EVENTS</span><strong>{events.length.toLocaleString()}</strong></div>
        <div><span>HIGH / CRITICAL</span><strong className={highRisk?"risk":""}>{highRisk.toLocaleString()}</strong></div>
        <div><span>UNIQUE INDICATORS</span><strong>{indicators.length.toLocaleString()}</strong></div>
        <div><span>TIMELINE POINTS</span><strong>{timeline.length.toLocaleString()}</strong></div>
      </div>
      <div className="cb-soc-grid">
        <section className="cb-soc-card cb-soc-events"><div className="cb-soc-card-head"><div><span className="cb-error-code">EVIDENCE VIEW</span><h3>Event records</h3></div><ListChecks size={19}/></div>
          <div className="cb-soc-filters"><label><Filter size={14}/><select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="all">All severities</option>{severities.map(s=><option key={s} value={s}>{label(s)} ({counts[s]})</option>)}</select></label><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events, hosts, IPs or users"/></div>
          <div className="cb-soc-table-wrap"><table><thead><tr><th>TIME</th><th>SEVERITY</th><th>EVENT</th><th>HOST / USER</th><th>DETAIL</th></tr></thead><tbody>{displayed.map(event=><tr key={event.id}><td>{event.timestamp||"No timestamp"}</td><td><span className={"cb-soc-severity "+event.severity}>{label(event.severity)}</span></td><td>{label(event.eventType||"unknown")}</td><td>{event.host||"—"}<small>{event.user||"—"}</small></td><td>{event.message||"—"}<small>{event.source?defang(event.source):"—"}{event.destination?" → "+defang(event.destination):""}</small></td></tr>)}</tbody></table></div>
          <div className="cb-soc-list-foot"><span>Showing {displayed.length} of {filtered.length} matching records</span>{filtered.length>100&&<button type="button" onClick={()=>setShowAll(!showAll)}>{showAll?"SHOW FIRST 100":"SHOW ALL MATCHES"}</button>}</div>
        </section>
        <section className="cb-soc-card cb-soc-intel"><div className="cb-soc-card-head"><div><span className="cb-error-code">PATTERN MATCHES · NOT VERDICTS</span><h3>Indicators observed</h3></div><Network size={19}/></div>
          {indicators.length===0?<p className="cb-soc-muted">No IP addresses, domains or file hashes were detected in these records.</p>:<ul className="cb-soc-ioc-list">{indicators.slice(0,30).map((ioc)=><li key={ioc.type+":"+ioc.value}><span><strong>{defang(ioc.value)}</strong><small>{ioc.type} · {ioc.count} match{ioc.count===1?"":"es"}</small></span><small>{ioc.eventIds.length} events</small></li>)}</ul>}
          <p className="cb-soc-muted">Indicators are extracted from text patterns only. Validate context, ownership, reputation and timestamps before drawing conclusions. Private IPs and example addresses are not automatically malicious.</p>
        </section>
      </div>
      <section className="cb-soc-card cb-soc-hunt"><div className="cb-soc-card-head"><div><span className="cb-error-code">PHASE 711 · LOCAL DETECTION ENGINE</span><h3>Threat hunting & detection rules</h3></div><Crosshair size={19}/></div>
        <p className="cb-soc-muted">Run four built-in learning rules against the events already loaded above. Threshold rules group records by source or domain and inspect a bounded time window. Nothing is uploaded or automatically blocked.</p>
        <div className="cb-soc-hunt-controls"><span>{starterHuntRules.length} starter rules · {events.length.toLocaleString()} events in scope</span><button type="button" onClick={runHunt}><Crosshair size={14}/> RUN STARTER HUNTS</button></div>
        {huntRan&&<><div className="cb-soc-hunt-summary"><strong>{huntFindings.length}</strong><span>finding{huntFindings.length===1?"":"s"} generated · {starterHuntRules.length} rules evaluated</span></div>
          {huntFindings.length===0?<p className="cb-soc-muted">No starter rules matched this event set. This does not prove that the environment is safe; review coverage, field mapping and data quality.</p>:<div className="cb-soc-findings">{huntFindings.map((finding,index)=><article key={finding.ruleId+"-"+index}><div className="cb-soc-finding-top"><span className={"cb-soc-severity "+finding.level}>{finding.level.toUpperCase()}</span><strong>{finding.ruleTitle}</strong><small>{finding.count} event{finding.count===1?"":"s"}</small></div><p>{finding.description}</p>{finding.groupValue&&<p className="cb-soc-finding-group">Group: {defang(finding.groupValue)} · {finding.firstSeen||"Time unavailable"} – {finding.lastSeen||"Time unavailable"}</p>}<div className="cb-soc-finding-evidence">Evidence IDs: {finding.eventIds.join(", ")}</div><details><summary>Why this matched · false positives · analyst next steps</summary><p><strong>Potential false positives</strong></p><ul>{finding.falsePositives.map((item)=> <li key={item}>{item}</li>)}</ul><p><strong>Suggested investigation</strong></p><ol>{finding.analystSteps.map((item)=> <li key={item}>{item}</li>)}</ol><p><strong>ATT&CK tags:</strong> {finding.attackTags.join(", ")||"Not mapped"}</p></details></article>)}</div>}
        </>}
        <p className="cb-soc-muted">Important: this is a limited, transparent learning rule engine, not a full Sigma parser, SIEM, threat-intelligence verdict or automated response system.</p>
      </section>
      <section className="cb-soc-card cb-soc-timeline"><div className="cb-soc-card-head"><div><span className="cb-error-code">CHRONOLOGY</span><h3>Investigation timeline</h3></div><Activity size={19}/></div>
        {timeline.length===0?<p className="cb-soc-muted">No recognised timestamps. Check the input timestamp field and format.</p>:<ol>{timeline.slice(0,100).map(event=><li key={event.id}><time>{event.timestamp}</time><span className={"cb-soc-severity "+event.severity}>{label(event.severity)}</span><div><strong>{label(event.eventType||"event")}</strong><p>{event.message||"No event description"} · {event.host||"Unknown host"}</p></div></li>)}</ol>}
      </section>
      <section className="cb-soc-card cb-soc-notes"><div className="cb-soc-card-head"><div><span className="cb-error-code">ANALYST WORKSPACE</span><h3>Case notes & export</h3></div><Download size={19}/></div>
        <label htmlFor="cb-soc-notes">Record your hypothesis, supporting evidence, confidence, gaps and recommended next steps.</label><textarea id="cb-soc-notes" value={notes} onChange={e=>setNotes(e.target.value)} maxLength={12000} placeholder="1. What happened?\n2. Which events support the hypothesis?\n3. What remains unverified?\n4. What should the analyst do next?"/>
        <div className="cb-soc-export"><span>{notes.length.toLocaleString()} / 12,000 characters · Export includes event summary, indicators and timeline.</span><button type="button" onClick={exportReport}><Download size={14}/> EXPORT CASE JSON</button></div>
      </section>
    </>}
    <p className="cb-soc-disclaimer">Training and triage aid only. The workbench does not perform malware analysis, reputation checks, attribution, containment or automated response. Imported records may contain sensitive information; use synthetic training data unless your organisation authorises processing.</p>
  </section>;
}
