import{useEffect,useMemo,useState}from"react";
import{ClipboardCopy,FileText}from"lucide-react";
import type{GuardianPerspectiveScenario}from"./guardianPerspectiveLab";
import{buildAutomatedInvestigationReport,type InvestigationReportAudience}from"./automatedInvestigationReport";
type Props={scenario:GuardianPerspectiveScenario};
type CopyStatus="idle"|"copied"|"unavailable"|"failed";
export default function AutomatedInvestigationReport({scenario}:Props){
 const[audience,setAudience]=useState<InvestigationReportAudience>("technical");
 const[status,setStatus]=useState<CopyStatus>("idle");
 const report=useMemo(()=>buildAutomatedInvestigationReport(scenario,audience),[scenario,audience]);
 useEffect(()=>setStatus("idle"),[scenario.id,audience]);
 async function copy(){if(!navigator.clipboard?.writeText){setStatus("unavailable");return;}try{await navigator.clipboard.writeText(report);setStatus("copied");}catch{setStatus("failed");}}
 return <section className="automated-investigation-report" aria-labelledby="automated-report-title">
 <div className="automated-report-heading"><div><span className="eyebrow"><FileText size={13}/> 18 / AUTOMATED INVESTIGATION REPORT</span><h3 id="automated-report-title">Turn the investigation into a structured record.</h3></div><button type="button" onClick={()=>void copy()}><ClipboardCopy size={12}/> COPY REPORT</button></div>
 <p>Generate a local Markdown report from the authored scenario, evidence provenance, preservation plan, indicator correlations, impact prompts, hypotheses and cause candidates.</p>
 <div className="automated-report-audience" role="group" aria-label="Choose report audience"><button type="button" aria-pressed={audience==="technical"} className={audience==="technical"?"active":""} onClick={()=>setAudience("technical")}>TECHNICAL REPORT</button><button type="button" aria-pressed={audience==="leadership"} className={audience==="leadership"?"active":""} onClick={()=>setAudience("leadership")}>LEADERSHIP SUMMARY</button></div>
 {status==="copied"&&<p role="status" className="automated-report-status success">Report copied. Paste it into your own study notes.</p>}
 {(status==="unavailable"||status==="failed")&&<p role="status" className="automated-report-status">Clipboard access is unavailable. Open the preview and copy the report manually.</p>}
 <details className="automated-report-preview"><summary>PREVIEW GENERATED REPORT</summary><pre>{report}</pre></details>
 <small>Generated in the browser from fictional case data. Learner choices, review markers, free-text notes and personal information are excluded. Review and approve any real-world report through your organisation's incident process.</small>
 </section>;
}
