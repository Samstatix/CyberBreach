export type AccessDecision = "allow" | "step-up" | "deny";
export type RiskLevel = "low" | "medium" | "high";
export type ResourceSensitivity = "standard" | "sensitive" | "critical";
export type IdentityRequest = {
  id: string; principal: string; role: string; resource: string;
  sensitivity: ResourceSensitivity; identityVerified: boolean; mfa: boolean;
  managedDevice: boolean; deviceCompliant: boolean; risk: RiskLevel;
  approvedRole: boolean; networkZone: "corporate" | "remote" | "unknown";
  summary: string;
};
export type AccessEvaluation = {
  decision: AccessDecision; reasons: string[]; requiredControls: string[];
  score: number; policy: string;
};
export type Entitlement = {
  id: string; principal: string; role: string; resource: string;
  privilege: "standard" | "elevated" | "admin"; lastUsedDays: number;
  ownerConfirmed: boolean; mfaEnforced: boolean; businessNeed: boolean;
};
export type EntitlementReview = {
  entitlementId: string; risk: "low" | "medium" | "high";
  findings: string[]; recommendation: string;
};
export type AttackPathNode = { id: string; label: string; kind: "identity" | "resource" | "control"; };
export type AttackPathEdge = { from: string; to: string; label: string; };
export type AttackPath = { id: string; title: string; summary: string; nodes: AttackPathNode[]; edges: AttackPathEdge[]; controls: string[]; };
export const accessRequests: IdentityRequest[] = [
 {id:"ZT-001",principal:"maya.chen@example.invalid",role:"Finance Analyst",resource:"Payroll records",sensitivity:"critical",identityVerified:true,mfa:false,managedDevice:true,deviceCompliant:true,risk:"medium",approvedRole:true,networkZone:"corporate",summary:"A verified employee requests payroll data from a managed workstation, but the session has no fresh MFA assertion."},
 {id:"ZT-002",principal:"svc-reporting-02",role:"Reporting Service",resource:"Finance warehouse",sensitivity:"sensitive",identityVerified:true,mfa:true,managedDevice:false,deviceCompliant:false,risk:"high",approvedRole:false,networkZone:"unknown",summary:"A service identity requests a sensitive data store from an unrecognised workload context with an unapproved role."},
 {id:"ZT-003",principal:"omar.hassan@example.invalid",role:"Security Analyst",resource:"SIEM investigation console",sensitivity:"sensitive",identityVerified:true,mfa:true,managedDevice:true,deviceCompliant:true,risk:"low",approvedRole:true,networkZone:"remote",summary:"An approved analyst uses a compliant managed device and strong authentication from a remote network."},
 {id:"ZT-004",principal:"alex.rivera@example.invalid",role:"Platform Administrator",resource:"Production control plane",sensitivity:"critical",identityVerified:false,mfa:false,managedDevice:false,deviceCompliant:false,risk:"high",approvedRole:true,networkZone:"unknown",summary:"An administrator identity presents an unverified session and high-risk device context to a critical system."},
 {id:"ZT-005",principal:"nina.patel@example.invalid",role:"HR Coordinator",resource:"Employee directory",sensitivity:"standard",identityVerified:true,mfa:true,managedDevice:true,deviceCompliant:false,risk:"medium",approvedRole:true,networkZone:"remote",summary:"A valid HR identity has MFA but the managed endpoint is failing a required security baseline check."}
];
export const entitlements: Entitlement[] = [
 {id:"ENT-001",principal:"jules.morgan@example.invalid",role:"Global Administrator",resource:"Tenant administration",privilege:"admin",lastUsedDays:94,ownerConfirmed:false,mfaEnforced:true,businessNeed:false},
 {id:"ENT-002",principal:"maya.chen@example.invalid",role:"Payroll Reader",resource:"Payroll records",privilege:"elevated",lastUsedDays:4,ownerConfirmed:true,mfaEnforced:true,businessNeed:true},
 {id:"ENT-003",principal:"svc-build-07",role:"Project Contributor",resource:"Build workspace",privilege:"elevated",lastUsedDays:12,ownerConfirmed:false,mfaEnforced:false,businessNeed:true},
 {id:"ENT-004",principal:"omar.hassan@example.invalid",role:"SIEM Analyst",resource:"Security analytics",privilege:"standard",lastUsedDays:2,ownerConfirmed:true,mfaEnforced:true,businessNeed:true},
 {id:"ENT-005",principal:"former.contractor@example.invalid",role:"Storage Administrator",resource:"Shared storage",privilege:"admin",lastUsedDays:181,ownerConfirmed:false,mfaEnforced:false,businessNeed:false}
];
export const attackPaths: AttackPath[] = [
 {id:"PATH-01",title:"Dormant administrator to critical tenant",summary:"A stale privileged entitlement and absent owner confirmation create an avoidable route to tenant-wide control.",nodes:[{id:"n1",label:"Dormant contractor identity",kind:"identity"},{id:"n2",label:"Storage administrator role",kind:"identity"},{id:"n3",label:"Shared storage",kind:"resource"},{id:"n4",label:"Tenant control plane",kind:"resource"},{id:"n5",label:"Quarterly access review",kind:"control"}],edges:[{from:"n1",to:"n2",label:"retains"},{from:"n2",to:"n3",label:"can administer"},{from:"n3",to:"n4",label:"trust relationship"},{from:"n5",to:"n2",label:"should revoke"}],controls:["Disable inactive identities promptly","Require entitlement owner recertification","Separate storage and tenant administration","Alert on privileged role activation"]},
 {id:"PATH-02",title:"Build service identity to production data",summary:"A non-human identity with excessive permissions and no strong workload assurance can cross environment boundaries.",nodes:[{id:"n1",label:"Build service identity",kind:"identity"},{id:"n2",label:"Project contributor role",kind:"identity"},{id:"n3",label:"Build workspace",kind:"resource"},{id:"n4",label:"Production data store",kind:"resource"},{id:"n5",label:"Workload identity policy",kind:"control"}],edges:[{from:"n1",to:"n2",label:"inherits"},{from:"n2",to:"n3",label:"writes"},{from:"n3",to:"n4",label:"deployment trust"},{from:"n5",to:"n1",label:"constrains"}],controls:["Use short-lived workload identity","Scope permissions to one resource","Separate build and production trust","Rotate and inventory service credentials"]}
];
export function evaluateAccessRequest(request: IdentityRequest): AccessEvaluation {
 const reasons: string[] = [];
 const requiredControls: string[] = [];
 if (!request.identityVerified) reasons.push("Identity proof is missing or invalid.");
 if (!request.approvedRole) reasons.push("The requested role is not approved for this resource.");
 if (request.risk === "high") reasons.push("Risk telemetry is high; the session must not receive access.");
 if (!request.managedDevice) reasons.push("The request does not originate from a managed device.");
 if (!request.deviceCompliant) reasons.push("The device does not meet the required security posture.");
 if (!request.mfa) requiredControls.push("Complete phishing-resistant MFA or an approved step-up challenge.");
 if (request.sensitivity === "critical") requiredControls.push("Apply just-in-time approval and record the business justification.");
 if (request.networkZone !== "corporate") requiredControls.push("Evaluate session context continuously; network location alone is not proof of trust.");
 const hardDeny = !request.identityVerified || !request.approvedRole || request.risk === "high" || (request.sensitivity === "critical" && (!request.managedDevice || !request.deviceCompliant));
 const stepUp = !hardDeny && (!request.mfa || !request.deviceCompliant || request.risk === "medium");
 const decision: AccessDecision = hardDeny ? "deny" : stepUp ? "step-up" : "allow";
 if (decision === "allow") reasons.push("Identity, entitlement, device posture and session risk satisfy the training policy.");
 if (decision === "step-up") reasons.push("The request may proceed only after additional assurance requirements are met.");
 if (decision === "deny") requiredControls.unshift("Deny this request and route the exception to the identity security team.");
 const score = Math.max(0, 100 - (request.risk === "high" ? 40 : request.risk === "medium" ? 18 : 0) - (!request.mfa ? 15 : 0) - (!request.deviceCompliant ? 18 : 0) - (!request.approvedRole ? 35 : 0) - (!request.identityVerified ? 45 : 0));
 return {decision,reasons,requiredControls,score,policy:"CB-ZT-01 · Verify explicitly, use least privilege, assume breach"};
}
export function reviewEntitlement(item: Entitlement): EntitlementReview {
 const findings: string[] = [];
 if (item.lastUsedDays >= 90) findings.push("Dormant entitlement: no recorded use for at least 90 days.");
 if (!item.ownerConfirmed) findings.push("No accountable owner has recertified this access.");
 if (!item.mfaEnforced) findings.push("MFA is not enforced for this entitlement.");
 if (!item.businessNeed) findings.push("No current business need is recorded.");
 if (item.privilege === "admin") findings.push("Standing administrator privilege increases blast radius.");
 const high = (item.lastUsedDays >= 90 && !item.ownerConfirmed) || (!item.mfaEnforced && item.privilege === "admin") || (!item.businessNeed && item.privilege !== "standard");
 const medium = !high && findings.length > 0;
 const risk = high ? "high" : medium ? "medium" : "low";
 const recommendation = high ? "Suspend pending owner validation; remove standing privilege where no approved need exists." : medium ? "Obtain owner recertification and remediate the listed control gaps." : "Retain with periodic review and least-privilege monitoring.";
 return {entitlementId:item.id,risk,findings,recommendation};
}
export function buildZeroTrustReport(request: IdentityRequest, evaluation: AccessEvaluation, reviews: EntitlementReview[], analystNotes: string): string {
 const lines = [
 "CYBERBREACH · ZERO TRUST ACCESS REVIEW",
 "TRAINING REPORT — SYNTHETIC DATA ONLY",
 "",
 "ACCESS REQUEST",
 "Principal: "+request.principal,
 "Resource: "+request.resource+" ("+request.sensitivity+")",
 "Decision: "+evaluation.decision.toUpperCase()+" · Assurance score: "+evaluation.score+"/100",
 "Policy: "+evaluation.policy,
 "",
 "DECISION REASONS",
 ...evaluation.reasons.map(x=>"- "+x),
 "",
 "REQUIRED CONTROLS",
 ...(evaluation.requiredControls.length ? evaluation.requiredControls.map(x=>"- "+x) : ["- No additional control required by this training policy."]),
 "",
 "ENTITLEMENT REVIEW",
 ...reviews.map(x=>x.entitlementId+" · "+x.risk.toUpperCase()+" · "+x.recommendation),
 "",
 "ANALYST NOTES",
 analystNotes.trim() || "No analyst notes recorded.",
 "",
 "LIMITATIONS",
 "All identities, resources, telemetry and decisions are fictional. This report does not enforce access, modify an identity provider or certify a real environment."
 ];
 return lines.join("\n");
}
