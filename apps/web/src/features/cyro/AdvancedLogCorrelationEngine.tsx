import{useMemo,useState}from"react";
import{GitMerge,Search}from"lucide-react";
import{correlationEvents,correlationRules,correlateEvents}from"./logCorrelation";
export default function AdvancedLogCorrelationEngine(){
 const[ruleId,setRuleId]=useState(correlationRules[0].id);
 const[query,setQuery]=useState("");
 const rule=correlationRules.find(r=>r.id===ruleId)??correlationRules[0];
 const matches=useMemo(()=>correlateEvents(correlationEvents,rule),[rule]);
 const visible=matches.filter(m=>!query.trim()||m.entity.toLowerCase().includes(query.trim().toLowerCase())||m.records.some(e=>e.id.toLowerCase().includes(query.trim().toLowerCase())));
 return <section className="advanced-log-correlation" aria-labelledby="log-correlation-title">
 <div className="advanced-log-correlation-heading"><div><span className="eyebrow"><GitMerge size={13}/> 31 / ADVANCED LOG CORRELATION</span><h3 id="log-correlation-title">Connect related events across telemetry sources.</h3></div><span className="adaptive-account-state">{visible.length} CORRELATIONS</span></div>
 <p>Run transparent, deterministic correlation rules against a small synthetic event set. Inspect why each entity matched and which records contributed.</p>
 <label className="advanced-log-rule">CORRELATION RULE<select value={ruleId} onChange={e=>setRuleId(e.target.value)}>{correlationRules.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
 <div className="advanced-log-rule-description"><strong>RULE LOGIC</strong><p>{rule.description}</p><span>Window: {rule.windowMinutes} minutes · Required event types: {rule.requiredTypes.join(" + ")}</span></div>
 <label className="advanced-log-search"><Search size={12}/> FILTER ENTITY OR EVENT ID<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. service-demo-a"/></label>
 <div className="advanced-log-results">{visible.map(m=><article key={m.entity}><div><strong>{m.entity}</strong><span>{m.records.length} contributing records · {m.firstMinute}–{m.lastMinute} min</span></div><ol>{m.records.map(e=><li key={e.id}><b>{e.id} · {e.source} · {e.eventType}</b><p>{e.summary}</p></li>)}</ol><small>Correlation indicates a review lead, not confirmed malicious activity.</small></article>)}{visible.length===0&&<p className="advanced-log-empty">No entities match this rule and filter.</p>}</div>
 <small>Fixtures and rules are static and synthetic. This module does not ingest live logs, execute queries on external systems or assert incident attribution.</small>
 </section>;
}
