export type Severity = "critical" | "high" | "medium" | "low";
export type CloudProvider = "AWS" | "AZURE" | "GCP" | "KUBERNETES";
export type AssetKind = "iam-policy" | "object-storage" | "network-rule" | "k8s-role" | "container" | "secret";
export type PolicyStatement = { sid: string; effect: "Allow" | "Deny"; actions: string[]; resources: string[]; principal?: string; };
export type CloudAsset = {
 id: string; name: string; provider: CloudProvider; kind: AssetKind; environment: "production" | "staging" | "development";
 description: string; policy?: PolicyStatement[];
 storage?: { publicAccess: boolean; blockPublicAccess: boolean; encryption: "none" | "managed" | "customer-managed"; versioning: boolean; logging: boolean; };
 network?: { protocol: "tcp" | "udp" | "all"; fromPort: number; toPort: number; cidrs: string[]; direction: "ingress" | "egress"; };
 kubernetes?: { subjects: string[]; clusterRole: string; verbs: string[]; resources: string[]; namespaces: string[]; automountToken: boolean; };
 container?: { user: "root" | "non-root"; privileged: boolean; readOnlyRootFilesystem: boolean; allowPrivilegeEscalation: boolean; capabilities: string[]; imageTag: string; };
 secret?: { lastRotatedDays: number; rotationEnabled: boolean; owner: string; };
};
export type CloudFinding = { id: string; assetId: string; assetName: string; provider: CloudProvider; category: string; severity: Severity; title: string; evidence: string; impact: string; remediation: string; control: string; };
export type IamDecision = { decision: "ALLOW" | "DENY"; matchedStatement: string | null; explanation: string; };
export type NetworkDecision = { decision: "EXPOSED" | "RESTRICTED"; matchedRule: string; explanation: string; };
export type K8sDecision = { decision: "ALLOW" | "DENY"; explanation: string; matchedRole: string | null; };
export const cloudAssets: CloudAsset[] = [
 {id:"CLD-001",name:"Production Billing Administrator",provider:"AWS",kind:"iam-policy",environment:"production",description:"Legacy billing support policy attached to a production operator.",policy:[{sid:"AllowAllActions",effect:"Allow",actions:["*"],resources:["*"]}]},
 {id:"CLD-002",name:"customer-exports-prod",provider:"AWS",kind:"object-storage",environment:"production",description:"Customer export bucket with a public access configuration drift.",storage:{publicAccess:true,blockPublicAccess:false,encryption:"managed",versioning:false,logging:false}},
 {id:"CLD-003",name:"prod-admin-ingress",provider:"AWS",kind:"network-rule",environment:"production",description:"Production management security group with broad inbound administration ports.",network:{protocol:"tcp",fromPort:22,toPort:3389,cidrs:["0.0.0.0/0","::/0"],direction:"ingress"}},
 {id:"CLD-004",name:"platform-ops-binding",provider:"KUBERNETES",kind:"k8s-role",environment:"production",description:"A service account receives cluster-wide administrative permissions.",kubernetes:{subjects:["system:serviceaccount:platform:ops-bot"],clusterRole:"cluster-admin",verbs:["*"],resources:["*"],namespaces:["*"],automountToken:true}},
 {id:"CLD-005",name:"payments-api:latest",provider:"KUBERNETES",kind:"container",environment:"production",description:"Production workload image uses a mutable tag and permissive runtime settings.",container:{user:"root",privileged:true,readOnlyRootFilesystem:false,allowPrivilegeEscalation:true,capabilities:["SYS_ADMIN","NET_ADMIN"],imageTag:"latest"}},
 {id:"CLD-006",name:"legacy-payment-signing-key",provider:"AZURE",kind:"secret",environment:"production",description:"Signing secret has not been rotated and has no automated rotation owner.",secret:{lastRotatedDays:224,rotationEnabled:false,owner:"Unassigned"}},
 {id:"CLD-007",name:"analytics-read-policy",provider:"GCP",kind:"iam-policy",environment:"staging",description:"Scoped read-only policy for an analytics service.",policy:[{sid:"ReadAnalytics",effect:"Allow",actions:["storage.objects.get","storage.objects.list"],resources:["projects/analytics-bucket/*"],principal:"serviceAccount:analytics-reader"}]},
 {id:"CLD-008",name:"staging-web-ingress",provider:"AWS",kind:"network-rule",environment:"staging",description:"Web ingress is restricted to the approved edge range.",network:{protocol:"tcp",fromPort:443,toPort:443,cidrs:["198.51.100.0/24"],direction:"ingress"}},
 {id:"CLD-009",name:"orders-archive",provider:"AWS",kind:"object-storage",environment:"production",description:"Private archive bucket with encryption, versioning and access logging.",storage:{publicAccess:false,blockPublicAccess:true,encryption:"customer-managed",versioning:true,logging:true}},
 {id:"CLD-010",name:"catalog-worker:v2.4.1",provider:"KUBERNETES",kind:"container",environment:"production",description:"Hardened worker image with a non-root user and restricted runtime.",container:{user:"non-root",privileged:false,readOnlyRootFilesystem:true,allowPrivilegeEscalation:false,capabilities:[],imageTag:"v2.4.1"}}
];
export const networkRequests = [
 {id:"NET-01",source:"Internet",destination:"Production admin endpoint",port:22,assetId:"CLD-003"},
 {id:"NET-02",source:"Approved edge subnet",destination:"Staging web gateway",port:443,assetId:"CLD-008"},
 {id:"NET-03",source:"Internet",destination:"Production database",port:5432,assetId:"CLD-003"}
];
export const k8sRequests = [
 {id:"K8S-01",subject:"system:serviceaccount:platform:ops-bot",verb:"delete",resource:"secrets",namespace:"production",assetId:"CLD-004"},
 {id:"K8S-02",subject:"system:serviceaccount:analytics:reader",verb:"get",resource:"pods",namespace:"analytics",assetId:"CLD-004"},
 {id:"K8S-03",subject:"system:serviceaccount:platform:ops-bot",verb:"get",resource:"pods",namespace:"production",assetId:"CLD-004"}
];
const severityWeight: Record<Severity,number> = {critical:10,high:7,medium:4,low:1};
function wildcardMatch(pattern:string,value:string):boolean {
 const escaped=pattern.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".");
 return new RegExp("^"+escaped+"$","i").test(value);
}
export function evaluateIamPolicy(policy:PolicyStatement[],principal:string,action:string,resource:string):IamDecision {
 const matches=policy.filter(s=>(!s.principal||s.principal==="*"||s.principal===principal)&&s.actions.some(x=>wildcardMatch(x,action))&&s.resources.some(x=>wildcardMatch(x,resource)));
 const deny=matches.find(s=>s.effect==="Deny");
 if(deny)return {decision:"DENY",matchedStatement:deny.sid,explanation:"An explicit Deny statement takes precedence over every matching Allow."};
 const allow=matches.find(s=>s.effect==="Allow");
 if(allow)return {decision:"ALLOW",matchedStatement:allow.sid,explanation:"A matching Allow statement grants this action on the requested resource."};
 return {decision:"DENY",matchedStatement:null,explanation:"No matching Allow statement exists; access is denied by default."};
}
export function evaluateNetworkRequest(asset:CloudAsset,source:string,port:number):NetworkDecision {
 const rule=asset.network;
 if(!rule||rule.direction!=="ingress")return {decision:"RESTRICTED",matchedRule:"No ingress rule",explanation:"No matching ingress rule is present in this fixture."};
 const portMatch=port>=rule.fromPort&&port<=rule.toPort;
 const publicSource=source==="Internet";
 const cidrMatch=rule.cidrs.some(c=>c==="0.0.0.0/0"||c==="::/0"||(publicSource&&c.includes("/0"))||(!publicSource&&c!=="0.0.0.0/0"&&c!=="::/0"));
 if(portMatch&&cidrMatch&&publicSource)return {decision:"EXPOSED",matchedRule:asset.name,explanation:"The requested port is covered by an ingress rule that accepts all IPv4 or IPv6 sources."};
 if(portMatch&&cidrMatch)return {decision:"RESTRICTED",matchedRule:asset.name,explanation:"The requested port matches a rule, but the source is not the Internet in this simplified exercise."};
 return {decision:"RESTRICTED",matchedRule:asset.name,explanation:"The requested port is not exposed by the configured ingress range."};
}
export function evaluateKubernetesAccess(asset:CloudAsset,subject:string,verb:string,resource:string,namespace:string):K8sDecision {
 const role=asset.kubernetes;
 if(!role||!role.subjects.includes(subject))return {decision:"DENY",explanation:"No role binding for this subject is present in the selected fixture.",matchedRole:null};
 const matches=(values:string[],value:string)=>values.includes("*")||values.includes(value);
 const allowed=matches(role.verbs,verb)&&matches(role.resources,resource)&&matches(role.namespaces,namespace);
 if(!allowed)return {decision:"DENY",explanation:"The requested verb, resource or namespace falls outside the role rules.",matchedRole:role.clusterRole};
 if(role.clusterRole==="cluster-admin"||role.namespaces.includes("*"))return {decision:"ALLOW",explanation:"The request is allowed, but the binding is cluster-wide and should be reviewed for least privilege.",matchedRole:role.clusterRole};
 return {decision:"ALLOW",explanation:"The request matches the configured role scope.",matchedRole:role.clusterRole};
}
export function analyzeCloudPosture(assets:CloudAsset[]=cloudAssets):CloudFinding[] {
 const findings:CloudFinding[]=[];
 const add=(asset:CloudAsset,category:string,severity:Severity,title:string,evidence:string,impact:string,remediation:string,control:string)=>findings.push({id:asset.id+"-"+(findings.length+1),assetId:asset.id,assetName:asset.name,provider:asset.provider,category,severity,title,evidence,impact,remediation,control});
 for(const a of assets){
  if(a.policy)for(const p of a.policy){
   if(p.effect==="Allow"&&(p.actions.includes("*")||p.resources.includes("*")))add(a,"IAM","critical","Wildcard administrative permission",p.sid+" allows "+p.actions.join(", ")+" on "+p.resources.join(", "),"A compromised principal could gain broad control or access data outside its business task.","Replace wildcards with explicit actions and resource ARNs; add conditions and separate privileged roles.","IAM.1 · Least privilege");
  }
  if(a.storage){
   if(a.storage.publicAccess||!a.storage.blockPublicAccess)add(a,"STORAGE","critical","Object storage may be publicly accessible","publicAccess="+a.storage.publicAccess+"; blockPublicAccess="+a.storage.blockPublicAccess,"Unauthorised users may read or alter sensitive objects.","Block public access at account and bucket level; remove public ACLs and policies; verify access logs.","STOR.1 · Block public access");
   if(a.storage.encryption==="none")add(a,"STORAGE","high","Storage encryption is disabled","Encryption mode is none.","Data may be exposed if storage media or snapshots are accessed outside the intended boundary.","Enable provider-managed or customer-managed encryption and validate key access policies.","STOR.2 · Encrypt data at rest");
   if(!a.storage.versioning)add(a,"RESILIENCE","medium","Object versioning is disabled","Versioning is not enabled.","Accidental deletion or malicious overwrite may be harder to recover.","Enable versioning and define retention and recovery procedures.","STOR.3 · Recoverability");
   if(!a.storage.logging)add(a,"MONITORING","medium","Storage access logging is disabled","Access logging is not enabled.","Investigators may lack evidence of object access and policy changes.","Enable data-event logging and route audit records to protected central storage.","LOG.1 · Audit data access");
  }
  if(a.network&&a.network.direction==="ingress"&&(a.network.cidrs.includes("0.0.0.0/0")||a.network.cidrs.includes("::/0"))){
   const admin=a.network.fromPort<=3389&&a.network.toPort>=22;
   add(a,"NETWORK",admin?"critical":"high","Ingress rule accepts traffic from any address","CIDRs: "+a.network.cidrs.join(", ")+"; ports: "+a.network.fromPort+"-"+a.network.toPort,"Internet-reachable services increase scanning, exploitation and credential-attack exposure.","Remove global CIDRs; restrict administration to a managed access gateway or approved source ranges; review IPv4 and IPv6 rules.","NET.1 · Restrict ingress");
  }
  if(a.kubernetes){
   if(a.kubernetes.clusterRole==="cluster-admin"||a.kubernetes.verbs.includes("*")||a.kubernetes.resources.includes("*"))add(a,"KUBERNETES","critical","Kubernetes role is over-privileged","Role "+a.kubernetes.clusterRole+" grants verbs "+a.kubernetes.verbs.join(", ")+" on "+a.kubernetes.resources.join(", "),"A compromised workload identity could modify cluster resources or access secrets across namespaces.","Replace cluster-admin with namespace-scoped Roles and explicit verbs/resources; bind only required service accounts.","K8S.1 · Least-privilege RBAC");
   if(a.kubernetes.automountToken)add(a,"KUBERNETES","medium","Service-account token auto-mount is enabled","automountServiceAccountToken=true.","Workloads that do not need Kubernetes API access may still receive a usable token.","Disable token automount by default and mount short-lived tokens only where required.","K8S.2 · Workload identity");
  }
  if(a.container){
   if(a.container.privileged)add(a,"CONTAINER","critical","Container runs in privileged mode","privileged=true.","The container may gain broad host-level capabilities and weaken workload isolation.","Remove privileged mode; grant only narrowly scoped Linux capabilities.","CTR.1 · Runtime isolation");
   if(a.container.user==="root")add(a,"CONTAINER","high","Container process runs as root","Configured user is root.","A process compromise may have a larger impact inside the container and on mounted resources.","Use a dedicated non-root UID/GID and validate file permissions.","CTR.2 · Non-root execution");
   if(!a.container.readOnlyRootFilesystem)add(a,"CONTAINER","medium","Container root filesystem is writable","readOnlyRootFilesystem=false.","Malicious or unexpected processes may alter application files during runtime.","Set a read-only root filesystem and mount explicit writable paths.","CTR.3 · Immutable runtime");
   if(a.container.allowPrivilegeEscalation)add(a,"CONTAINER","high","Privilege escalation is permitted","allowPrivilegeEscalation=true.","A compromised process may gain additional privileges within the container context.","Set allowPrivilegeEscalation=false and review seccomp and capability settings.","CTR.4 · Restrict privilege escalation");
   if(a.container.capabilities.length)add(a,"CONTAINER","high","Additional Linux capabilities are granted",a.container.capabilities.join(", "),"Extra capabilities expand the kernel operations available to a compromised workload.","Drop all capabilities by default and add only documented application requirements.","CTR.5 · Capability minimisation");
   if(a.container.imageTag==="latest")add(a,"SUPPLY CHAIN","medium","Container image uses a mutable latest tag","Image tag is latest.","Deployments may change without a reviewed immutable version and reproducible provenance.","Pin image digests; sign images and enforce provenance and vulnerability gates.","CTR.6 · Immutable image provenance");
  }
  if(a.secret){
   if(a.secret.lastRotatedDays>90||!a.secret.rotationEnabled)add(a,"SECRETS","high","Secret rotation is overdue or disabled","Last rotated "+a.secret.lastRotatedDays+" days ago; automated rotation="+a.secret.rotationEnabled+"; owner="+a.secret.owner,"A leaked or stale credential may remain useful for an extended period.","Assign a responsible owner, rotate through a managed secret store, and automate rotation with tested rollback.","SEC.1 · Managed secret lifecycle");
   if(a.secret.owner==="Unassigned")add(a,"GOVERNANCE","medium","Secret has no accountable owner","Owner is Unassigned.","No team is clearly responsible for access review, rotation or incident response.","Assign a service owner and record purpose, consumers, expiry and review cadence.","GOV.1 · Ownership");
  }
 }
 return findings.sort((a,b)=>severityWeight[b.severity]-severityWeight[a.severity]);
}
export function getPostureSummary(findings:CloudFinding[]) {
 return {total:findings.length,critical:findings.filter(x=>x.severity==="critical").length,high:findings.filter(x=>x.severity==="high").length,medium:findings.filter(x=>x.severity==="medium").length,low:findings.filter(x=>x.severity==="low").length,affectedAssets:new Set(findings.map(x=>x.assetId)).size,score:Math.max(0,100-findings.reduce((sum,x)=>sum+severityWeight[x.severity]*2,0))};
}
export function buildCloudReport(findings:CloudFinding[],notes:string):string {
 const summary=getPostureSummary(findings);
 return ["CYBERBREACH · CLOUD SECURITY POSTURE REVIEW","PHASE 58 · TRAINING REPORT · SYNTHETIC DATA ONLY","","POSTURE SUMMARY","Score: "+summary.score+"/100","Findings: "+summary.total+" · Critical "+summary.critical+" · High "+summary.high+" · Medium "+summary.medium,"Affected assets: "+summary.affectedAssets,"","PRIORITISED FINDINGS",...(findings.length?findings.map((f,i)=>(i+1)+". ["+f.severity.toUpperCase()+"] "+f.title+" — "+f.assetName+" ("+f.assetId+")\n   Evidence: "+f.evidence+"\n   Impact: "+f.impact+"\n   Remediation: "+f.remediation+"\n   Control: "+f.control):["No findings identified by the selected training checks."]),"","ANALYST NOTES",notes.trim()||"No analyst notes recorded.","","LIMITATIONS","All resources, policies, identities and telemetry are fictional fixtures. This workbench does not connect to AWS, Azure, GCP, Kubernetes clusters, registries or production networks. Findings are deterministic training signals, not a certification or substitute for provider-native security review."].join("\n");
}
