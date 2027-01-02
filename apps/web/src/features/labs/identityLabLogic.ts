/**
 * Phase 37 identity and directory-security training.
 * All identities, events and policy evaluations are fictional, local fixtures.
 * No directory, domain controller or authentication service is contacted.
 */
export type DirectoryUser = { id: string; name: string; department: string; title: string; groups: string[]; privileged: boolean; enabled: boolean };
export const directoryUsers: DirectoryUser[] = [
  { id: "u-001", name: "Maya Chen", department: "Security", title: "Security Analyst", groups: ["Domain Users", "SOC Analysts"], privileged: false, enabled: true },
  { id: "u-002", name: "Ravi Patel", department: "IT", title: "Systems Administrator", groups: ["Domain Users", "IT Support", "Server Operators"], privileged: false, enabled: true },
  { id: "u-003", name: "Elena Garcia", department: "Finance", title: "Finance Manager", groups: ["Domain Users", "Finance"], privileged: false, enabled: true },
  { id: "u-004", name: "svc-backup", department: "IT", title: "Backup Service Account", groups: ["Domain Users", "Backup Operators"], privileged: true, enabled: true },
  { id: "u-005", name: "Alex Morgan", department: "HR", title: "HR Coordinator", groups: ["Domain Users", "HR"], privileged: false, enabled: false },
];

export type AccessResource = { id: string; label: string; allowedGroups: string[]; classification: "internal" | "confidential" | "restricted" };
export const directoryResources: AccessResource[] = [
  { id: "r-hr", label: "HR employee records", allowedGroups: ["HR"], classification: "confidential" },
  { id: "r-fin", label: "Finance reporting", allowedGroups: ["Finance"], classification: "confidential" },
  { id: "r-soc", label: "Security event console", allowedGroups: ["SOC Analysts", "IT Support"], classification: "restricted" },
  { id: "r-public", label: "Internal knowledge base", allowedGroups: ["Domain Users"], classification: "internal" },
];

export function evaluateDirectoryAccess(userId: string, resourceId: string) {
  const user = directoryUsers.find((item) => item.id === userId);
  const resource = directoryResources.find((item) => item.id === resourceId);
  if (!user || !resource) return { allowed: false, reason: "Unknown user or resource in the training directory." };
  if (!user.enabled) return { allowed: false, reason: "The account is disabled; access must be denied." };
  const allowed = resource.allowedGroups.some((group) => user.groups.includes(group));
  return { allowed, reason: allowed ? "A listed group grants access. Verify that the membership is still required." : "No assigned group grants access. Deny by default and request an approved role change if needed." };
}

export type PasswordPolicy = { minLength: number; requireUpper: boolean; requireLower: boolean; requireNumber: boolean; requireSymbol: boolean; blockCommon: boolean };
const commonPasswords = new Set(["password123", "welcome123", "qwerty123", "cyberbreach"]);
export function assessPasswordPolicy(password: string, policy: PasswordPolicy) {
  const checks = [
    { id: "length", label: `At least ${policy.minLength} characters`, passed: password.length >= policy.minLength },
    { id: "upper", label: "Uppercase character", passed: !policy.requireUpper || /[A-Z]/.test(password) },
    { id: "lower", label: "Lowercase character", passed: !policy.requireLower || /[a-z]/.test(password) },
    { id: "number", label: "Number", passed: !policy.requireNumber || /[0-9]/.test(password) },
    { id: "symbol", label: "Symbol", passed: !policy.requireSymbol || /[^A-Za-z0-9]/.test(password) },
    { id: "common", label: "Not on the local common-password list", passed: !policy.blockCommon || !commonPasswords.has(password.toLowerCase()) },
  ];
  return { checks, passed: checks.filter((item) => item.passed).length, total: checks.length, compliant: checks.every((item) => item.passed) };
}

export type IdentityEvent = { id: string; time: string; actor: string; event: string; source: string; severity: "info" | "medium" | "high"; detail: string };
export const identityEvents: IdentityEvent[] = [
  { id: "E-201", time: "09:02:11", actor: "maya.chen", event: "Successful sign-in", source: "10.20.1.14", severity: "info", detail: "Expected office network and normal business hours." },
  { id: "E-202", time: "09:14:03", actor: "svc-backup", event: "Interactive sign-in", source: "10.20.8.90", severity: "high", detail: "Service account used for an interactive session; validate whether this is expected." },
  { id: "E-203", time: "09:16:42", actor: "svc-backup", event: "Group membership changed", source: "10.20.8.90", severity: "high", detail: "Privileged group membership changed shortly after interactive sign-in." },
  { id: "E-204", time: "09:20:18", actor: "alex.morgan", event: "Failed sign-in", source: "10.20.3.22", severity: "medium", detail: "Account is disabled; repeated attempts should be investigated." },
  { id: "E-205", time: "09:25:50", actor: "maya.chen", event: "Successful sign-in", source: "10.20.1.14", severity: "info", detail: "Expected analyst activity." },
];

export function detectIdentityAnomalies(events: IdentityEvent[]) {
  const findings: Array<{ id: string; severity: "medium" | "high"; title: string; evidence: string; action: string }> = [];
  for (const event of events) {
    if (event.actor.startsWith("svc-") && event.event === "Interactive sign-in") findings.push({
      id: `service-${event.id}`, severity: "high", title: "Service account interactive sign-in",
      evidence: `${event.actor} signed in interactively from ${event.source} at ${event.time}.`,
      action: "Confirm the owner and business need, review related authentication and group-change events, then disable interactive logon for service identities where feasible.",
    });
    if (event.event === "Group membership changed" && event.severity === "high") findings.push({
      id: `group-${event.id}`, severity: "high", title: "Privileged group membership change",
      evidence: `${event.actor}: ${event.detail}`,
      action: "Verify the change ticket and approver, inspect before-and-after membership, and remove unauthorized privilege through the approved process.",
    });
  }
  return findings;
}

export const directoryBaseline = [
  { id: "mfa", label: "MFA required for privileged accounts", enabled: false, recommendation: "Require phishing-resistant MFA for privileged access where supported." },
  { id: "legacy", label: "Legacy authentication protocols restricted", enabled: false, recommendation: "Inventory dependencies, then disable legacy authentication paths that are not required." },
  { id: "service", label: "Service accounts denied interactive logon", enabled: false, recommendation: "Use managed service identities where possible and deny interactive logon." },
  { id: "tiering", label: "Administrative tiers and separate admin identities", enabled: true, recommendation: "Maintain separate standard and administrative identities and isolate high-value systems." },
  { id: "audit", label: "Directory changes centrally audited", enabled: true, recommendation: "Collect and alert on privileged group, policy and identity lifecycle changes." },
];

export function summarizeDirectoryBaseline(controls: Array<{ id: string; label: string; enabled: boolean; recommendation: string }>) {
  const gaps = controls.filter((item) => !item.enabled);
  return { passed: controls.length - gaps.length, gaps: gaps.length, recommendations: gaps.map((item) => item.recommendation) };
}
