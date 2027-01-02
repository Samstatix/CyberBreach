export type EvidenceStatus="pending"|"reviewed";
export type EvidenceItem={id:string;name:string;category:string;source:string;collectedAt:string;collector:string;trainingChecksum:string;status:EvidenceStatus;description:string;handling:string};
export type IncidentEvent={id:string;time:string;title:string;detail:string;source:string;priority:"critical"|"high"|"medium"|"low"};
export type ResponseChoice="network-isolate"|"power-off"|"wipe-device";
export const evidenceItems:EvidenceItem[]=[
{id:"ev1",name:"Security.evtx",category:"Event log",source:"FIN-WS-067",collectedAt:"2026-12-02 09:02 UTC",collector:"IR-Analyst-01",trainingChecksum:"SIM-HASH-7A91-22C0",status:"pending",description:"Synthetic Security event records covering authentication, privilege assignment and log-clearing activity.",handling:"Preserve the original export, document source and collection time, and analyse a verified working copy."},
{id:"ev2",name:"Sysmon.evtx",category:"Event log",source:"FIN-WS-067",collectedAt:"2026-12-02 09:05 UTC",collector:"IR-Analyst-01",trainingChecksum:"SIM-HASH-4D18-9B72",status:"pending",description:"Synthetic process and network-connection telemetry for the investigation window.",handling:"Retain event provider, host identity, time zone and collection method with the export."},
{id:"ev3",name:"PowerShell-Operational.evtx",category:"Event log",source:"FIN-WS-067",collectedAt:"2026-12-02 09:08 UTC",collector:"IR-Analyst-02",trainingChecksum:"SIM-HASH-88C2-31F0",status:"pending",description:"Synthetic script-block records containing encoded-command indicators.",handling:"Preserve script-block text and correlate it with account, parent process and endpoint telemetry."},
{id:"ev4",name:"SYSTEM-SOFTWARE registry snapshot",category:"Registry snapshot",source:"FIN-WS-067",collectedAt:"2026-12-02 09:14 UTC",collector:"IR-Analyst-02",trainingChecksum:"SIM-HASH-20A7-6E11",status:"pending",description:"Fictional registry snapshot metadata for service configuration and endpoint state.",handling:"Record acquisition context and analyse a verified copy; do not edit the source snapshot."},
{id:"ev5",name:"Scheduled task inventory",category:"Configuration inventory",source:"FIN-WS-067",collectedAt:"2026-12-02 09:18 UTC",collector:"IR-Analyst-02",trainingChecksum:"SIM-HASH-6F09-AC33",status:"pending",description:"Synthetic task metadata for the UpdaterCache task, including owner and action fields.",handling:"Document task name, path, principal, trigger, action and last-run time."},
{id:"ev6",name:"Centralised log export",category:"Central telemetry",source:"SIEM-TRAINING",collectedAt:"2026-12-02 09:22 UTC",collector:"IR-Analyst-03",trainingChecksum:"SIM-HASH-9C44-71B8",status:"pending",description:"Synthetic central log copy retained independently of the endpoint Security log.",handling:"Preserve retention metadata and compare event sequence with endpoint-local records."}
];
export const custodyEvents=[
{id:"c1",time:"09:02 UTC",actor:"IR-Analyst-01",action:"Initial export",detail:"Security.evtx copied from the fictional endpoint to the training evidence workspace."},
{id:"c2",time:"09:05 UTC",actor:"IR-Analyst-01",action:"Integrity recorded",detail:"A fictional training checksum was recorded for the Sysmon event export."},
{id:"c3",time:"09:14 UTC",actor:"IR-Analyst-02",action:"Registry snapshot received",detail:"Snapshot metadata transferred to the evidence custodian and logged."},
{id:"c4",time:"09:22 UTC",actor:"IR-Analyst-03",action:"Central logs preserved",detail:"Independent central telemetry export linked to case IR-072."}
];
export const incidentEvents:IncidentEvent[]=[
{id:"i1",time:"08:14 UTC",title:"Repeated authentication failures",detail:"Two failed interactive logons for alex.chen from WS-044.",source:"Security · 4625",priority:"medium"},
{id:"i2",time:"08:16 UTC",title:"Successful interactive logon",detail:"A successful logon followed the two failures. Account ownership requires validation.",source:"Security · 4624",priority:"low"},
{id:"i3",time:"08:22 UTC",title:"Suspicious script-block indicators",detail:"PowerShell telemetry contains encoded-command indicators under the helpdesk identity.",source:"PowerShell · 4104",priority:"high"},
{id:"i4",time:"08:25 UTC",title:"Unverified service installation",detail:"RemoteAssist-Update service installed; publisher and change approval remain unverified.",source:"System · 7045",priority:"high"},
{id:"i5",time:"08:31 UTC",title:"Local audit log cleared",detail:"Security audit log clearing event observed. Independent central logs are available.",source:"Security · 1102",priority:"critical"},
{id:"i6",time:"08:38 UTC",title:"Privileged group membership changed",detail:"alex.chen added to Domain Admins without a matching training change record.",source:"Domain Controller · 4728",priority:"critical"}
];
export const responseChoices:Array<{id:ResponseChoice;title:string;description:string}>=[
{id:"network-isolate",title:"Isolate the endpoint from the network",description:"Use approved containment controls while keeping the device powered on so volatile evidence can be considered and the action documented."},
{id:"power-off",title:"Immediately power off the endpoint",description:"May stop activity but can destroy volatile memory and other short-lived evidence. Reserve for urgent safety or operational necessity."},
{id:"wipe-device",title:"Wipe and rebuild immediately",description:"Destroys evidence and may prevent scoping. Do not do this before evidence preservation and an approved recovery decision."}
];
export function getPendingEvidence(items=evidenceItems){return items.filter(item=>item.status==="pending");}
export function summarizeEvidence(items=evidenceItems){return {total:items.length,reviewed:items.filter(i=>i.status==="reviewed").length,pending:items.filter(i=>i.status==="pending").length,categories:new Set(items.map(i=>i.category)).size};}
export function getIncidentTimeline(events=incidentEvents){return [...events].sort((a,b)=>a.time.localeCompare(b.time));}
export function evaluateResponseChoice(choice:ResponseChoice){if(choice==="network-isolate")return {safe:true,label:"PREFERRED TRAINING RESPONSE",explanation:"Network isolation can contain further communication while preserving the device's powered state for a controlled evidence-preservation decision. Record who authorised and performed the action."};if(choice==="power-off")return {safe:false,label:"CONTEXT-DEPENDENT / HIGH EVIDENCE RISK",explanation:"Powering off can destroy volatile evidence. Consider only when immediate safety or operational needs outweigh evidence-preservation requirements, and document the reason."};return {safe:false,label:"NOT APPROPRIATE BEFORE PRESERVATION",explanation:"Wiping destroys potentially relevant evidence. Preserve and scope the incident first, then rebuild only under an approved recovery plan."};}
export function isKnownEvidenceItem(id:string){return evidenceItems.some(item=>item.id===id);}
