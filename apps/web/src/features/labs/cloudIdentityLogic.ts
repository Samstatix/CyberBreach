export type CloudRole="Global Administrator"|"Security Reader"|"Application Contributor"|"Guest Collaborator"|"Workload Reader"|"Billing Reader";
export type CloudIdentity={id:string;name:string;kind:"human"|"guest"|"service";role:CloudRole;enabled:boolean;mfa:boolean;deviceCompliant:boolean;lastSignIn:string;owner:string};
export type CloudAction="read"|"write"|"admin";
export type AuthMethod="modern"|"legacy"|"workload";
export type SignInRisk="low"|"medium"|"high";
export type CloudAccessRequest={principalId:string;action:CloudAction;resource:string;mfa:boolean;deviceCompliant:boolean;authMethod:AuthMethod;signInRisk:SignInRisk};
export type CloudAccessResult={allowed:boolean;decision:"ALLOW"|"DENY";reasons:string[];principal?:CloudIdentity};
export const cloudIdentities:CloudIdentity[]=[
{id:"u1",name:"claire.ng",kind:"human",role:"Global Administrator",enabled:true,mfa:false,deviceCompliant:true,lastSignIn:"2026-12-02 08:10 UTC",owner:"Cloud Platform Team"},
{id:"u2",name:"james.patel",kind:"human",role:"Security Reader",enabled:true,mfa:true,deviceCompliant:true,lastSignIn:"2026-12-02 08:02 UTC",owner:"Security Operations"},
{id:"u3",name:"nora.khan",kind:"human",role:"Application Contributor",enabled:true,mfa:true,deviceCompliant:false,lastSignIn:"2026-12-02 07:44 UTC",owner:"Application Engineering"},
{id:"u4",name:"guest.vendor",kind:"guest",role:"Guest Collaborator",enabled:true,mfa:false,deviceCompliant:false,lastSignIn:"2026-11-28 13:20 UTC",owner:"External Partner Manager"},
{id:"u5",name:"svc-reporting",kind:"service",role:"Workload Reader",enabled:true,mfa:false,deviceCompliant:true,lastSignIn:"2026-12-02 07:55 UTC",owner:"Data Platform Team"},
{id:"u6",name:"old-admin",kind:"human",role:"Global Administrator",enabled:false,mfa:false,deviceCompliant:false,lastSignIn:"2026-06-05 09:00 UTC",owner:"Unassigned"}
];
const rolePermissions:Record<CloudRole,CloudAction[]>={"Global Administrator":["read","write","admin"],"Security Reader":["read"],"Application Contributor":["read","write"],"Guest Collaborator":["read"],"Workload Reader":["read"],"Billing Reader":["read"]};
export const cloudAuditEvents=[
{id:"ca1",time:"2026-12-02 07:58 UTC",event:"Risky sign-in blocked",actor:"guest.vendor",detail:"Sign-in from an unfamiliar context flagged as high risk.",severity:"high"},
{id:"ca2",time:"2026-12-02 08:04 UTC",event:"Privileged role assignment",actor:"claire.ng",detail:"Global Administrator role assigned to an additional human identity.",severity:"critical"},
{id:"ca3",time:"2026-12-02 08:08 UTC",event:"Guest invitation accepted",actor:"guest.vendor",detail:"External guest account accepted an invitation to the training tenant.",severity:"medium"},
{id:"ca4",time:"2026-12-02 08:13 UTC",event:"Application consent granted",actor:"svc-reporting",detail:"A reporting application received a broad delegated permission request.",severity:"high"},
{id:"ca5",time:"2026-12-02 08:18 UTC",event:"Legacy authentication attempt",actor:"old-admin",detail:"A legacy authentication attempt was denied by tenant policy.",severity:"medium"},
{id:"ca6",time:"2026-12-02 08:25 UTC",event:"Workload credential rotation",actor:"svc-reporting",detail:"A service credential rotation event was recorded by the platform.",severity:"low"}
];
export type CloudFinding={id:string;severity:"critical"|"high"|"medium";title:string;observed:string;impact:string;recommendation:string};
export const cloudFindings:CloudFinding[]=[
{id:"admin-mfa",severity:"critical",title:"Privileged identity is not protected by MFA",observed:"claire.ng holds Global Administrator but the training identity has no MFA registration.",impact:"A stolen password could expose tenant-wide administrative privileges.",recommendation:"Require phishing-resistant MFA for privileged users and use separate day-to-day and administrative identities."},
{id:"dormant-admin",severity:"high",title:"Dormant disabled administrator remains assigned",observed:"old-admin is disabled but retains Global Administrator role and has no assigned owner.",impact:"Stale role assignments complicate governance and may be reactivated without proper review.",recommendation:"Confirm ownership, remove unnecessary role assignments and document the deprovisioning decision."},
{id:"guest-review",severity:"medium",title:"External guest access needs periodic review",observed:"guest.vendor remains enabled with no recorded recent sponsor review.",impact:"Unmanaged guest identities can retain access after a business relationship ends.",recommendation:"Require a sponsor, expiry and periodic access review for external identities."},
{id:"app-consent",severity:"high",title:"Application consent is broader than the reporting task requires",observed:"The training audit record shows a broad delegated permission request for a reporting application.",impact:"Overbroad application permissions increase the impact of application credential compromise.",recommendation:"Review publisher, requested scopes and business owner; grant only the minimum approved permissions."},
{id:"workload-secret",severity:"medium",title:"Workload identity credential rotation needs ownership evidence",observed:"svc-reporting has an assigned owner but no documented credential-expiry review in the training record.",impact:"Unmanaged workload credentials can persist beyond their approved lifecycle.",recommendation:"Prefer managed workload identity or certificate-based authentication where supported and track credential lifecycle."}
];
export function evaluateCloudAccess(request:CloudAccessRequest,identities=cloudIdentities):CloudAccessResult{
 const principal=identities.find(identity=>identity.id===request.principalId);
 const reasons:string[]=[];
 if(!principal)return {allowed:false,decision:"DENY",reasons:["Unknown identity: no principal matches the request."]};
 if(!principal.enabled)reasons.push("The identity is disabled.");
 if(request.authMethod==="legacy")reasons.push("Legacy authentication is blocked by the training tenant policy.");
 if(request.signInRisk==="high")reasons.push("High sign-in risk requires investigation and blocks access.");
 if(principal.kind!=="service"&&principal.role==="Global Administrator"&&!request.mfa)reasons.push("Privileged human identities must satisfy multi-factor authentication.");
 if(request.action==="admin"&&!request.deviceCompliant)reasons.push("Administrative actions require a compliant managed device.");
 if(principal.kind==="guest"&&request.action!=="read")reasons.push("Guest collaborators are limited to read-only access in this training policy.");
 if(!rolePermissions[principal.role].includes(request.action))reasons.push("The assigned role does not grant the requested action.");
 return {allowed:reasons.length===0,decision:reasons.length===0?"ALLOW":"DENY",reasons:reasons.length?reasons:["Identity, authentication context, device posture and role permissions satisfy the training policy."],principal};
}
export function getPrivilegedCloudIdentities(identities=cloudIdentities){return identities.filter(i=>i.enabled&&i.role==="Global Administrator");}
export function summarizeCloudFindings(findings=cloudFindings){return {critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,total:findings.length};}
export function getCloudIdentityRisk(identities=cloudIdentities){return {enabled:identities.filter(i=>i.enabled).length,privileged:getPrivilegedCloudIdentities(identities).length,withoutMfa:identities.filter(i=>i.enabled&&i.kind!=="service"&&!i.mfa).length,guests:identities.filter(i=>i.kind==="guest"&&i.enabled).length};}
export function isKnownCloudIdentity(id:string){return cloudIdentities.some(i=>i.id===id);}
