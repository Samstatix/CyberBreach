/**
 * Phase 36 infrastructure labs use a fixed fictional inventory.
 * No packets are sent, no host is scanned, and no local OS is queried.
 */
export type TrainingHost = { address: string; hostname: string; services: Array<{ port: number; protocol: "tcp"; service: string; version: string }> };
export const trainingHosts: TrainingHost[] = [
  { address: "10.20.0.10", hostname: "web-01.training.test", services: [{ port: 22, protocol: "tcp", service: "ssh", version: "OpenSSH 9.3" }, { port: 80, protocol: "tcp", service: "http", version: "nginx 1.24" }, { port: 443, protocol: "tcp", service: "https", version: "nginx 1.24" }] },
  { address: "10.20.0.20", hostname: "db-01.training.test", services: [{ port: 22, protocol: "tcp", service: "ssh", version: "OpenSSH 8.9" }, { port: 5432, protocol: "tcp", service: "postgresql", version: "PostgreSQL 14.9" }] },
  { address: "10.20.0.30", hostname: "admin-01.training.test", services: [{ port: 22, protocol: "tcp", service: "ssh", version: "OpenSSH 9.3" }, { port: 3389, protocol: "tcp", service: "rdp", version: "Remote Desktop" }] },
];

export function inspectTrainingHost(address: string): TrainingHost | null {
  return trainingHosts.find((host) => host.address === address) ?? null;
}

export type FirewallRule = { id: string; action: "allow" | "deny"; protocol: "tcp" | "udp" | "any"; port: number | "any"; source: string };
export type FirewallDecision = { action: "allow" | "deny"; matchedRule: string; explanation: string };
export function evaluateFirewall(rules: FirewallRule[], protocol: "tcp" | "udp", port: number, source: string): FirewallDecision {
  const rule = rules.find((item) =>
    (item.protocol === "any" || item.protocol === protocol) &&
    (item.port === "any" || item.port === port) &&
    (item.source === "any" || item.source === source)
  );
  return rule
    ? { action: rule.action, matchedRule: rule.id, explanation: `First matching rule ${rule.id} decides the packet: ${rule.action.toUpperCase()}.` }
    : { action: "deny", matchedRule: "implicit-deny", explanation: "No rule matched. The default policy denies traffic." };
}

export type PermissionFinding = { path: string; mode: string; owner: string; group: string; risk: "low" | "medium" | "high"; explanation: string; recommendation: string };
export const linuxPermissionSamples: PermissionFinding[] = [
  { path: "/etc/shadow", mode: "640", owner: "root", group: "shadow", risk: "low", explanation: "Only root and the shadow group can read password hashes; ordinary users cannot read the file.", recommendation: "Keep ownership and access restricted; review membership of the shadow group." },
  { path: "/opt/app/config.env", mode: "644", owner: "root", group: "root", risk: "high", explanation: "Every local user can read this configuration file, which may contain application secrets.", recommendation: "Use least privilege, for example root:app with mode 640, and move secrets to a managed secret store." },
  { path: "/usr/local/bin/backup.sh", mode: "777", owner: "root", group: "root", risk: "high", explanation: "Every local user can modify and execute this script. A privileged scheduler could run altered code.", recommendation: "Remove write access for group and others; use a controlled owner and mode such as 750." },
  { path: "/var/log/app.log", mode: "640", owner: "app", group: "adm", risk: "medium", explanation: "Log access is limited, but group membership should be reviewed for sensitive data exposure.", recommendation: "Retain least-privilege read access and avoid recording credentials or tokens." },
];

export type WindowsControl = { id: string; label: string; enabled: boolean; importance: "high" | "medium"; rationale: string; remediation: string };
export const windowsBaseline: WindowsControl[] = [
  { id: "defender", label: "Endpoint protection enabled", enabled: false, importance: "high", rationale: "Without active endpoint protection, common malicious activity may go undetected.", remediation: "Enable and centrally monitor supported endpoint protection." },
  { id: "firewall", label: "Host firewall enabled", enabled: true, importance: "high", rationale: "The host firewall limits unsolicited inbound connections.", remediation: "Enable firewall profiles and review inbound rules." },
  { id: "updates", label: "Automatic security updates", enabled: false, importance: "high", rationale: "Missing security updates leave known vulnerabilities unpatched.", remediation: "Apply supported security updates through managed patching." },
  { id: "mfa", label: "MFA for privileged accounts", enabled: false, importance: "high", rationale: "Passwords alone provide weaker protection for administrative access.", remediation: "Require phishing-resistant MFA for privileged identities where supported." },
  { id: "rdp", label: "RDP restricted to admin network", enabled: true, importance: "medium", rationale: "Restricting remote administration reduces exposure.", remediation: "Keep RDP behind a controlled management network or gateway." },
  { id: "backup", label: "Protected recovery backups", enabled: false, importance: "medium", rationale: "Unprotected or absent backups make recovery from destructive incidents harder.", remediation: "Maintain tested, access-controlled and offline or immutable backups." },
];

export function summarizeWindowsBaseline(controls: WindowsControl[]) {
  const failed = controls.filter((control) => !control.enabled);
  return { passed: controls.length - failed.length, failed: failed.length, high: failed.filter((control) => control.importance === "high").length, findings: failed };
}

export function buildInfrastructureReport() {
  const highPermissionRisks = linuxPermissionSamples.filter((item) => item.risk === "high");
  const windows = summarizeWindowsBaseline(windowsBaseline);
  return {
    critical: highPermissionRisks.length,
    high: windows.high,
    medium: linuxPermissionSamples.filter((item) => item.risk === "medium").length + (windows.failed - windows.high),
    recommendations: [
      ...highPermissionRisks.map((item) => item.recommendation),
      ...windows.findings.map((item) => item.remediation),
    ],
  };
}
