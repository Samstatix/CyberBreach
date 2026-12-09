export type LabNodeRole="workstation"|"target"|"sensor"|"siem"|"router"|"directory";
export type LabSegment="student"|"target"|"monitoring"|"management";
export type LabNode={id:string;name:string;role:LabNodeRole;segment:LabSegment;image:string;cpu:number;memoryGb:number;purpose:string;};
export type LabBlueprint={id:string;name:string;description:string;difficulty:"Intermediate"|"Advanced"|"Expert";nodes:LabNode[];networks:LabSegment[];learningOutcomes:string[];};
export const labBlueprints:LabBlueprint[]=[
{id:"mini-soc",name:"Mini SOC Detection Range",description:"A small defensive range for endpoint telemetry, network visibility and alert triage.",difficulty:"Intermediate",nodes:[
{id:"analyst",name:"Analyst workstation",role:"workstation",segment:"student",image:"ghcr.io/cyberbreach-labs/analyst-workstation:1.0",cpu:2,memoryGb:2,purpose:"Browser-based analyst tools and investigation notes."},
{id:"endpoint",name:"Synthetic endpoint",role:"target",segment:"target",image:"ghcr.io/cyberbreach-labs/synthetic-endpoint:1.0",cpu:2,memoryGb:2,purpose:"Generates benign authentication and process telemetry."},
{id:"sensor",name:"Network sensor",role:"sensor",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/zeek-sensor:1.0",cpu:2,memoryGb:3,purpose:"Processes provided offline PCAP fixtures."},
{id:"siem",name:"SIEM practice node",role:"siem",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/siem-practice:1.0",cpu:2,memoryGb:4,purpose:"Ingests synthetic logs and presents training alerts."}],networks:["student","target","monitoring"],learningOutcomes:["Investigate authentication anomalies","Correlate endpoint and network evidence","Write and validate a detection rule"]},
{id:"web-api",name:"Web & API Security Range",description:"An isolated intentionally vulnerable app with a separate learner workstation and evidence collector.",difficulty:"Intermediate",nodes:[
{id:"analyst",name:"Learner workstation",role:"workstation",segment:"student",image:"ghcr.io/cyberbreach-labs/analyst-workstation:1.0",cpu:2,memoryGb:2,purpose:"Browser and command-line tools."},
{id:"web",name:"OWASP practice target",role:"target",segment:"target",image:"bkimminich/juice-shop:v17.1.1",cpu:2,memoryGb:2,purpose:"Intentionally vulnerable local web app; use only inside this isolated range."},
{id:"collector",name:"Evidence collector",role:"sensor",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/evidence-collector:1.0",cpu:1,memoryGb:1,purpose:"Collects lab-generated logs and learner evidence."}],networks:["student","target","monitoring"],learningOutcomes:["Identify web application weaknesses","Explain root cause and impact","Recommend secure remediation"]},
{id:"identity",name:"Enterprise Identity Investigation",description:"A contained directory-services scenario with synthetic users and a defensive telemetry node.",difficulty:"Advanced",nodes:[
{id:"analyst",name:"Investigator workstation",role:"workstation",segment:"student",image:"ghcr.io/cyberbreach-labs/analyst-workstation:1.0",cpu:2,memoryGb:2,purpose:"Review identity events and case notes."},
{id:"directory",name:"Synthetic directory",role:"directory",segment:"target",image:"ghcr.io/cyberbreach-labs/synthetic-directory:1.0",cpu:2,memoryGb:4,purpose:"Fake users, groups and authentication records only."},
{id:"sensor",name:"Identity telemetry sensor",role:"sensor",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/identity-sensor:1.0",cpu:2,memoryGb:2,purpose:"Collects synthetic directory audit events."},
{id:"siem",name:"Detection console",role:"siem",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/siem-practice:1.0",cpu:2,memoryGb:4,purpose:"Correlates identity events and defensive alerts."}],networks:["student","target","monitoring"],learningOutcomes:["Investigate suspicious identity activity","Map evidence to ATT&CK","Develop detection and containment recommendations"]},
{id:"k8s-defence",name:"Kubernetes Detection Range",description:"A conceptual nested-cluster training blueprint for Kubernetes audit and runtime detection.",difficulty:"Expert",nodes:[
{id:"analyst",name:"Cloud security workstation",role:"workstation",segment:"student",image:"ghcr.io/cyberbreach-labs/analyst-workstation:1.0",cpu:2,memoryGb:2,purpose:"Inspect cluster audit events and policies."},
{id:"cluster",name:"Disposable training cluster",role:"target",segment:"target",image:"rancher/k3s:v1.31.5-k3s1",cpu:4,memoryGb:6,purpose:"Local disposable cluster; do not connect to production Kubernetes."},
{id:"sensor",name:"Runtime telemetry sensor",role:"sensor",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/runtime-sensor:1.0",cpu:2,memoryGb:3,purpose:"Training-only event stream; no host kernel access in this blueprint."},
{id:"siem",name:"Cloud detection console",role:"siem",segment:"monitoring",image:"ghcr.io/cyberbreach-labs/siem-practice:1.0",cpu:2,memoryGb:4,purpose:"Investigate synthetic cluster audit events."}],networks:["student","target","monitoring"],learningOutcomes:["Interpret Kubernetes audit events","Review RBAC and namespace boundaries","Build runtime detection hypotheses"]}
];
export type BlueprintIssue={severity:"error"|"warning";code:string;message:string;nodeId?:string};
const digest=/^[a-f0-9]{64}$/i;
export function validateLabBlueprint(blueprint:LabBlueprint){
 const issues:BlueprintIssue[]=[];
 if(!blueprint.nodes.length)issues.push({severity:"error",code:"EMPTY_RANGE",message:"A range must contain at least one node."});
 const ids=new Set<string>();
 for(const node of blueprint.nodes){
  if(ids.has(node.id))issues.push({severity:"error",code:"DUPLICATE_NODE",message:"Node IDs must be unique.",nodeId:node.id});ids.add(node.id);
  if(!Number.isFinite(node.cpu)||node.cpu<1||node.cpu>16)issues.push({severity:"error",code:"CPU_LIMIT",message:"Each node must request 1–16 vCPU.",nodeId:node.id});
  if(!Number.isFinite(node.memoryGb)||node.memoryGb<1||node.memoryGb>32)issues.push({severity:"error",code:"MEMORY_LIMIT",message:"Each node must request 1–32 GB RAM.",nodeId:node.id});
  if(node.image.includes(":latest")||!node.image.includes(":"))issues.push({severity:"warning",code:"IMAGE_PIN",message:"Pin images to a reviewed immutable version or digest before provisioning.",nodeId:node.id});
  if(/(^|\/)(kali|metasploit|cobaltstrike)/i.test(node.image))issues.push({severity:"warning",code:"HIGH_RISK_IMAGE",message:"High-risk tooling requires explicit lab-owner review and strict egress controls.",nodeId:node.id});
 }
 if(!blueprint.networks.includes("student")||!blueprint.networks.includes("target"))issues.push({severity:"error",code:"SEGMENT_REQUIRED",message:"Student and target segments must be separate declared networks."});
 if(blueprint.networks.includes("management")&&blueprint.networks.includes("target"))issues.push({severity:"warning",code:"MGMT_SEPARATION",message:"Management access must never be bridged into the target segment."});
 const totalCpu=blueprint.nodes.reduce((a,n)=>a+n.cpu,0),totalMemoryGb=blueprint.nodes.reduce((a,n)=>a+n.memoryGb,0);
 if(totalCpu>12)issues.push({severity:"warning",code:"CPU_BUDGET",message:"This blueprint requests more than 12 vCPU; consider a smaller profile."});
 if(totalMemoryGb>24)issues.push({severity:"warning",code:"MEMORY_BUDGET",message:"This blueprint requests more than 24 GB RAM; it may not fit a typical learner machine."});
 return{issues,totalCpu,totalMemoryGb,canExport:!issues.some(x=>x.severity==="error")};
}
export function createRangeExport(blueprint:LabBlueprint){
 const validation=validateLabBlueprint(blueprint);
 if(!validation.canExport)throw new Error("Blueprint has blocking validation errors.");
 return{schemaVersion:"1.0",generatedBy:"CyberBreach Open Cyber Range",mode:"blueprint-only-not-provisioned",safety:{isolatedNetworks:true,publicIngress:false,hostNetwork:false,privilegedContainers:false,dockerSocketMount:false,automaticExecution:false,syntheticDataOnly:true,manualOwnerReviewRequired:true},blueprint,resourceEstimate:{vCPU:validation.totalCpu,memoryGb:validation.totalMemoryGb}};
}
export function estimateRangeResources(blueprint:LabBlueprint){return blueprint.nodes.reduce((a,n)=>({cpu:a.cpu+n.cpu,memoryGb:a.memoryGb+n.memoryGb,nodeCount:a.nodeCount+1}),{cpu:0,memoryGb:0,nodeCount:0});}
