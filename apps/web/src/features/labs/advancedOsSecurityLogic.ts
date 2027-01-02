/**
 * Phase 41 advanced OS-security exercises use synthetic host configuration and event fixtures.
 * No shell, process, filesystem, registry, event log, remote host or OS API is accessed.
 */
export type LinuxPrivilegeProfile = { unrestrictedSudo: boolean; nopasswdAdmin: boolean; writablePathInSudoCommand: boolean; staleAccounts: boolean };
export function assessLinuxPrivilege(profile: LinuxPrivilegeProfile) {
  const findings: string[] = [];
  if (profile.unrestrictedSudo) findings.push("Unrestricted sudo rights exceed the minimum administrative task.");
  if (profile.nopasswdAdmin) findings.push("Passwordless administrative commands increase risk if the account is compromised.");
  if (profile.writablePathInSudoCommand) findings.push("A privileged command references a path writable by an unprivileged user.");
  if (profile.staleAccounts) findings.push("Dormant accounts retain access and should be disabled or removed through change control.");
  return { findings, score: 4 - findings.length, status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}

export type LinuxService = { name: string; enabled: boolean; exposed: boolean; required: boolean };
export function reviewLinuxServices(services: LinuxService[]) {
  const findings = services.filter(service => service.enabled && !service.required).map(service => `${service.name}: enabled but not required; disable or restrict after owner validation.`);
  const exposed = services.filter(service => service.exposed && !service.required).map(service => `${service.name}: unnecessary network exposure; restrict its listening interface or firewall scope.`);
  return { findings: [...findings, ...exposed], unnecessaryEnabled: findings.length, unnecessaryExposed: exposed.length };
}

export type SshProfile = { passwordAuthentication: boolean; rootLogin: boolean; permitEmptyPasswords: boolean; allowUsersRestricted: boolean; protocol: number };
export function assessSshConfiguration(profile: SshProfile) {
  const findings: string[] = [];
  if (profile.passwordAuthentication) findings.push("Password authentication is enabled; prefer managed keys or an approved stronger authentication flow.");
  if (profile.rootLogin) findings.push("Direct root login is enabled; use named accounts with controlled privilege elevation.");
  if (profile.permitEmptyPasswords) findings.push("Empty passwords are permitted; explicitly prohibit them.");
  if (!profile.allowUsersRestricted) findings.push("SSH access is not restricted to an approved user set.");
  if (profile.protocol !== 2) findings.push("The SSH protocol setting is not the expected modern protocol value.");
  return { findings, score: 5 - findings.length, status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}

export type OsEvent = { id: string; platform: "linux" | "windows"; severity: "info" | "medium" | "high"; summary: string; expected: string; category: string };
export const osTrainingEvents: OsEvent[] = [
  { id: "LNX-1042", platform: "linux", severity: "high", summary: "Repeated failed SSH logins followed by a successful login for a privileged account.", expected: "Investigate source, account owner, MFA/key evidence and session activity; preserve logs before containment.", category: "authentication" },
  { id: "LNX-1088", platform: "linux", severity: "medium", summary: "A service account executed an unexpected interactive shell.", expected: "Validate the service owner and process lineage; restrict interactive login if not required.", category: "process" },
  { id: "WIN-4625", platform: "windows", severity: "medium", summary: "Several failed sign-in events for a standard user.", expected: "Correlate source, timing and legitimate user activity; distinguish password mistakes from suspicious patterns.", category: "authentication" },
  { id: "WIN-4728", platform: "windows", severity: "high", summary: "A user was added to a privileged security group.", expected: "Verify approved change, actor, target group and ticket; revoke unauthorized membership and preserve evidence.", category: "privilege-change" },
  { id: "WIN-7045", platform: "windows", severity: "high", summary: "A new service was installed outside the approved maintenance window.", expected: "Validate binary path, signer, service account and change record; isolate only under incident procedure.", category: "persistence-review" },
  { id: "WIN-1102", platform: "windows", severity: "info", summary: "The audit log was cleared.", expected: "Treat unexpected log clearing as a high-priority evidence-integrity concern and check forwarding/backup copies.", category: "log-integrity" },
];
export function filterOsEvents(platform: "linux" | "windows", severity?: "info" | "medium" | "high") {
  return osTrainingEvents.filter(event => event.platform === platform && (!severity || event.severity === severity));
}

export type WindowsHardeningProfile = { defenderRealtime: boolean; firewallAllProfiles: boolean; secureBoot: boolean; bitlocker: boolean; powershellLogging: boolean; localAdminUnique: boolean; smb1Disabled: boolean };
export function assessWindowsHardening(profile: WindowsHardeningProfile) {
  const controls: Array<[keyof WindowsHardeningProfile, string]> = [
    ["defenderRealtime", "Real-time endpoint protection is not enabled."],
    ["firewallAllProfiles", "Host firewall is not enabled across all profiles."],
    ["secureBoot", "Secure Boot is not enabled or verified."],
    ["bitlocker", "Full-disk encryption is not enabled or verified."],
    ["powershellLogging", "PowerShell script-block and module logging are not configured."],
    ["localAdminUnique", "Local administrator credentials are not unique and managed."],
    ["smb1Disabled", "Legacy SMBv1 is not disabled."],
  ];
  const findings = controls.filter(([key]) => !profile[key]).map(([,message]) => message);
  return { findings, passed: controls.length - findings.length, total: controls.length, score: Math.round(((controls.length - findings.length) / controls.length) * 100), status: findings.length === 0 ? "HARDENED" : findings.length >= 4 ? "HIGH RISK" : "REVIEW REQUIRED" };
}
