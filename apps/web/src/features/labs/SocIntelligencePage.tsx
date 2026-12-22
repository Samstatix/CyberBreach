import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";
import { correlateAlerts, type CorrelationAlert } from "./alertCorrelationEngine";
import { createInvestigationBundle, type EvidenceRequest } from "./socIntelligenceEngine";

const alerts:CorrelationAlert[]=[
{id:"ALT-301",ruleId:"ID-014",title:"Privileged sign-in outside baseline",severity:"high",confidence:"medium",assetId:"identity-tenant-01",actorId:"user-admin-04",source:"Identity audit",observedAt:"2026-12-22T09:00:00.000Z"},
{id:"ALT-302",ruleId:"EDR-008",title:"New process tree on managed endpoint",severity:"high",confidence:"high",assetId:"endpoint-fin-07",actorId:"user-admin-04",source:"Endpoint telemetry",observedAt:"2026-12-22T09:08:00.000Z"},
{id:"ALT-303",ruleId:"IAM-021",title:"Role membership changed",severity:"critical",confidence:"medium",assetId:"identity-tenant-01",actorId:"user-admin-04",source:"Cloud identity",observedAt:"2026-12-22T09:14:00.000Z"},
{id:"ALT-304",ruleId:"DNS-003",title:"Unusual DNS request volume",severity:"medium",confidence:"medium",assetId:"endpoint-fin-07",actorId:null,source:"DNS resolver",observedAt:"2026-12-22T09:20:00.000Z"},
{id:"ALT-305",ruleId:"MAIL-006",title:"Mailbox forwarding rule created",severity:"high",confidence:"low",assetId:"mailbox-ops-02",actorId:"user-ops-02",source:"Email audit",observedAt:"2026-12-22T09:11:00.000Z"},
{id:"ALT-306",ruleId:"VULN-011",title:"Critical asset vulnerability detected",severity:"critical",confidence:"high",assetId:"server-web-03",actorId:null,source:"Vulnerability scanner",observedAt:"2026-12-22T09:30:00.000Z"},
{id:"ALT-307",ruleId:"EDR-002",title:"Endpoint protection service stopped",severity:"high",confidence:"high",assetId:"server-web-03",actorId:null,source:"Endpoint telemetry",observedAt:"2026-12-22T09:42:00.000Z"}
];
const evidenceCatalog=[
{source:"Identity provider",question:"Was the session expected, MFA-verified and associated with the account owner?",purpose:"Validate identity and session context."},
{source:"Endpoint telemetry",question:"What process tree, signer and command-line evidence is available for the affected endpoint?",purpose:"Confirm process context without assuming malicious execution."},
{source:"Cloud audit",question:"Was the role change approved and which permissions became effective?",purpose:"Validate privilege-change authorization and scope."},
{source:"DNS resolver",question:"Which queried domains and destinations were involved, and how do they compare with baseline?",purpose:"Establish destination and resolver context."},
{source:"Change management",question:"Was there an approved maintenance or deployment ticket for this activity?",purpose:"Check legitimate operational explanations."},
{source:"Asset inventory",question:"Who owns the affected asset and what is its business criticality?",purpose:"Confirm asset ownership and impact context."}
];

type WorkspaceOption={id:string;name:string;role:string};
const canImport=(role:string)=>["owner","admin","security_lead","analyst"].includes(role);

