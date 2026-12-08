import { useMemo, useState } from "react";
import { RadioTower, ShieldAlert } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { classifyIndicatorFreshness, getThreatCorrelations, getThreatIndicator, getThreatIndicators, type ThreatIndicatorType } from "./threatIntelligenceCorrelation";
type Props={scenario:GuardianPerspectiveScenario};
const labels:Record<ThreatIndicatorType,string>={ip:"IP address",domain:"Domain", "file-hash":"File hash",url:"URL"};
export default function ThreatIntelligenceCorrelation({scenario}:Props){
 const [selectedId,setSelectedId]=useState("ioc-ip-01");
 const [showExpired,setShowExpired]=useState(false);
 const [reviewed,setReviewed]=useState<string[]>([]);
 const now="2026-12-08T12:00:00Z";
 const indicators=getThreatIndicators();
 const correlations=useMemo(()=>getThreatCorrelations(scenario.id),[scenario.id]);
 const visible=indicators.filter(i=>showExpired||classifyIndicatorFreshness(i.expiresAt,now)!=="expired");
 const selected=getThreatIndicator(selectedId);
 const related=correlations.filter(c=>c.indicatorId===selectedId);
 const mark=(id:string)=>setReviewed(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 return <section className="threat-intelligence-correlation" aria-labelledby="threat-intelligence-title">
  <div className="threat-intelligence-heading"><div><span className="eyebrow"><RadioTower size={13}/> 15 / THREAT INTELLIGENCE CORRELATION</span><h3 id="threat-intelligence-title">Correlate indicators. Preserve context.</h3></div><span className="adaptive-account-state">{reviewed.length}/{correlations.length} REVIEWED</span></div>
  <p>Offline fictional feed records only. A match is a lead for validation, not attribution or proof of compromise.</p>
  <label className="threat-intelligence-expired"><input type="checkbox" checked={showExpired} onChange={e=>setShowExpired(e.target.checked)}/> Include expired indicators</label>
  <div className="threat-intelligence-indicators" role="group" aria-label="Select a fictional threat indicator">{visible.map(i=><button key={i.id} type="button" className={selectedId===i.id?"active":""} aria-pressed={selectedId===i.id} onClick={()=>setSelectedId(i.id)}><span>{labels[i.type]}</span><strong>{i.value}</strong><small>{i.source} · {classifyIndicatorFreshness(i.expiresAt,now)==="expired"?"EXPIRED":"CURRENT WINDOW"}</small></button>)}</div>
  {selected&&<article className="threat-intelligence-detail" aria-live="polite"><div><span>FEED CONTEXT</span><p>{selected.context}</p></div><div><span>SOURCE & FRESHNESS</span><p>{selected.source} · observed {selected.observedAt} · expires {selected.expiresAt}</p></div><div><span>INTERPRETATION CAVEAT</span><p>{selected.caveat}</p></div>
   <div className="threat-intelligence-matches"><span>SCENARIO CORRELATIONS · {related.length}</span>{related.length?related.map(c=><article key={c.id}><strong>{c.assetId}</strong><p>{c.relationship}</p><small>Evidence: {c.evidence}</small><small>Alternative: {c.alternative}</small><small>Next authorised check: {c.nextCheck}</small><button type="button" aria-pressed={reviewed.includes(c.id)} onClick={()=>mark(c.id)}>{reviewed.includes(c.id)?"REVIEWED · UNMARK":"MARK REVIEWED"}</button></article>):<p>No supplied correlation links this indicator to the selected scenario.</p>}</div>
  </article>}
  <small><ShieldAlert size={11}/> No indicator is resolved, visited, enriched through a network service or applied as a block. These reserved and synthetic values are training fixtures, not actionable threat intelligence.</small>
 </section>;
}
