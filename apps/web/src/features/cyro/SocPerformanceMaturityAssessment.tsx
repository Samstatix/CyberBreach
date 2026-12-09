import{useMemo,useState}from"react";
import{Gauge,ClipboardCheck}from"lucide-react";
import{assessSocMaturity,buildMaturityReport,maturityDomains,maturityLevels}from"./socMaturity";
export default function SocPerformanceMaturityAssessment(){
 const[scores,setScores]=useState<Record<string,number>>({governance:1,visibility:1,detection:1,response:1,learning:1});
 const result=useMemo(()=>assessSocMaturity(scores),[scores]);
 const report=useMemo(()=>buildMaturityReport(scores),[scores]);
 return <section className="soc-maturity-assessment" aria-labelledby="soc-maturity-title">
 <div className="soc-maturity-heading"><div><span className="eyebrow"><Gauge size={13}/> 34 / SOC PERFORMANCE & MATURITY ASSESSMENT</span><h3 id="soc-maturity-title">Measure capability. Prioritise the next improvement.</h3></div><span className="adaptive-account-state">{result.level.toUpperCase()}</span></div>
 <p>Rate five fictional SOC capability domains using the maturity scale. The result is an indicative self-assessment to help structure an improvement discussion.</p>
 <div className="soc-maturity-score"><div><span>INDICATIVE SCORE</span><strong>{result.score}<small>/100</small></strong></div><div><span>MATURITY LEVEL</span><b>{result.level}</b></div><div><span>DOMAINS RATED</span><b>{result.completed}/{maturityDomains.length}</b></div></div>
 <div className="soc-maturity-domains">{maturityDomains.map(domain=><article key={domain.id}><div><strong>{domain.name}</strong><p>{domain.question}</p><small>{domain.description}</small></div><label><span>RATING: {maturityLevels[scores[domain.id]??0]}</span><input type="range" min="0" max="4" step="1" value={scores[domain.id]??0} onChange={e=>setScores(old=>({...old,[domain.id]:Number(e.target.value)}))}/><span className="soc-maturity-scale"><span>0 · Not established</span><span>4 · Measured</span></span></label></article>)}</div>
 <div className="soc-maturity-priorities"><strong>IMPROVEMENT PRIORITIES</strong>{result.priorities.length?result.priorities.map(p=><article key={p.id}><b>{p.name} · RATING {p.score}/4</b><p>{p.action}</p></article>):<p>No domains are at the two lowest levels. Review the evidence and select the next improvement opportunity.</p>}</div>
 <details className="soc-maturity-report"><summary><ClipboardCheck size={12}/> PREVIEW MATURITY REVIEW REPORT</summary><pre>{report}</pre></details>
 <small>This score is generated from self-selected ratings, not verified operational evidence. It is not an audit, certification, compliance opinion or industry benchmark.</small>
 </section>;
}
