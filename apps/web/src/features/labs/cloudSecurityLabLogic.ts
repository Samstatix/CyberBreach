/**
 * Phase 39 cloud/container security exercises use deterministic fictional fixtures.
 * No cloud provider, registry, network endpoint or host operating system is contacted.
 */
export type CloudAction = "storage:read" | "storage:write" | "compute:admin";
export type CloudPrincipal = "analyst" | "developer" | "platform-admin";
export type CloudResource = "reports-bucket" | "app-artifacts" | "production-account";

export function evaluateCloudIam(principal: CloudPrincipal, action: CloudAction, resource: CloudResource, leastPrivilege: boolean) {
  const exactGrants: Record<CloudPrincipal, string[]> = {
    analyst: ["storage:read:reports-bucket"],
    developer: ["storage:read:app-artifacts", "storage:write:app-artifacts"],
    "platform-admin": ["storage:read:reports-bucket", "storage:read:app-artifacts", "storage:write:reports-bucket", "storage:write:app-artifacts", "compute:admin:production-account"],
  };
  const request = `${action}:${resource}`;
  const allowed = leastPrivilege
    ? exactGrants[principal].includes(request)
    : principal !== "analyst" || action === "storage:read";
  return {
    allowed,
    reason: allowed
      ? leastPrivilege ? "An explicit role grant matches this exact action and resource." : "The broad training policy permits this request."
      : "Default deny: no explicit grant permits this action on this resource.",
    risk: !leastPrivilege && allowed && principal !== "platform-admin" ? "The broad policy grants more access than the role requires." : "Review the grant against the learner's documented job responsibilities.",
  };
}

export function assessBucketExposure(controls: { blockPublicAcls: boolean; ignorePublicAcls: boolean; blockPublicPolicy: boolean; restrictPublicBuckets: boolean; publicAcl: boolean; publicPolicy: boolean }) {
  const findings: string[] = [];
  if (!controls.blockPublicAcls || !controls.ignorePublicAcls) findings.push("Public ACL controls are incomplete.");
  if (!controls.blockPublicPolicy || !controls.restrictPublicBuckets) findings.push("Public bucket-policy controls are incomplete.");
  if (controls.publicAcl) findings.push("A public ACL is attached to the training bucket.");
  if (controls.publicPolicy) findings.push("The bucket policy grants anonymous public access.");
  return { exposed: controls.publicAcl || controls.publicPolicy || !controls.blockPublicAcls || !controls.ignorePublicAcls || !controls.blockPublicPolicy || !controls.restrictPublicBuckets, findings };
}

export function evaluateSecurityGroup(source: string, port: number, allowBroadIngress: boolean) {
  const validSource = /^\d{1,3}(?:\.\d{1,3}){3}\/\d{1,2}$/.test(source);
  const broad = source === "0.0.0.0/0" || source === "::/0";
  const knownService = [22, 80, 443, 3389, 5432].includes(port);
  const allowed = validSource && knownService && (allowBroadIngress || !broad);
  return { allowed, broad, message: !validSource ? "Enter a CIDR-formatted training source." : !knownService ? "This port is outside the training policy examples." : broad && !allowBroadIngress ? "Default deny: broad internet ingress is not permitted." : broad ? "Allowed by the deliberately weak training rule; exposure is excessive." : "Allowed from the specified training network." };
}

export function assessContainerBaseline(settings: { runsAsRoot: boolean; usesLatestTag: boolean; privileged: boolean; writableRootFs: boolean; containsSecrets: boolean }) {
  const findings = [
    settings.runsAsRoot && "Container runs as root.",
    settings.usesLatestTag && "Image uses a mutable latest tag.",
    settings.privileged && "Container is configured as privileged.",
    settings.writableRootFs && "Root filesystem is writable.",
    settings.containsSecrets && "A secret is embedded in the image configuration.",
  ].filter((item): item is string => Boolean(item));
  return { findings, score: 5 - findings.length, status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}
