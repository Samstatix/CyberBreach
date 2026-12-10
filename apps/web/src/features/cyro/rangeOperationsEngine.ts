export type LeaseStatus="draft"|"provisioning"|"active"|"expiring"|"destroyed";
export type LabLease={id:string;owner:string;blueprintId:string;createdAt:string;expiresAt:string;status:LeaseStatus;};
export type LeaseAction="provision"|"activate"|"expire"|"destroy";
const leaseTransitions:Record<LeaseStatus,Partial<Record<LeaseAction,LeaseStatus>>>={
 draft:{provision:"provisioning",destroy:"destroyed"},
 provisioning:{activate:"active",destroy:"destroyed"},
 active:{expire:"expiring",destroy:"destroyed"},
 expiring:{destroy:"destroyed"},
 destroyed:{}
};
export function transitionLease(lease:LabLease,action:LeaseAction):LabLease{
 const next=leaseTransitions[lease.status][action];
 if(!next)throw new Error("Invalid lease transition: "+lease.status+" cannot "+action+".");
 return{...lease,status:next};
}
export function createLease(owner:string,blueprintId:string,now=new Date("2026-12-09T12:00:00.000Z"),ttlMinutes=90):LabLease{
 if(!owner.trim()||!blueprintId.trim())throw new Error("Owner and blueprint are required.");
 if(!Number.isInteger(ttlMinutes)||ttlMinutes<15||ttlMinutes>480)throw new Error("Lease duration must be 15–480 minutes.");
 return{id:"CB-"+now.getTime().toString(36).toUpperCase(),owner:owner.trim(),blueprintId,createdAt:now.toISOString(),expiresAt:new Date(now.getTime()+ttlMinutes*60000).toISOString(),status:"draft"};
}
export type NetworkZone="student"|"target"|"monitoring"|"management"|"internet";
export type NetworkRule={id:string;from:NetworkZone;to:NetworkZone;protocol:"tcp"|"udp"|"icmp"|"any";port:number|"any";action:"allow"|"deny";reason:string;};
export const defaultNetworkRules:NetworkRule[]=[
{id:"NET-001",from:"student",to:"target",protocol:"tcp",port:3000,action:"allow",reason:"Learner accesses the intentionally vulnerable local training web app."},
{id:"NET-002",from:"target",to:"monitoring",protocol:"udp",port:514,action:"allow",reason:"Forward synthetic logs to the isolated monitoring segment."},
{id:"NET-003",from:"target",to:"internet",protocol:"any",port:"any",action:"deny",reason:"Prevent target egress and external callbacks."},
{id:"NET-004",from:"target",to:"management",protocol:"any",port:"any",action:"deny",reason:"Keep management plane separate from target workloads."},
{id:"NET-005",from:"student",to:"management",protocol:"any",port:"any",action:"deny",reason:"Learners must not access infrastructure management."},
{id:"NET-006",from:"monitoring",to:"management",protocol:"tcp",port:443,action:"deny",reason:"No management API exposure in learner range."}
];
export function validateNetworkRules(rules:NetworkRule[]){
 const issues:{severity:"error"|"warning";code:string;message:string;ruleId?:string}[]=[];
 const seen=new Set<string>();
 for(const r of rules){
  const key=[r.from,r.to,r.protocol,r.port].join("|");
  if(seen.has(key))issues.push({severity:"warning",code:"DUPLICATE_RULE",message:"Duplicate network rule tuple.",ruleId:r.id});seen.add(key);
  if(r.from==="target"&&r.to==="internet"&&r.action==="allow")issues.push({severity:"error",code:"TARGET_EGRESS",message:"Target-to-internet access is prohibited in the training baseline.",ruleId:r.id});
  if(r.from==="target"&&r.to==="management"&&r.action==="allow")issues.push({severity:"error",code:"MGMT_EXPOSURE",message:"Target workloads cannot reach management services.",ruleId:r.id});
  if(r.from==="student"&&r.to==="management"&&r.action==="allow")issues.push({severity:"error",code:"STUDENT_MGMT",message:"Student networks cannot reach management services.",ruleId:r.id});
  if(r.port!=="any"&&(!Number.isInteger(r.port)||r.port<1||r.port>65535))issues.push({severity:"error",code:"INVALID_PORT",message:"Port must be any or an integer from 1 to 65535.",ruleId:r.id});
 }
 return{issues,canApply:!issues.some(x=>x.severity==="error")};
}
export type TelemetrySource="zeek"|"suricata"|"falco"|"generic";
export type NormalizedEvent={id:string;timestamp:string;source:TelemetrySource;kind:string;severity:1|2|3|4|5;srcIp?:string;destIp?:string;user?:string;process?:string;signature?:string;message:string;raw:Record<string,unknown>;};
const severity=(value:unknown):1|2|3|4|5=>{const n=Number(value);return n===1?1:n===2?2:n===3?3:n===4?4:5;};
const str=(value:unknown)=>typeof value==="string"?value:undefined;
export function normalizeTelemetry(raw:Record<string,unknown>,index=0):NormalizedEvent{
 const eventType=str(raw.event_type)??str(raw.kind)??"event";
 const alert=raw.alert&&typeof raw.alert==="object"?raw.alert as Record<string,unknown>:{};
 const source:TelemetrySource=raw.event_type!==undefined?"suricata":raw.ts!==undefined||raw.uid!==undefined?"zeek":raw.rule!==undefined||raw.priority!==undefined?"falco":"generic";
 const timestamp=str(raw.timestamp)??(typeof raw.ts==="number"?new Date(raw.ts*1000).toISOString():new Date(0).toISOString());
 const message=str(alert.signature)??str(raw.msg)??str(raw.message)??str(raw.notice)??eventType;
 const sev=source==="suricata"?severity(alert.severity):source==="falco"?severity(raw.priority):5;
 return{id:str(raw.uid)??str(raw.flow_id)??str(raw.id)??"event-"+index,timestamp,source,kind:eventType,severity:sev,srcIp:str(raw.src_ip)??str(raw["id.orig_h"]),destIp:str(raw.dest_ip)??str(raw["id.resp_h"]),user:str(raw.user)??str(raw.username),process:str(raw.proc_name)??str(raw.process),signature:message,message,raw};
}
export function parseTelemetryLines(text:string){
 const events:NormalizedEvent[]=[],errors:{line:number;message:string}[]=[];
 text.split(/\r?\n/).forEach((line,index)=>{if(!line.trim())return;try{const parsed=JSON.parse(line);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Each line must be a JSON object.");events.push(normalizeTelemetry(parsed as Record<string,unknown>,index+1));}catch(e){errors.push({line:index+1,message:e instanceof Error?e.message:"Invalid JSON."});}});
 return{events,errors};
}
export type Detection={id:string;title:string;severity:"critical"|"high"|"medium";eventIds:string[];rationale:string;recommendation:string;};
export function correlateDetections(events:NormalizedEvent[]):Detection[]{
 const detections:Detection[]=[];
 const failed=events.filter(e=>/failed|invalid|denied|authentication.failure/i.test(e.message+" "+e.kind));
 const success=events.filter(e=>/success|accepted|authenticated/i.test(e.message+" "+e.kind));
 const byUser=new Map<string,NormalizedEvent[]>();
 for(const e of failed)if(e.user)byUser.set(e.user,[...(byUser.get(e.user)??[]),e]);
 for(const [user,items] of byUser){const matching=success.filter(e=>e.user===user);if(items.length>=3&&matching.length){detections.push({id:"DET-BRUTE-"+user,title:"Repeated authentication failures followed by success",severity:"high",eventIds:[...items,...matching].map(e=>e.id),rationale:user+" had "+items.length+" failed authentication events followed by a successful event in the supplied evidence.",recommendation:"Verify the user with the service owner, review source context and MFA telemetry, rotate credentials if compromise is confirmed, and tune rate limiting."});}}
 const egress=events.filter(e=>e.destIp&&/external|internet|egress|connection/i.test(e.message+" "+e.kind)&&e.severity<=2);
 if(egress.length)detections.push({id:"DET-EGRESS",title:"High-priority outbound network alert",severity:"critical",eventIds:egress.map(e=>e.id),rationale:"One or more high-priority network events indicate possible outbound communication requiring validation.",recommendation:"Validate destination reputation and business need, preserve flow evidence, and apply containment only under the incident response approval process."});
 const process=events.filter(e=>/shell|powershell|bash|cmd\.exe/i.test(e.process??"")&&/container|kubernetes|runtime/i.test(e.message+" "+e.kind));
 if(process.length)detections.push({id:"DET-RUNTIME",title:"Interactive shell observed in a container context",severity:"medium",eventIds:process.map(e=>e.id),rationale:"Runtime telemetry references an interactive shell process in a container context.",recommendation:"Check workload ownership, image provenance, deployment change records and expected maintenance activity."});
 return detections;
}
export type PurpleScenario={id:string;name:string;objective:string;events:Record<string,unknown>[];expectedSignals:string[];defenderTasks:string[];mitre:string[];};
export const purpleScenarios:PurpleScenario[]=[
{id:"identity-spray",name:"Identity: password-spray signal",objective:"Correlate repeated failures with a later successful login and make a proportionate containment recommendation.",events:[
{timestamp:"2026-12-09T09:00:00Z",kind:"auth_failure",user:"training.user",src_ip:"198.51.100.24",message:"Failed authentication"},
{timestamp:"2026-12-09T09:00:12Z",kind:"auth_failure",user:"training.user",src_ip:"198.51.100.24",message:"Invalid password"},
{timestamp:"2026-12-09T09:00:24Z",kind:"auth_failure",user:"training.user",src_ip:"198.51.100.24",message:"Authentication denied"},
{timestamp:"2026-12-09T09:01:02Z",kind:"auth_success",user:"training.user",src_ip:"198.51.100.24",message:"Successful authentication"}],expectedSignals:["Repeated failures","Success after failures","Source and account correlation"],defenderTasks:["Build a short event timeline","Assess MFA and geo/device context","Recommend proportionate credential protection"],mitre:["T1110","T1078"]},
{id:"suspicious-egress",name:"Network: suspicious egress alert",objective:"Triage a high-priority outbound alert and document uncertainty before response.",events:[
{timestamp:"2026-12-09T10:10:00Z",event_type:"alert",src_ip:"10.20.0.15",dest_ip:"198.51.100.80",proto:"TCP",alert:{signature:"Training suspicious outbound connection",severity:1,category:"Potentially Bad Traffic"}}],expectedSignals:["High-priority alert","Source and destination","Validation before containment"],defenderTasks:["Identify the asset owner","Check destination and change context","Record confidence and evidence gaps"],mitre:["T1071"]},
{id:"container-runtime",name:"Cloud: unexpected container shell",objective:"Review runtime telemetry and distinguish expected administration from suspicious behaviour.",events:[
{timestamp:"2026-12-09T11:15:00Z",rule:"Terminal shell in container",priority:2,proc_name:"bash",container_name:"training-api",message:"Container runtime event: shell started"}],expectedSignals:["Runtime shell event","Container identity","Workload context"],defenderTasks:["Review image and deployment provenance","Check approved maintenance window","Recommend least privilege and runtime monitoring"],mitre:["T1609"]}
];
export function buildIncidentReport(events:NormalizedEvent[],detections:Detection[],analyst:string,summary:string){
 const ids=new Set(events.map(e=>e.id));
 const findings=detections.map(d=>({...d,eventIds:d.eventIds.filter(id=>ids.has(id))}));
 return{title:"CyberBreach Training Incident Report",generatedAt:new Date().toISOString(),analyst:analyst.trim()||"Learner",summary:summary.trim(),eventCount:events.length,findings,limitations:["Analysis uses only the submitted event records.","Heuristic detections are training aids, not proof of compromise.","No automated containment or external enrichment was performed."],events};
}