export default function SocIntelligencePage(){
 const {user,loading:authLoading}=useAuth();
 const [workspaces,setWorkspaces]=useState<WorkspaceOption[]>([]);
 const [workspaceId,setWorkspaceId]=useState("");
 const [workspaceMessage,setWorkspaceMessage]=useState("");
 const [persistBusy,setPersistBusy]=useState(false);
 const [persistMessage,setPersistMessage]=useState("");
 useEffect(()=>{
  if(!user||!supabase){setWorkspaces([]);setWorkspaceId("");return;}
  let alive=true;
  void supabase.rpc("get_my_company_workspaces").then(({data,error})=>{
   if(!alive)return;
   if(error){setWorkspaceMessage(error.message);return;}
   const rows=(data||[]) as WorkspaceOption[];
   setWorkspaces(rows);
   setWorkspaceId(current=>rows.some(row=>row.id===current)?current:rows.find(row=>canImport(row.role))?.id||"");
   setWorkspaceMessage(rows.length?"Select a workspace to save this practice case.":"No company workspace membership was found for this account.");
  });
  return()=>{alive=false;};
 },[user?.id]);
 const selectedWorkspace=workspaces.find(row=>row.id===workspaceId);
 const [windowMinutes,setWindowMinutes]=useState(30);
 const result=useMemo(()=>correlateAlerts(alerts,windowMinutes),[windowMinutes]);
 const [selectedId,setSelectedId]=useState<string|null>(null);
 const active=result.clusters.find(cluster=>cluster.id===selectedId)??result.clusters[0]??null;
 const [title,setTitle]=useState("Identity and endpoint activity review");
 const [assessment,setAssessment]=useState("");
 const [alternatives,setAlternatives]=useState("Approved maintenance, shared test credentials or an expected administrative workflow may explain some of the activity.");
 const [conclusion,setConclusion]=useState<"inconclusive"|"needs_review"|"hypothesis_supported">("needs_review");
 const [selectedEvidence,setSelectedEvidence]=useState<number[]>([0,1,2,4]);
 const [message,setMessage]=useState("");
 const [bundle,setBundle]=useState<ReturnType<typeof createInvestigationBundle>|null>(null);
 const [errors,setErrors]=useState<string[]>([]);
 const selectedRequests:EvidenceRequest[]=selectedEvidence.map(index=>({id:"REQ-"+String(index+1).padStart(2,"0"),...evidenceCatalog[index]}));
 const graph=active?(()=>{try{return createInvestigationBundle({caseId:"CASE-PRACTICE-01",title,createdAt:"2026-12-22T10:00:00.000Z",alerts,clusterId:active.id,windowMinutes,analystAssessment:assessment||"Pending analyst assessment for this synthetic alert cluster.",alternativeExplanations:alternatives,evidenceRequests:[{id:"PREVIEW",source:"Analyst review",question:"What evidence should be validated?",purpose:"Preview placeholder only."}],conclusion}).graph;}catch{return null;}})():null;
 const toggleEvidence=(index:number)=>{setSelectedEvidence(current=>current.includes(index)?current.filter(item=>item!==index):[...current,index]);setBundle(null);};
 const buildBundle=()=>{
   try{
    if(!active)throw new Error("Select a correlated cluster first.");
    const created=createInvestigationBundle({caseId:"CASE-"+active.id.slice(4,14)+"-"+Date.now(),title,createdAt:new Date().toISOString(),alerts,clusterId:active.id,windowMinutes,analystAssessment:assessment,alternativeExplanations:alternatives,evidenceRequests:selectedRequests,conclusion});
    setBundle(created);setErrors([]);setMessage("Investigation bundle validated. Export it to retain your case file.");
   }catch(error){setBundle(null);setErrors([error instanceof Error?error.message:"Could not create investigation bundle."]);}
 };
 const persistCase=async()=>{
   if(!bundle||!active||!supabase||!user||!selectedWorkspace||!canImport(selectedWorkspace.role)||persistBusy)return;
   setPersistBusy(true);setPersistMessage("");
   const severity=active.highestSeverity==="critical"?"p1":active.highestSeverity==="high"?"p2":active.highestSeverity==="medium"?"p3":"p4";
   const summary=(bundle.analystAssessment+"\\n\\nSynthetic alert references: "+bundle.alertIds.join(", ")+". Correlation cluster: "+bundle.clusterId+". Conclusion: "+bundle.conclusion).slice(0,2000);
   const impact=("Alternative explanations: "+bundle.alternativeExplanations+"\\n\\nEvidence requests: "+bundle.evidenceRequests.map(item=>item.source+" — "+item.question).join("; ")).slice(0,2000);
   try{
    const {data,error}=await supabase.rpc("create_company_workspace_incident_from_intelligence",{
      p_workspace_id:selectedWorkspace.id,p_title:bundle.title,p_category:"unauthorised-access",p_severity:severity,
      p_summary:summary,p_impact:impact,p_payload:bundle
    });
    if(error)throw error;
    const result=data as {id?:string;case_key?:string;created?:boolean;message?:string}|null;
    setPersistMessage((result?.message||"Case saved to company workspace.")+" "+(result?.case_key?"Case reference: "+result.case_key:""));
   }catch(error){setPersistMessage(error instanceof Error?error.message:"Could not save the case to the company workspace.");}
   finally{setPersistBusy(false);}
 };
 const exportBundle=()=>{
   if(!bundle)return;
   const url=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:"application/json"}));
   const anchor=document.createElement("a");anchor.href=url;anchor.download=bundle.caseId.toLowerCase()+"-soc-intelligence-case.json";
   document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url);
 };
 const selectCluster=(id:string)=>{setSelectedId(id);setBundle(null);setMessage("");};

 return <section className="section-page workbench-page">
  <Link className="back-link" to="/labs">← BACK TO CYBER LABS</Link>
  <div className="eyebrow">CYBERBREACH / SOC OPERATIONS / PHASE 17</div>
  <h1>Unified SOC Intelligence</h1>
  <p className="section-description">Connect alert clusters to actors, assets and telemetry sources. Build an explainable investigation graph, identify missing evidence and export a structured analyst case bundle.</p>
  <div className="workbench-safety-note" role="note"><strong>SIMULATION ONLY.</strong> All alert metadata is fictional. Relationships are derived from shared actor or asset identifiers and a time window. A graph connection is an investigation lead, not proof of compromise or common cause.</div>

  <div className="workbench-control-card">
   <div className="eyebrow">01 / SHARED ALERT PIPELINE</div><h2>Correlation overview</h2>
   <label>Correlation time window<select value={windowMinutes} onChange={event=>{setWindowMinutes(Number(event.target.value));setSelectedId(null);setBundle(null);}}><option value={10}>10 minutes</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option><option value={120}>2 hours</option></select></label>
   <div className="workbench-grid">
    <div className="workbench-output"><small>ALERTS REVIEWED</small><strong>{result.summary.alertsReviewed}</strong></div>
    <div className="workbench-output"><small>CLUSTERS</small><strong>{result.summary.clustersFound}</strong></div>
    <div className="workbench-output"><small>CORRELATED ALERTS</small><strong>{result.summary.correlatedAlerts}</strong></div>
    <div className="workbench-output"><small>INDEPENDENT SOURCES</small><strong>{result.summary.independentSources}</strong></div>
   </div>
  </div>

  <div className="workbench-grid">
   <div className="workbench-control-card">
    <div className="eyebrow">02 / INVESTIGATION LEADS</div><h2>Correlated clusters</h2>
    {result.clusters.map(cluster=><button type="button" key={cluster.id} className="secondary-button" aria-pressed={active?.id===cluster.id} onClick={()=>selectCluster(cluster.id)}>
      <strong>{cluster.priorityBand.toUpperCase()} · {cluster.priorityScore}/100</strong><br/>{cluster.alertIds.length} alerts · {cluster.sourceCount} sources · {cluster.highestSeverity} severity
    </button>)}
    <h3>Uncorrelated alerts</h3>
    <p>{result.uncorrelatedAlertIds.length?result.uncorrelatedAlertIds.join(", "):"None"}</p>
    <p>Uncorrelated means no shared actor or asset relationship was found within this selected time window; it does not mean benign.</p>
   </div>
   <div className="workbench-control-card">
    <div className="eyebrow">03 / ENTITY GRAPH</div><h2>Relationship map</h2>
    {!active||!graph?<p>Select a correlated cluster to inspect its entity graph.</p>:<>
      <div className="workbench-grid">
       <div className="workbench-output"><small>NODES</small><strong>{graph.nodes.length}</strong></div>
       <div className="workbench-output"><small>EDGES</small><strong>{graph.edges.length}</strong></div>
      </div>
      {(["alert","actor","asset","source"] as const).map(kind=><div key={kind}>
       <h3>{kind.toUpperCase()} NODES</h3>
       {graph.nodes.filter(node=>node.kind===kind).map(node=><article className="guided-exercise" key={node.id}><strong>{node.label}</strong><p>{node.alertIds.join(", ")}</p></article>)}
      </div>)}
      <h3>Explainable relationships</h3>
      {graph.edges.map(edge=><article className="guided-exercise" key={edge.id}>
       <strong>{edge.relation.replaceAll("_"," ").toUpperCase()}</strong>
       <p>{edge.from.replace("alert:","")} → {edge.to.replace("alert:","")}</p>
       <p>{edge.explanation}{edge.intervalMinutes!==undefined?" Time gap: "+edge.intervalMinutes.toFixed(1)+" minutes.":""}</p>
      </article>)}
      <h3>Graph caveats</h3><ul>{graph.caveats.map(item=><li key={item}>{item}</li>)}</ul>
    </>}
   </div>
  </div>

  {active&&<div className="workbench-control-card">
   <div className="eyebrow">04 / EVIDENCE PLANNING</div><h2>What should the analyst validate?</h2>
   <p>Choose follow-up evidence requests. These are questions for a future authorized investigation, not live data requests.</p>
   {evidenceCatalog.map((item,index)=><article className="guided-exercise" key={item.source}>
    <label><input type="checkbox" checked={selectedEvidence.includes(index)} onChange={()=>toggleEvidence(index)}/><strong>{item.source}</strong></label>
    <p>{item.question}</p><small>{item.purpose}</small>
   </article>)}
  </div>}

  {active&&<div className="workbench-control-card">
   <div className="eyebrow">05 / CASE ASSEMBLY</div><h2>Prepare the analyst case</h2>
   <label>Case title<input value={title} maxLength={120} onChange={event=>{setTitle(event.target.value);setBundle(null);}}/></label>
   <label>Analyst assessment<textarea rows={4} maxLength={3000} value={assessment} onChange={event=>{setAssessment(event.target.value);setBundle(null);}} placeholder="Describe what the alert relationships show. Separate observed metadata from your interpretation."/></label>
   <label>Alternative explanations<textarea rows={3} maxLength={2000} value={alternatives} onChange={event=>{setAlternatives(event.target.value);setBundle(null);}}/></label>
   <label>Current assessment<select value={conclusion} onChange={event=>{setConclusion(event.target.value as typeof conclusion);setBundle(null);}}><option value="inconclusive">Inconclusive</option><option value="needs_review">Needs further review</option><option value="hypothesis_supported">Hypothesis supported by current metadata</option></select></label>
   <button type="button" className="secondary-button" onClick={buildBundle}>VALIDATE CASE BUNDLE</button>
   {errors.length>0&&<div role="alert"><strong>Case validation</strong><ul>{errors.map(error=><li key={error}>{error}</li>)}</ul></div>}
   {bundle&&<div className="workbench-learning"><strong>Case bundle validated</strong><p>{bundle.alertIds.length} linked alerts · {bundle.graph.nodes.length} graph nodes · {bundle.evidenceRequests.length} evidence requests</p><button type="button" className="secondary-button" onClick={exportBundle}>EXPORT CASE BUNDLE (JSON)</button>
    <div className="workbench-control-card"><div className="eyebrow">PHASE 18 / PERSISTENT CASE MANAGEMENT</div><h3>Save to a company workspace</h3>
     {authLoading?<p>Checking your account…</p>:!user?<p><Link to="/account">Sign in</Link> to import this practice case into a company workspace.</p>:!supabase?<p>Supabase is not configured. Local JSON export remains available.</p>:<>
      <label>Destination workspace<select value={workspaceId} onChange={event=>{setWorkspaceId(event.target.value);setPersistMessage("");}}><option value="">Choose a workspace</option>{workspaces.filter(row=>canImport(row.role)).map(row=><option key={row.id} value={row.id}>{row.name} · {row.role}</option>)}</select></label>
      <p>{workspaceMessage}</p>
      <button type="button" className="secondary-button" disabled={persistBusy||!selectedWorkspace||!canImport(selectedWorkspace.role)} onClick={persistCase}>{persistBusy?"SAVING CASE…":"CREATE PERSISTENT COMPANY CASE"}</button>
      <p role="status">{persistMessage}</p>
      {persistMessage.includes("Case reference:")&&<p><Link to="/company/incidents">OPEN COMPANY INCIDENT MANAGEMENT</Link></p>}
     </>}
     <small>Only owner, admin, security lead and analyst roles can import. The server checks workspace membership, validates the training bundle and records the import in the incident timeline and audit log. Re-importing the same source case in the same workspace will not create a duplicate.</small>
    </div>
   </div>}
   <p role="status">{message}</p>
  </div>}

  <div className="workbench-control-card">
   <div className="eyebrow">SYSTEM BOUNDARY</div><h2>What this phase connects</h2>
   <ul><li>Alert correlation and explainable pairwise links.</li><li>Actor, asset and telemetry-source relationships.</li><li>Evidence planning and analyst case documentation.</li><li>Structured export for later review or future persistence.</li></ul>
   <p>Validated training bundles can now be imported into the existing tenant-scoped Company Incident Management system when the Phase 18 database migration has been applied. The platform does not silently contact production systems or execute response actions.</p>
   <p><Link to="/labs/alert-correlation">Open alert correlation</Link> · <Link to="/labs/soc-incident-command">Open SOC incident command</Link> · <Link to="/labs/threat-hunting-workbench">Open threat-hunting workbench</Link></p>
  </div>
 </section>;
}
