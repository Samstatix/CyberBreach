export type HuntSeverity="critical"|"high"|"medium"|"low";
export type HuntEvent={id:string;timestamp:string;eventId:number;channel:"Security"|"System"|"Sysmon"|"PowerShell";host:string;user:string;process:string;message:string;severity:HuntSeverity;tags:string[]};
export type DetectionRule={id:string;title:string;severity:HuntSeverity;description:string;eventIds:number[];matchTerms:string[];recommendation:string};
export const huntEvents:HuntEvent[]=[
{id:"h1",timestamp:"2026-12-02T08:14:02Z",eventId:4625,channel:"Security",host:"FIN-WS-067",user:"alex.chen",process:"Logon",message:"Failed interactive logon from workstation WS-044; status 0xC000006D.",severity:"medium",tags:["authentication","failed-logon"]},
{id:"h2",timestamp:"2026-12-02T08:14:09Z",eventId:4625,channel:"Security",host:"FIN-WS-067",user:"alex.chen",process:"Logon",message:"Repeated failed interactive logon from workstation WS-044; status 0xC000006D.",severity:"medium",tags:["authentication","failed-logon"]},
{id:"h3",timestamp:"2026-12-02T08:16:31Z",eventId:4624,channel:"Security",host:"FIN-WS-067",user:"alex.chen",process:"Logon",message:"Successful interactive logon from workstation WS-044 after two failures.",severity:"low",tags:["authentication","successful-logon"]},
{id:"h4",timestamp:"2026-12-02T08:18:44Z",eventId:4672,channel:"Security",host:"FIN-WS-067",user:"helpdesk",process:"Logon",message:"Special privileges assigned to a new logon session.",severity:"high",tags:["privilege","logon"]},
{id:"h5",timestamp:"2026-12-02T08:22:10Z",eventId:4104,channel:"PowerShell",host:"FIN-WS-067",user:"helpdesk",process:"powershell.exe",message:"Script block contains -EncodedCommand and FromBase64String indicators.",severity:"high",tags:["powershell","script-block","encoded-content"]},
{id:"h6",timestamp:"2026-12-02T08:25:10Z",eventId:7045,channel:"System",host:"FIN-WS-067",user:"SYSTEM",process:"Service Control Manager",message:"New service installed: RemoteAssist-Update. Binary publisher requires verification.",severity:"high",tags:["service-install","persistence-review"]},
{id:"h7",timestamp:"2026-12-02T08:28:31Z",eventId:4698,channel:"Security",host:"FIN-WS-067",user:"helpdesk",process:"Task Scheduler",message:"Scheduled task created: UpdaterCache. Owner and change record not yet confirmed.",severity:"medium",tags:["scheduled-task","persistence-review"]},
{id:"h8",timestamp:"2026-12-02T08:31:55Z",eventId:1102,channel:"Security",host:"FIN-WS-067",user:"SYSTEM",process:"Windows Event Log",message:"Security audit log was cleared. Correlate with centralised event forwarding.",severity:"critical",tags:["audit-log-cleared","evidence-integrity"]},
{id:"h9",timestamp:"2026-12-02T08:34:18Z",eventId:3,channel:"Sysmon",host:"FIN-WS-067",user:"helpdesk",process:"powershell.exe",message:"Network connection initiated by powershell.exe to documentation-reserved address 192.0.2.44.",severity:"medium",tags:["network-connection","powershell"]},
{id:"h10",timestamp:"2026-12-02T08:38:02Z",eventId:4728,channel:"Security",host:"DC-01",user:"maria.lopez",process:"Directory Service",message:"Account alex.chen added to Domain Admins. Change approval not found in training case.",severity:"critical",tags:["group-membership","privilege-escalation-review"]}
];
export const detectionRules:DetectionRule[]=[
{id:"detect-encoded-powershell",title:"Encoded PowerShell execution indicator",severity:"high",description:"Detects script-block telemetry containing encoded-command or decoding indicators.",eventIds:[4104],matchTerms:["-EncodedCommand","FromBase64String"],recommendation:"Validate script owner, parent process, command-line context and approved administrative activity."},
{id:"detect-new-service",title:"Unverified service installation",severity:"high",description:"Flags a newly installed service whose publisher or change record requires review.",eventIds:[7045],matchTerms:["RemoteAssist-Update"],recommendation:"Verify service binary path, publisher signature, installation source and approved change ticket."},
{id:"detect-scheduled-task",title:"Unexpected scheduled task creation",severity:"medium",description:"Highlights a new scheduled task with an unverified owner or purpose.",eventIds:[4698],matchTerms:["UpdaterCache"],recommendation:"Inspect task owner, trigger, action, binary provenance and approved deployment record."},
{id:"detect-log-clear",title:"Security audit log cleared",severity:"critical",description:"Identifies a cleared Security audit log that may affect evidence continuity.",eventIds:[1102],matchTerms:["audit log was cleared"],recommendation:"Preserve centralised copies, verify maintenance records and correlate surrounding endpoint and domain events."},
{id:"detect-domain-admin-change",title:"Unexpected Domain Admin membership change",severity:"critical",description:"Detects a group membership event involving the Domain Admins group.",eventIds:[4728],matchTerms:["Domain Admins"],recommendation:"Validate actor, target account, approval, privileged session and related directory-change events."}
];
export type DetectionHit={rule:DetectionRule;event:HuntEvent};
export function filterHuntEvents(events:HuntEvent[],query="",severity="all",channel="all"){
 const q=query.trim().toLowerCase();
 return events.filter(e=>(severity==="all"||e.severity===severity)&&(channel==="all"||e.channel===channel)&&(!q||[e.message,e.user,e.host,e.process,String(e.eventId),...e.tags].join(" ").toLowerCase().includes(q))).sort((a,b)=>a.timestamp.localeCompare(b.timestamp));
}
export function evaluateDetectionRules(events:HuntEvent[],rules=detectionRules):DetectionHit[]{
 const hits:DetectionHit[]=[];
 for(const event of events)for(const rule of rules)if(rule.eventIds.includes(event.eventId)&&rule.matchTerms.some(term=>event.message.toLowerCase().includes(term.toLowerCase())))hits.push({rule,event});
 return hits;
}
export function summarizeHuntEvents(events:HuntEvent[]){return {critical:events.filter(e=>e.severity==="critical").length,high:events.filter(e=>e.severity==="high").length,medium:events.filter(e=>e.severity==="medium").length,low:events.filter(e=>e.severity==="low").length,total:events.length};}
export function getHuntTimeline(events:HuntEvent[]){return [...events].sort((a,b)=>a.timestamp.localeCompare(b.timestamp));}
export function getUniqueHuntEventIds(events:HuntEvent[]){return [...new Set(events.map(e=>e.eventId))].sort((a,b)=>a-b);}
