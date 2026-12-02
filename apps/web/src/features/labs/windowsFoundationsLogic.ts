export type WindowsSeverity="critical"|"high"|"medium"|"low";
export type WindowsControl={id:string;area:string;title:string;severity:WindowsSeverity;observed:string;impact:string;recommendation:string};
export const windowsControls:WindowsControl[]=[
{id:"local-admin",area:"Identity",title:"Too many local administrators",severity:"high",observed:"Local Administrators group contains 8 accounts; 3 are standard user accounts.",impact:"Excessive local administrator membership increases the impact of credential theft and accidental changes.",recommendation:"Review each membership with the asset owner, remove unnecessary standard-user accounts and use separate approved admin identities."},
{id:"defender-realtime",area:"Endpoint protection",title:"Real-time protection is disabled",severity:"critical",observed:"Microsoft Defender real-time protection: OFF (training state).",impact:"The endpoint may not provide expected real-time malware protection.",recommendation:"Restore real-time protection through approved endpoint policy and verify reporting to the management console."},
{id:"firewall-profile",area:"Network protection",title:"Public firewall profile is disabled",severity:"high",observed:"Domain: ON · Private: ON · Public: OFF.",impact:"Untrusted networks may expose services that should be filtered by the host firewall.",recommendation:"Enable the public profile and validate narrowly scoped inbound rules with the network owner."},
{id:"audit-logon",area:"Audit policy",title:"Logon auditing is incomplete",severity:"medium",observed:"Successful logon events are recorded; failed logon auditing is not enabled in the training baseline.",impact:"Defenders have less visibility into password guessing and failed access attempts.",recommendation:"Enable success and failure auditing for logon events and centralise protected event collection."},
{id:"smbv1",area:"Legacy protocols",title:"SMBv1 remains enabled",severity:"high",observed:"SMBv1 protocol support: ENABLED (legacy compatibility setting).",impact:"An obsolete file-sharing protocol expands attack surface and lacks modern security protections.",recommendation:"Confirm no legacy dependency remains, disable SMBv1 through change control and monitor file-sharing compatibility."},
{id:"bitlocker",area:"Data protection",title:"System volume encryption is not confirmed",severity:"medium",observed:"Operating system volume: protection suspended in the training snapshot.",impact:"Lost or stolen devices may expose stored data if full-disk encryption is not protecting the volume.",recommendation:"Verify BitLocker protection and recovery-key escrow status through approved device management."},
];
export type WindowsEvent={id:string;time:string;eventId:number;channel:string;account:string;summary:string;severity:WindowsSeverity;interpretation:string};
export const windowsEvents:WindowsEvent[]=[
{id:"w1",time:"2026-12-01 08:14:02 UTC",eventId:4625,channel:"Security",account:"helpdesk",summary:"Failed logon; source workstation WS-044; logon type 10.",severity:"medium",interpretation:"A failed remote-interactive logon. Check whether the user expected to connect and compare nearby failures."},
{id:"w2",time:"2026-12-01 08:14:09 UTC",eventId:4625,channel:"Security",account:"helpdesk",summary:"Failed logon; source workstation WS-044; logon type 10.",severity:"medium",interpretation:"A repeated failure seven seconds later may indicate a mistyped password or automated attempts. More context is required."},
{id:"w3",time:"2026-12-01 08:16:31 UTC",eventId:4624,channel:"Security",account:"helpdesk",summary:"Successful logon; source workstation WS-044; logon type 10.",severity:"low",interpretation:"A successful remote-interactive logon followed the failures. Validate the account owner and device assignment."},
{id:"w4",time:"2026-12-01 08:18:44 UTC",eventId:4672,channel:"Security",account:"helpdesk",summary:"Special privileges assigned to a new logon.",severity:"high",interpretation:"The logon received sensitive privileges. Confirm whether the identity is authorised to use them."},
{id:"w5",time:"2026-12-01 08:25:10 UTC",eventId:7045,channel:"System",account:"SYSTEM",summary:"A new service named RemoteAssist-Training was installed.",severity:"high",interpretation:"Service installation is a persistence-relevant event. Verify software inventory, publisher, change ticket and service binary provenance."},
{id:"w6",time:"2026-12-01 08:31:55 UTC",eventId:1102,channel:"Security",account:"SYSTEM",summary:"The audit log was cleared.",severity:"critical",interpretation:"Security log clearing can indicate evidence tampering, but verify maintenance activity and corroborate with centralised logs."},
];
export const windowsUsers=[
{name:"alex.chen",group:"Users",role:"Standard user",admin:false},
{name:"helpdesk",group:"Remote Desktop Users",role:"Support account",admin:true},
{name:"svc-backup",group:"Backup Operators",role:"Service account",admin:false},
{name:"it.admin",group:"Administrators",role:"Privileged administrator",admin:true},
{name:"guest-temp",group:"Administrators",role:"Temporary account",admin:true},
];
export function getOpenWindowsControls(completed:string[]){const done=new Set(completed);return windowsControls.filter(c=>!done.has(c.id));}
export function getWindowsRiskSummary(controls:WindowsControl[]){return {critical:controls.filter(c=>c.severity==="critical").length,high:controls.filter(c=>c.severity==="high").length,medium:controls.filter(c=>c.severity==="medium").length,total:controls.length};}
export function getWindowsEventIds(events:WindowsEvent[]){return [...new Set(events.map(e=>e.eventId))].sort((a,b)=>a-b);}
export function isValidWindowsControlSet(ids:string[]){return new Set(ids).size===ids.length&&ids.every(id=>windowsControls.some(c=>c.id===id));}
