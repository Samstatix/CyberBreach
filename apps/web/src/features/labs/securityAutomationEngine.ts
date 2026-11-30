export type Severity="critical"|"high"|"medium"|"low";
export type EventSource="endpoint"|"identity"|"cloud"|"network";
export type SecurityEvent={id:string;timestamp:string;source:EventSource;host:string;user:string;event:string;detail:string;mitre:string;};
export type DetectionRule={id:string;name:string;severity:Severity;description:string;condition:(event:SecurityEvent)=>boolean;mitre:string;};
export type Alert={id:string;ruleId:string;ruleName:string;severity:Severity;eventIds:string[];hosts:string[];users:string[];mitre:string;summary:string;};
export type PlaybookStep={id:string;name:string;description:string;action:"enrich"|"contain"|"disable-account"|"block-indicator"|"notify"|"collect-evidence";requiresApproval:boolean;};
export type PlaybookRun={id:string;playbookId:string;alertId:string;startedAt:string;status:"completed"|"awaiting-approval";steps:{stepId:string;status:"simulated"|"awaiting-approval";result:string}[];};
export const securityEvents:SecurityEvent[]=[
{id:"EV-001",timestamp:"2026-11-30T08:02:11Z",source:"identity",host:"vpn-gateway-01",user:"a.rahman",event:"multiple_failed_logins",detail:"14 failed sign-ins followed by a successful login from a new geography.",mitre:"T1110"},
{id:"EV-002",timestamp:"2026-11-30T08:04:26Z",source:"identity",host:"vpn-gateway-01",user:"a.rahman",event:"new_device_session",detail:"New unmanaged device established a session after the failed-login burst.",mitre:"T1078"},
{id:"EV-003",timestamp:"2026-11-30T08:07:03Z",source:"endpoint",host:"FIN-WS-044",user:"a.rahman",event:"suspicious_powershell",detail:"PowerShell launched with encoded command-line content.",mitre:"T1059.001"},
{id:"EV-004",timestamp:"2026-11-30T08:09:48Z",source:"endpoint",host:"FIN-WS-044",user:"a.rahman",event:"credential_dump_signal",detail:"Endpoint sensor reported access to a credential process memory region.",mitre:"T1003"},
{id:"EV-005",timestamp:"2026-11-30T08:12:19Z",source:"cloud",host:"cloud-prod-iam",user:"a.rahman",event:"access_key_created",detail:"A new access key was created by the same user shortly after the endpoint alert.",mitre:"T1098.001"},
{id:"EV-006",timestamp:"2026-11-30T08:13:41Z",source:"cloud",host:"storage-prod-02",user:"a.rahman",event:"bulk_object_reads",detail:"Unusual burst of object reads from a sensitive storage namespace.",mitre:"T1530"},
{id:"EV-007",timestamp:"2026-11-30T09:01:00Z",source:"network",host:"edge-proxy-02",user:"svc-web",event:"suspicious_outbound_connection",detail:"Repeated outbound connections to a newly observed low-reputation destination.",mitre:"T1071.001"},
{id:"EV-008",timestamp:"2026-11-30T09:03:12Z",source:"endpoint",host:"APP-SRV-021",user:"svc-web",event:"new_service_binary",detail:"A service binary appeared outside the approved deployment window.",mitre:"T1543.003"},
{id:"EV-009",timestamp:"2026-11-30T09:05:50Z",source:"cloud",host:"cloud-prod-iam",user:"deploy-bot",event:"policy_attached",detail:"A broad administrative policy was attached to an automation identity.",mitre:"T1098"},
{id:"EV-010",timestamp:"2026-11-30T09:30:00Z",source:"network",host:"edge-proxy-02",user:"svc-web",event:"approved_health_check",detail:"Scheduled health check to an approved internal endpoint.",mitre:"T1046"}
];
export const detectionRules:DetectionRule[]=[
{id:"DET-01",name:"Credential attack followed by valid access",severity:"critical",description:"Detects failed-login bursts followed by a new session for the same user.",condition:e=>e.event==="multiple_failed_logins",mitre:"T1110"},
{id:"DET-02",name:"Suspicious PowerShell execution",severity:"high",description:"Flags encoded PowerShell command execution on an endpoint.",condition:e=>e.event==="suspicious_powershell",mitre:"T1059.001"},
{id:"DET-03",name:"Credential access signal",severity:"critical",description:"Detects endpoint telemetry associated with credential dumping.",condition:e=>e.event==="credential_dump_signal",mitre:"T1003"},
{id:"DET-04",name:"Cloud credential creation",severity:"high",description:"Detects access-key creation by an identity during a suspicious session.",condition:e=>e.event==="access_key_created",mitre:"T1098.001"},
{id:"DET-05",name:"Sensitive object access burst",severity:"high",description:"Detects unusual bulk reads from a sensitive cloud storage namespace.",condition:e=>e.event==="bulk_object_reads",mitre:"T1530"},
{id:"DET-06",name:"Unexpected service binary",severity:"medium",description:"Detects a service binary introduced outside an approved deployment window.",condition:e=>e.event==="new_service_binary",mitre:"T1543.003"},
{id:"DET-07",name:"Unusual outbound destination",severity:"medium",description:"Detects repeated outbound traffic to a newly observed destination.",condition:e=>e.event==="suspicious_outbound_connection",mitre:"T1071.001"},
{id:"DET-08",name:"Broad privilege assignment",severity:"high",description:"Detects a broad administrative policy attached to an automation identity.",condition:e=>e.event==="policy_attached",mitre:"T1098"}
];
export const responsePlaybooks: {id:string;name:string;description:string;trigger:Severity[];steps:PlaybookStep[]}[]=[
{id:"PB-01",name:"Suspected account compromise",description:"Enrich identity and endpoint evidence, request approval for containment, and notify the incident owner.",trigger:["critical","high"],steps:[
{id:"s1",name:"Enrich identity context",description:"Correlate sign-in history, device posture and recent credential changes.",action:"enrich",requiresApproval:false},
{id:"s2",name:"Collect endpoint evidence",description:"Preserve relevant endpoint telemetry and event identifiers.",action:"collect-evidence",requiresApproval:false},
{id:"s3",name:"Suspend compromised account",description:"Simulate account suspension after incident commander approval.",action:"disable-account",requiresApproval:true},
{id:"s4",name:"Notify incident commander",description:"Prepare a notification with the affected identity and evidence summary.",action:"notify",requiresApproval:false}
]},
{id:"PB-02",name:"Endpoint containment",description:"Gather endpoint context and request approval before isolating a device.",trigger:["critical","high"],steps:[
{id:"s1",name:"Enrich endpoint telemetry",description:"Collect host, user, process and detection context.",action:"enrich",requiresApproval:false},
{id:"s2",name:"Preserve evidence",description:"Record the synthetic event set for investigation.",action:"collect-evidence",requiresApproval:false},
{id:"s3",name:"Isolate endpoint",description:"Simulate network isolation after analyst approval.",action:"contain",requiresApproval:true},
{id:"s4",name:"Notify SOC queue",description:"Create a handover message for the SOC queue.",action:"notify",requiresApproval:false}
]},
{id:"PB-03",name:"Cloud credential exposure",description:"Review credential activity and require approval before revoking or blocking.",trigger:["critical","high"],steps:[
{id:"s1",name:"Enrich cloud audit trail",description:"Correlate key creation, role changes and data access.",action:"enrich",requiresApproval:false},
{id:"s2",name:"Preserve cloud evidence",description:"Record relevant audit event IDs and affected resource names.",action:"collect-evidence",requiresApproval:false},
{id:"s3",name:"Revoke exposed credential",description:"Simulate credential revocation after cloud owner approval.",action:"disable-account",requiresApproval:true},
{id:"s4",name:"Notify cloud owner",description:"Prepare a cloud security escalation message.",action:"notify",requiresApproval:false}
]},
{id:"PB-04",name:"Suspicious network destination",description:"Enrich network telemetry and require approval before blocking an indicator.",trigger:["high","medium"],steps:[
{id:"s1",name:"Enrich network indicator",description:"Review destination context and related endpoint events.",action:"enrich",requiresApproval:false},
{id:"s2",name:"Preserve connection evidence",description:"Record the relevant synthetic flow records.",action:"collect-evidence",requiresApproval:false},
{id:"s3",name:"Block destination indicator",description:"Simulate a firewall or proxy block after network owner approval.",action:"block-indicator",requiresApproval:true},
{id:"s4",name:"Notify network owner",description:"Prepare a notification for the network operations owner.",action:"notify",requiresApproval:false}
]}
];
const weight:Record<Severity,number>={critical:4,high:3,medium:2,low:1};
export function runDetections(events:SecurityEvent[]=securityEvents,rules:DetectionRule[]=detectionRules):Alert[]{
 const matches=rules.flatMap(rule=>events.filter(rule.condition).map(event=>({rule,event})));
 const grouped=new Map<string,typeof matches>();
 for(const match of matches){const key=match.rule.id==="DET-01"||match.rule.id==="DET-02"||match.rule.id==="DET-03"||match.rule.id==="DET-04"||match.rule.id==="DET-05"?"identity-chain-"+match.event.user:match.rule.id+"-"+match.event.host;const group=grouped.get(key)||[];group.push(match);grouped.set(key,group);}
 return Array.from(grouped.entries()).map(([key,items],i)=>{const ids=items.map(x=>x.event.id);const users=[...new Set(items.map(x=>x.event.user))];const hosts=[...new Set(items.map(x=>x.event.host))];const severity=items.reduce((best,x)=>weight[x.rule.severity]>weight[best]?x.rule.severity:best,items[0].rule.severity);return{id:"ALT-"+String(i+1).padStart(3,"0"),ruleId:items.map(x=>x.rule.id).join(","),ruleName:items.length>1?"Correlated suspicious identity activity":items[0].rule.name,severity,eventIds:ids,hosts,users,mitre:[...new Set(items.map(x=>x.rule.mitre))].join(", "),summary:items.length+" detection signal(s) across "+hosts.length+" host(s); "+ids.join(", ")};}).sort((a,b)=>weight[b.severity]-weight[a.severity]);
}
export function correlateEvents(events:SecurityEvent[]=securityEvents){
 const byUser=new Map<string,SecurityEvent[]>();
 for(const e of events){const arr=byUser.get(e.user)||[];arr.push(e);byUser.set(e.user,arr);}
 return [...byUser.entries()].map(([user,items])=>({user,events:items.sort((a,b)=>a.timestamp.localeCompare(b.timestamp)),sources:[...new Set(items.map(x=>x.source))],hosts:[...new Set(items.map(x=>x.host))],risk:items.length>=4?"critical":items.length>=2?"high":"medium"})).sort((a,b)=>b.events.length-a.events.length);
}
export function getPlaybookForAlert(alert:Alert){return responsePlaybooks.find(p=>p.trigger.includes(alert.severity))||responsePlaybooks[0];}
export function simulatePlaybook(playbookId:string,alert:Alert,approvedSteps:string[]=[]):PlaybookRun{
 const playbook=responsePlaybooks.find(p=>p.id===playbookId);
 if(!playbook)throw new Error("Unknown response playbook");
 const steps=playbook.steps.map(step=>step.requiresApproval&&!approvedSteps.includes(step.id)?{stepId:step.id,status:"awaiting-approval" as const,result:"Approval required. No containment, account or network change has been executed."}:{stepId:step.id,status:"simulated" as const,result:step.action==="notify"?"Notification drafted; nothing was sent.":step.action==="collect-evidence"?"Synthetic evidence references recorded; no host was accessed.":step.action==="enrich"?"Synthetic event context correlated.":"Approval recorded; response action simulated only."});
 return{id:"RUN-"+alert.id+"-"+playbookId,playbookId,alertId:alert.id,startedAt:"2026-11-30T10:00:00Z",status:steps.some(s=>s.status==="awaiting-approval")?"awaiting-approval":"completed",steps};
}
export function buildSoarReport(alerts:Alert[],runs:PlaybookRun[],notes:string){
 return ["CYBERBREACH · SECURITY AUTOMATION & SOAR REPORT","PHASE 59 · SYNTHETIC TRAINING DATA ONLY","","DETECTION SUMMARY","Alerts: "+alerts.length,"Critical: "+alerts.filter(a=>a.severity==="critical").length+" · High: "+alerts.filter(a=>a.severity==="high").length+" · Medium: "+alerts.filter(a=>a.severity==="medium").length,"","ALERTS",...(alerts.length?alerts.map(a=>a.id+" ["+a.severity.toUpperCase()+"] "+a.ruleName+"\n  Events: "+a.eventIds.join(", ")+"\n  Hosts: "+a.hosts.join(", ")+"\n  Users: "+a.users.join(", ")+"\n  ATT&CK: "+a.mitre):["No alerts generated."]),"","SOAR RUNS",...(runs.length?runs.map(r=>r.id+" — "+r.status.toUpperCase()+"\n"+r.steps.map(s=>"  "+s.stepId+": "+s.status+" — "+s.result).join("\n")):["No playbook runs created."]),"","ANALYST NOTES",notes.trim()||"No analyst notes recorded.","","SAFETY & LIMITATIONS","All events are fictional fixtures. This workbench does not connect to SIEM, EDR, identity, cloud or network systems. Playbook actions are simulations only; approval states are instructional and no real account, host, credential, firewall or notification is changed or sent."].join("\n");
}
