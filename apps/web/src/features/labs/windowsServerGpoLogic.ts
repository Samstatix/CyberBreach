export type PolicyValue=string|number|boolean;
export type GpoSetting={key:string;label:string;value:PolicyValue};
export type GroupPolicy={id:string;name:string;scope:string;linkOrder:number;targets:string[];enabled:boolean;enforced:boolean;settings:GpoSetting[]};
export type EffectivePolicy={key:string;label:string;value:PolicyValue;source:string;linkOrder:number;history:Array<{source:string;value:PolicyValue}>};
export type ServerFinding={id:string;area:string;title:string;severity:"critical"|"high"|"medium";observed:string;impact:string;recommendation:string};
export const policyTargets=[
{id:"Workstations",label:"Corporate Workstations",description:"Standard employee endpoints"},
{id:"Finance Workstations",label:"Finance Workstations",description:"Endpoints handling financial records"},
{id:"Legacy Workstations",label:"Legacy Workstations",description:"Exception-managed endpoints requiring migration"},
{id:"Member Servers",label:"Member Servers",description:"Application and file servers"},
{id:"Domain Controllers",label:"Domain Controllers",description:"Core directory infrastructure"}
];
export const groupPolicies:GroupPolicy[]=[
{id:"domain-baseline",name:"Default Domain Security Baseline",scope:"Domain",linkOrder:1,targets:["*"],enabled:true,enforced:true,settings:[{key:"passwordLength",label:"Minimum password length",value:14},{key:"lockoutThreshold",label:"Account lockout threshold",value:5},{key:"ldapSigning",label:"LDAP signing",value:"Require signing"}]},
{id:"site-baseline",name:"Site Security Baseline",scope:"Site",linkOrder:2,targets:["Workstations","Finance Workstations","Legacy Workstations","Member Servers","Domain Controllers"],enabled:true,enforced:false,settings:[{key:"firewall",label:"Windows Firewall",value:"Enabled on all profiles"},{key:"defender",label:"Microsoft Defender real-time protection",value:"Enabled"},{key:"rdpNla",label:"Remote Desktop NLA",value:"Required"}]},
{id:"workstation-hardening",name:"Corporate Workstation Hardening",scope:"OU",linkOrder:3,targets:["Workstations","Finance Workstations"],enabled:true,enforced:false,settings:[{key:"smbv1",label:"SMBv1 protocol",value:"Disabled"},{key:"smbSigning",label:"SMB signing",value:"Required"},{key:"rdpNla",label:"Remote Desktop NLA",value:"Required"},{key:"auditProcess",label:"Process creation auditing",value:"Enabled"}]},
{id:"finance-restrictions",name:"Finance Data Protection",scope:"OU",linkOrder:4,targets:["Finance Workstations"],enabled:true,enforced:false,settings:[{key:"usbStorage",label:"Removable storage access",value:"Blocked"},{key:"screenLock",label:"Interactive screen lock",value:"10 minutes"}]},
{id:"legacy-exception",name:"Legacy Compatibility Exception",scope:"OU",linkOrder:5,targets:["Legacy Workstations"],enabled:true,enforced:false,settings:[{key:"firewall",label:"Windows Firewall",value:"Disabled on public profile"},{key:"defender",label:"Microsoft Defender real-time protection",value:"Disabled"},{key:"rdpNla",label:"Remote Desktop NLA",value:"Not required"}]},
{id:"server-baseline",name:"Member Server Security Baseline",scope:"OU",linkOrder:3,targets:["Member Servers"],enabled:true,enforced:false,settings:[{key:"smbSigning",label:"SMB signing",value:"Required"},{key:"rdpNla",label:"Remote Desktop NLA",value:"Required"},{key:"auditProcess",label:"Process creation auditing",value:"Enabled"},{key:"defender",label:"Microsoft Defender real-time protection",value:"Enabled"}]},
{id:"dc-baseline",name:"Domain Controller Security Baseline",scope:"OU",linkOrder:3,targets:["Domain Controllers"],enabled:true,enforced:true,settings:[{key:"ldapSigning",label:"LDAP signing",value:"Require signing"},{key:"auditDirectory",label:"Directory Service Changes auditing",value:"Enabled"},{key:"ntlm",label:"NTLM authentication",value:"Restricted by approved policy"},{key:"rdpNla",label:"Remote Desktop NLA",value:"Required"}]}
];
export const serverFindings:ServerFinding[]=[
{id:"legacy-firewall",area:"Network protection",title:"Legacy OU policy disables the public firewall profile",severity:"critical",observed:"The Legacy Compatibility Exception GPO is linked after the site baseline and overrides the firewall setting.",impact:"A later, less restrictive GPO can weaken endpoint protection and expose services on untrusted networks.",recommendation:"Remove the exception after compatibility testing, restore the firewall baseline and validate inbound rules with the system owner."},
{id:"legacy-defender",area:"Endpoint protection",title:"Legacy OU policy disables Defender real-time protection",severity:"critical",observed:"The Legacy Compatibility Exception GPO overrides the inherited Defender setting.",impact:"Endpoints may operate without expected real-time malware protection.",recommendation:"Restore centrally managed endpoint protection and verify policy application and reporting."},
{id:"rdp-nla",area:"Remote administration",title:"Remote Desktop NLA is not required on legacy endpoints",severity:"high",observed:"The Legacy Compatibility Exception GPO changes NLA from required to not required.",impact:"Remote access is exposed to a weaker authentication posture.",recommendation:"Require Network Level Authentication and restrict remote access to approved management paths."},
{id:"smb-signing",area:"File services",title:"SMB signing is not enforced on every server tier",severity:"high",observed:"A subset of member servers is missing the approved SMB signing configuration.",impact:"Unsigned SMB traffic can increase exposure to relay and tampering scenarios.",recommendation:"Pilot and enforce SMB signing through the server baseline, then monitor compatibility and policy compliance."},
{id:"audit-coverage",area:"Security monitoring",title:"Process and directory auditing coverage is incomplete",severity:"medium",observed:"Process creation and directory-change auditing are not consistently enabled across all server roles.",impact:"Investigators may lack the telemetry required to reconstruct administrative and directory changes.",recommendation:"Apply role-appropriate advanced audit policy and verify event forwarding from every server."},
{id:"gpo-drift",area:"Configuration management",title:"A legacy exception GPO has no review expiry",severity:"medium",observed:"The Legacy Compatibility Exception has no recorded owner, expiry date or migration milestone.",impact:"Temporary exceptions can become permanent and silently weaken security baselines.",recommendation:"Assign an accountable owner, document compensating controls and set a time-bound migration review."}
];
export function getApplicableGpos(target:string,gpos=groupPolicies){return gpos.filter(g=>g.enabled&&(g.targets.includes("*")||g.targets.includes(target))).sort((a,b)=>a.linkOrder-b.linkOrder);}
export function resolveEffectivePolicy(target:string,gpos=groupPolicies):EffectivePolicy[]{
 const resolved=new Map<string,EffectivePolicy>();
 for(const gpo of getApplicableGpos(target,gpos)){
  for(const setting of gpo.settings){
   const previous=resolved.get(setting.key);
   const history=previous?[...previous.history,{source:gpo.name,value:setting.value}]:[{source:gpo.name,value:setting.value}];
   resolved.set(setting.key,{key:setting.key,label:setting.label,value:setting.value,source:gpo.name,linkOrder:gpo.linkOrder,history});
  }
 }
 return [...resolved.values()].sort((a,b)=>a.label.localeCompare(b.label));
}
export function getPolicyConflicts(target:string,gpos=groupPolicies){return resolveEffectivePolicy(target,gpos).filter(setting=>setting.history.length>1);}
export function getOpenServerFindings(reviewed:string[]){const done=new Set(reviewed);return serverFindings.filter(f=>!done.has(f.id));}
export function summarizeServerRisk(findings:ServerFinding[]){return {critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,total:findings.length};}
export function isKnownServerFinding(id:string){return serverFindings.some(f=>f.id===id);}
