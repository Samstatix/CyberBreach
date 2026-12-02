export type IncidentSeverity="critical"|"high"|"medium"|"low";
export type IncidentEvent={id:string;time:string;source:string;actor:string;action:string;detail:string;severity:IncidentSeverity;tags:string[]};
export const incidentEvents:IncidentEvent[]=[
{id:"ev1",time:"2026-11-28 09:12:04 UTC",source:"/var/log/auth.log",actor:"unknown",action:"SSH authentication failures",detail:"Six failed password attempts for analyst from 198.51.100.23 within 90 seconds.",severity:"high",tags:["ssh","authentication","198.51.100.23"]},
{id:"ev2",time:"2026-11-28 09:13:41 UTC",source:"/var/log/auth.log",actor:"analyst",action:"SSH public-key login accepted",detail:"Successful public-key login from 198.51.100.23. Key fingerprint is not in the approved inventory.",severity:"critical",tags:["ssh","authentication","198.51.100.23","key"]},
{id:"ev3",time:"2026-11-28 09:15:02 UTC",source:"/var/log/sudo.log",actor:"analyst",action:"Privileged command executed",detail:"sudo executed /usr/bin/systemctl restart northstar-api.service.",severity:"high",tags:["sudo","privilege"]},
{id:"ev4",time:"2026-11-28 09:16:19 UTC",source:"/var/log/syslog",actor:"systemd",action:"Service restart",detail:"northstar-api.service restarted outside the approved maintenance window.",severity:"medium",tags:["service","systemd"]},
{id:"ev5",time:"2026-11-28 09:18:44 UTC",source:"/var/log/auth.log",actor:"analyst",action:"SSH session closed",detail:"Session from 198.51.100.23 disconnected after 6 minutes and 40 seconds.",severity:"medium",tags:["ssh","session","198.51.100.23"]},
{id:"ev6",time:"2026-11-28 09:21:07 UTC",source:"/var/log/cron.log",actor:"root",action:"Scheduled task executed",detail:"Approved nightly backup completed. Hash and owner match the baseline.",severity:"low",tags:["cron","baseline"]},
{id:"ev7",time:"2026-11-28 09:24:50 UTC",source:"/var/log/auth.log",actor:"analyst",action:"Approved administrator login",detail:"Successful login from 192.0.2.25 using an inventory-listed key.",severity:"low",tags:["ssh","authentication","192.0.2.25","approved"]},
{id:"ev8",time:"2026-11-28 09:27:12 UTC",source:"/var/log/audit/audit.log",actor:"analyst",action:"Authorised key file read",detail:"The analyst account's authorised_keys file was read. No write event appears in this evidence window.",severity:"medium",tags:["ssh","key","audit"]},
];
export const incidentArtifacts=[
{id:"auth",name:"Authentication log",path:"/var/log/auth.log",eventIds:["ev1","ev2","ev5","ev7"],lesson:"Authentication failures followed by a successful login from the same unfamiliar source deserve correlation and key validation."},
{id:"sudo",name:"Privilege audit",path:"/var/log/sudo.log",eventIds:["ev3"],lesson:"A privileged action occurred shortly after the suspicious login. Confirm the actor, command, approval and change ticket."},
{id:"system",name:"System service log",path:"/var/log/syslog",eventIds:["ev4"],lesson:"The service restart is temporally related, but timing alone does not prove malicious intent."},
{id:"cron",name:"Scheduled task log",path:"/var/log/cron.log",eventIds:["ev6"],lesson:"This event matches the approved baseline. Preserve it as useful negative evidence rather than labelling it malicious."},
{id:"audit",name:"Audit subsystem log",path:"/var/log/audit/audit.log",eventIds:["ev8"],lesson:"A read event is not evidence of key modification. Avoid claiming persistence without a write or change record."},
];
export const incidentQuestions=[
{id:"initial-access",question:"Which event is the strongest initial-access indicator?",options:["A successful login from an unfamiliar source using an unverified key","The approved nightly backup","The approved administrator login"],answer:0,explanation:"The successful key-based login from 198.51.100.23 follows repeated authentication failures and uses a key absent from the approved inventory."},
{id:"privilege",question:"What should be verified before calling the sudo event malicious?",options:["Delete the sudo log","Check the user's role, command approval and change ticket","Assume every service restart is an attack"],answer:1,explanation:"The command is privileged and outside the expected window, but a change record and owner confirmation are needed to establish legitimacy."},
{id:"evidence",question:"Which statement is supported by the audit evidence?",options:["The SSH key was definitely modified","The authorised_keys file was read; no write is shown in this window","The server is confirmed compromised"],answer:1,explanation:"A file read does not establish modification. Preserve the distinction between observed facts and hypotheses."},
{id:"containment",question:"What is the best first response after confirming the unapproved session?",options:["Immediately wipe the server","Preserve volatile and log evidence, then isolate the host using the incident plan","Delete all suspicious logs"],answer:1,explanation:"Follow the response plan: preserve evidence, scope impact and coordinate proportionate containment. Do not destroy evidence."},
];
export function correlateIncidentEvents(events:IncidentEvent[]){
 const sourceCounts=new Map<string,number>();
 events.forEach(event=>event.tags.filter(tag=>tag==="198.51.100.23"||tag==="ssh"||tag==="sudo").forEach(tag=>sourceCounts.set(tag,(sourceCounts.get(tag)??0)+1)));
 return {externalSourceEvents:events.filter(e=>e.tags.includes("198.51.100.23")).length,sshEvents:events.filter(e=>e.tags.includes("ssh")).length,privilegedEvents:events.filter(e=>e.tags.includes("sudo")).length,sourceIp:"198.51.100.23"};
}
export function getIncidentScore(answers:Record<string,number>){
 return incidentQuestions.filter(q=>answers[q.id]===q.answer).length;
}
export function validateIncidentAnswers(answers:Record<string,number>){
 return Object.entries(answers).every(([id,value])=>incidentQuestions.some(q=>q.id===id&&Number.isInteger(value)&&value>=0&&value<q.options.length));
}
