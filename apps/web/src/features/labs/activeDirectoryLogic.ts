export type AdSeverity="critical"|"high"|"medium"|"low";
export type AdFinding={id:string;area:string;title:string;severity:AdSeverity;observed:string;impact:string;recommendation:string};
export type AdEvent={id:string;time:string;eventId:number;source:string;actor:string;summary:string;severity:AdSeverity;interpretation:string};
export const adFindings:AdFinding[]=[
{id:"domain-admin-sprawl",area:"Privileged identity",title:"Excessive Domain Admin membership",severity:"critical",observed:"The Domain Admins group contains 7 members, including 3 day-to-day support identities.",impact:"A compromised everyday account could gain broad control over the training domain.",recommendation:"Validate each member with the domain owner, remove unnecessary membership, use separate privileged accounts and review changes centrally."},
{id:"stale-admin",area:"Privileged identity",title:"Dormant privileged account remains enabled",severity:"high",observed:"adm.jwilliams has not logged on for 94 days and remains enabled in Domain Admins.",impact:"Unused privileged credentials increase the opportunity for unauthorised access.",recommendation:"Confirm ownership and business need, disable unused accounts through approved change control and preserve required audit records."},
{id:"legacy-protocol",area:"Protocol security",title:"LDAP signing is not required",severity:"high",observed:"The domain baseline does not require LDAP signing for applicable clients.",impact:"Unsigned LDAP traffic may be exposed to tampering or relay risks in some network conditions.",recommendation:"Assess client compatibility, pilot LDAP signing and channel binding, then enforce the approved domain policy."},
{id:"service-spn",area:"Service identity",title:"Service account has an interactive logon path",severity:"high",observed:"svc_sqlreport is enabled for interactive logon and its password age is 410 days.",impact:"Long-lived service credentials with interactive access increase credential exposure and lateral movement risk.",recommendation:"Use a managed service identity where supported, deny interactive logon, rotate credentials and scope service permissions."},
{id:"gpo-audit",area:"Group Policy",title:"Directory change auditing is incomplete",severity:"medium",observed:"Directory Service Changes auditing is not consistently enabled on all domain controllers.",impact:"Changes to sensitive directory objects may be harder to reconstruct during an investigation.",recommendation:"Apply a tested audit policy to domain controllers, forward events centrally and periodically verify collection."},
{id:"laps-coverage",area:"Endpoint privilege",title:"Local administrator password management coverage is incomplete",severity:"medium",observed:"Windows LAPS coverage is missing on 12 of 40 managed workstations in the training inventory.",impact:"Shared or unmanaged local administrator passwords can enable movement between endpoints.",recommendation:"Validate supported devices, deploy Windows LAPS through approved policy and monitor password backup health."}
];
export const adUsers=[
{name:"alex.chen",role:"Finance user",ou:"OU=Finance,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:false,lastLogon:"2026-12-02 08:12 UTC"},
{name:"maria.lopez",role:"Helpdesk analyst",ou:"OU=Support,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:false,lastLogon:"2026-12-02 08:01 UTC"},
{name:"adm.jwilliams",role:"Privileged administrator",ou:"OU=Privileged,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:true,lastLogon:"2026-08-30 16:44 UTC"},
{name:"it.admin",role:"Privileged administrator",ou:"OU=Privileged,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:true,lastLogon:"2026-12-02 07:40 UTC"},
{name:"svc_sqlreport",role:"SQL reporting service",ou:"OU=Service Accounts,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:false,lastLogon:"2026-12-02 07:55 UTC"},
{name:"guest-temp",role:"Temporary contractor",ou:"OU=Contractors,DC=corp,DC=cbreach,DC=test",enabled:true,privileged:false,lastLogon:"2026-10-11 12:05 UTC"}
];
export const adGroups=[
{name:"Domain Admins",scope:"Domain local / privileged",members:["adm.jwilliams","it.admin","maria.lopez","svc_sqlreport","alex.chen","ops.admin","backup.admin"],risk:"Critical",purpose:"Domain-wide administrative control"},
{name:"Enterprise Admins",scope:"Forest-wide privileged",members:["forest.admin"],risk:"High",purpose:"Forest-wide administration"},
{name:"Helpdesk Operators",scope:"Delegated support",members:["maria.lopez","ops.admin"],risk:"Medium",purpose:"Approved password-reset and workstation support tasks"},
{name:"Workstation Admins",scope:"Endpoint administration",members:["it.admin","ops.admin","svc_sqlreport"],risk:"High",purpose:"Local workstation administration"}
];
export const adEvents:AdEvent[]=[
{id:"ad1",time:"2026-12-02 07:42:11 UTC",eventId:4768,source:"Security / DC-01",actor:"it.admin",summary:"Kerberos TGT requested successfully.",severity:"low",interpretation:"A ticket-granting ticket request is normal authentication activity. Confirm the account, source host and expected time."},
{id:"ad2",time:"2026-12-02 07:43:08 UTC",eventId:4769,source:"Security / DC-01",actor:"svc_sqlreport",summary:"Kerberos service ticket requested for MSSQLSvc/DB-02.",severity:"medium",interpretation:"A service ticket request is expected for service access. Check whether the service identity and target are approved."},
{id:"ad3",time:"2026-12-02 08:02:34 UTC",eventId:4728,source:"Security / DC-01",actor:"maria.lopez",summary:"A member was added to a security-enabled global group.",severity:"high",interpretation:"Group membership changes can alter access. Validate the target group, member, approver and change ticket."},
{id:"ad4",time:"2026-12-02 08:03:01 UTC",eventId:4732,source:"Security / DC-01",actor:"maria.lopez",summary:"A member was added to a security-enabled local group.",severity:"high",interpretation:"Review the group scope and target system. A helpdesk identity should not silently gain privileged access."},
{id:"ad5",time:"2026-12-02 08:05:17 UTC",eventId:4740,source:"Security / DC-01",actor:"alex.chen",summary:"A user account was locked out.",severity:"medium",interpretation:"Lockouts can follow mistyped credentials or repeated attempts. Correlate source devices and authentication failures."},
{id:"ad6",time:"2026-12-02 08:07:46 UTC",eventId:5136,source:"Security / DC-01",actor:"maria.lopez",summary:"A directory object was modified: Domain Admins membership metadata.",severity:"critical",interpretation:"Directory object changes require strong attribution. Correlate event 5136 with group membership events, actor session and approved change records."}
];
export function getOpenAdFindings(reviewed:string[]){const done=new Set(reviewed);return adFindings.filter(f=>!done.has(f.id));}
export function summarizeAdRisk(findings:AdFinding[]){return {critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,total:findings.length};}
export function getAdEventIds(events:AdEvent[]){return [...new Set(events.map(e=>e.eventId))].sort((a,b)=>a-b);}
export function getPrivilegedAdUsers(users=adUsers){return users.filter(u=>u.privileged&&u.enabled);}
export function isValidAdFindingSet(ids:string[]){return new Set(ids).size===ids.length&&ids.every(id=>adFindings.some(f=>f.id===id));}
