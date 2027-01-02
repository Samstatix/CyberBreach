import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Binary, Bug, Cloud, Code2, Fingerprint, Globe2, KeyRound, Network, ShieldCheck, TerminalSquare, Users, Waypoints, Wifi, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import {
  assessBuffer, decodeBase64, decodeCaesarCipher, forensicEvents,
  summarizeFailedLogins,
} from "./labWorkbenchLogic";
import { checkLabAnswer, getLabHint, guidedLabExercises, type LabExerciseId } from "./guidedLabExercises";
import { assessSessionCookie, escapeHtmlForDisplay, simulateSqlLogin, simulateWebRequest, type WebRequestMode } from "./webSecurityLabLogic";
import { buildInfrastructureReport, evaluateFirewall, inspectTrainingHost, linuxPermissionSamples, summarizeWindowsBaseline, windowsBaseline } from "./infrastructureLabLogic";
import { assessPasswordPolicy, detectIdentityAnomalies, directoryBaseline, directoryResources, directoryUsers, evaluateDirectoryAccess, identityEvents, summarizeDirectoryBaseline } from "./identityLabLogic";
import { evaluateCors, evaluateRateLimit, evaluateUrlFetch, simulateApiRequest, simulateMassAssignment } from "./webApiLabLogic";
import CloudSecurityLab from "./CloudSecurityLab";
import WirelessMobileIotLab from "./WirelessMobileIotLab";
import AdvancedOsSecurityLab from "./AdvancedOsSecurityLab";
import ProfessionalPathwaysLab from "./ProfessionalPathwaysLab";

type LabModule = "web" | "crypto" | "reverse" | "memory" | "forensics" | "osint" | "infrastructure" | "identity" | "webapi" | "cloud" | "wireless" | "advanced-os" | "professional-pathways";
const modules: Array<{ id: LabModule; label: string; icon: typeof Bug; description: string }> = [
  { id: "web", label: "Web security", icon: Bug, description: "Object-level authorization" },
  { id: "crypto", label: "Cryptography", icon: KeyRound, description: "Encoding and classical ciphers" },
  { id: "reverse", label: "Reverse engineering", icon: Binary, description: "Static file inspection" },
  { id: "memory", label: "Binary / Pwn", icon: TerminalSquare, description: "Memory boundaries" },
  { id: "forensics", label: "Forensics", icon: Fingerprint, description: "Log investigation" },
  { id: "osint", label: "OSINT", icon: Globe2, description: "Source verification" },
  { id: "infrastructure", label: "Infrastructure", icon: Network, description: "Network and host hardening" },
  { id: "identity", label: "Identity & AD", icon: Users, description: "Directory and identity security" },
  { id: "webapi", label: "Web & API testing", icon: Waypoints, description: "Authorized application assessment" },
  { id: "cloud", label: "Cloud & containers", icon: Cloud, description: "IAM, storage and workload hardening" },
  { id: "wireless", label: "Wireless, mobile & IoT", icon: Wifi, description: "Wi-Fi, app and device security" },
  { id: "advanced-os", label: "Advanced Linux & Windows", icon: TerminalSquare, description: "Privilege, services, events and hardening" },
  { id: "professional-pathways", label: "Professional pathways 42–47", icon: GraduationCap, description: "Research, SOC, bug bounty and capstone" },
];

function WebSecurityLab() {
  const [tool, setTool] = useState<"request" | "sql" | "session" | "xss">("request");
  const [mode, setMode] = useState<WebRequestMode>("vulnerable");
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/api/invoices/INV-204");
  const [sessionUser, setSessionUser] = useState("maya");
  const [requestSent, setRequestSent] = useState(false);
  const [sqlUser, setSqlUser] = useState("' OR '1'='1");
  const [sqlPassword, setSqlPassword] = useState("anything");
  const [sqlChecked, setSqlChecked] = useState(false);
  const [httpOnly, setHttpOnly] = useState(false);
  const [secure, setSecure] = useState(false);
  const [sameSite, setSameSite] = useState<"Strict" | "Lax" | "None">("None");
  const [xssInput, setXssInput] = useState("<img src=x onerror=alert(1)>");
  const response = requestSent ? simulateWebRequest(method, path, sessionUser, mode) : null;
  const sqlResult = sqlChecked ? simulateSqlLogin(sqlUser, sqlPassword, mode) : null;
  const cookieFindings = assessSessionCookie({ httpOnly, secure, sameSite });
  const tools = [
    { id: "request", label: "HTTP REQUESTS" },
    { id: "sql", label: "SQL INJECTION" },
    { id: "session", label: "SESSIONS & COOKIES" },
    { id: "xss", label: "XSS & OUTPUT" },
  ] as const;
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">WEB SECURITY / CONTROLLED PRACTICE</span><h2>Inspect the request. Understand the weakness. Apply the fix.</h2><p>Explore four fixed-data web security exercises. Every request is handled by local training logic; no live server, database or external target is contacted.</p></div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Web security exercises">
        {tools.map((item) => <button type="button" key={item.id} role="tab" aria-selected={tool === item.id} className={tool === item.id ? "selected" : ""} onClick={() => setTool(item.id)}>{item.label}</button>)}
      </div>
      <div className="workbench-learning compact"><strong>Training mode</strong><div className="workbench-choice-row"><button type="button" className={mode === "vulnerable" ? "selected" : ""} onClick={() => { setMode("vulnerable"); setRequestSent(false); setSqlChecked(false); }}>VULNERABLE EXAMPLE</button><button type="button" className={mode === "secure" ? "selected" : ""} onClick={() => { setMode("secure"); setRequestSent(false); setSqlChecked(false); }}>SECURE IMPLEMENTATION</button></div><p>{mode === "vulnerable" ? "Observe the deliberately weak control in a toy scenario." : "Compare the same input with server-side validation or parameterized handling."}</p></div>
      {tool === "request" && <div className="workbench-grid">
        <div className="workbench-control-card">
          <span className="eyebrow">REQUEST EDITOR / LOCAL API</span>
          <label>HTTP method<select value={method} onChange={event => { setMethod(event.target.value); setRequestSent(false); }}><option>GET</option><option>POST</option></select></label>
          <label>Request path<select value={path} onChange={event => { setPath(event.target.value); setRequestSent(false); }}><option value="/api/profile">/api/profile</option><option value="/api/invoices/INV-101">/api/invoices/INV-101</option><option value="/api/invoices/INV-204">/api/invoices/INV-204</option><option value="/api/invoices/INV-999">/api/invoices/INV-999</option><option value="/admin">/admin (unknown route)</option></select></label>
          <label>Signed-in session<select value={sessionUser} onChange={event => { setSessionUser(event.target.value); setRequestSent(false); }}><option value="maya">maya</option><option value="ravi">ravi</option><option value="">signed out</option></select></label>
          <button className="primary-button" type="button" onClick={() => setRequestSent(true)}>SEND SIMULATED REQUEST <ArrowRight size={14}/></button>
        </div>
        <div className="workbench-result-card"><span className="eyebrow">HTTP RESPONSE</span>{response ? <><strong className={response.status === 200 ? "web-status-ok" : "web-status-error"}>HTTP {response.status} {response.statusText}</strong><pre className="web-security-code">{JSON.stringify(response.body, null, 2)}</pre></> : <div className="workbench-empty"><Code2 size={24}/><p>Choose a route and session, then send the request.</p></div>}</div>
      </div>}
      {tool === "sql" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">LOGIN FORM / TOY QUERY</span><label>Username or test input<input value={sqlUser} onChange={event => { setSqlUser(event.target.value); setSqlChecked(false); }}/></label><label>Password<input value={sqlPassword} onChange={event => { setSqlPassword(event.target.value); setSqlChecked(false); }}/></label><div className="terminal-suggestions"><strong>Try:</strong><button type="button" onClick={() => { setSqlUser("' OR '1'='1"); setSqlChecked(false); }}>Boolean-style test input</button><button type="button" onClick={() => { setSqlUser("maya"); setSqlPassword("training-only-password"); setSqlChecked(false); }}>Valid training account</button></div><button className="primary-button" type="button" onClick={() => setSqlChecked(true)}>TEST LOGIN <ArrowRight size={14}/></button></div>
        <div className="workbench-result-card"><span className="eyebrow">AUTHENTICATION RESULT</span>{sqlResult ? <><strong className={sqlResult.authenticated ? "web-status-error" : "web-status-ok"}>{sqlResult.authenticated ? "AUTHENTICATED" : "LOGIN REJECTED"} · {sqlResult.principal}</strong><p>{sqlResult.explanation}</p><div className="workbench-code-block"><small>SECURE DEVELOPMENT NOTE</small><code>Use parameterized queries; never concatenate untrusted input into SQL.</code></div></> : <div className="workbench-empty"><KeyRound size={24}/><p>Test the same input in vulnerable and secure modes.</p></div>}</div>
      </div>}
      {tool === "session" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">SESSION COOKIE SETTINGS</span><label className="web-security-toggle"><input type="checkbox" checked={httpOnly} onChange={event => setHttpOnly(event.target.checked)}/> HttpOnly <small>Prevent JavaScript access to the cookie</small></label><label className="web-security-toggle"><input type="checkbox" checked={secure} onChange={event => setSecure(event.target.checked)}/> Secure <small>Send the cookie only over HTTPS</small></label><label>SameSite policy<select value={sameSite} onChange={event => setSameSite(event.target.value as "Strict" | "Lax" | "None")}><option>Strict</option><option>Lax</option><option>None</option></select></label></div>
        <div className="workbench-result-card"><span className="eyebrow">CONFIGURATION REVIEW</span>{cookieFindings.map((finding, index) => <p className={finding.startsWith("The selected") ? "web-status-ok" : "web-status-error"} key={index}>{finding}</p>)}<p className="workbench-hint">Cookie flags are only one layer. Also use short-lived sessions, rotate identifiers after authentication and invalidate sessions on logout.</p></div>
      </div>}
      {tool === "xss" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">UNTRUSTED INPUT</span><label>Example user-controlled text<textarea rows={4} value={xssInput} onChange={event => setXssInput(event.target.value)}/></label><p className="workbench-hint">Try HTML-looking text. The preview below deliberately renders it as text, never as executable markup.</p><div className="workbench-code-block"><small>ENCODED FOR HTML TEXT CONTEXT</small><code>{escapeHtmlForDisplay(xssInput)}</code></div></div>
        <div className="workbench-result-card"><span className="eyebrow">SAFE TEXT PREVIEW</span><div className="web-xss-preview">{xssInput || "Your text preview appears here."}</div><p className="workbench-hint">React escapes text children by default. Do not pass untrusted strings to dangerouslySetInnerHTML. Context-appropriate output encoding and a restrictive Content Security Policy provide additional protection.</p></div>
      </div>}
      <div className="workbench-learning"><strong>Key defensive takeaway</strong><p>Enforce object-level authorization on every request, use parameterized database queries, protect session cookies, and render untrusted content as text or encode it for the correct output context.</p></div>
    </div>
  );
}

function InfrastructureSecurityLab() {
  const [tool, setTool] = useState<"network" | "firewall" | "linux" | "windows" | "report">("network");
  const [hostAddress, setHostAddress] = useState("10.20.0.10");
  const [source, setSource] = useState("10.20.0.10");
  const [port, setPort] = useState("5432");
  const [protocol, setProtocol] = useState<"tcp" | "udp">("tcp");
  const [firewallMode, setFirewallMode] = useState<"strict" | "weak">("strict");
  const [windowsChecks, setWindowsChecks] = useState<Record<string, boolean>>(() => Object.fromEntries(windowsBaseline.map(item => [item.id, item.enabled])));
  const host = inspectTrainingHost(hostAddress);
  const rules = firewallMode === "strict"
    ? [{ id: "allow-https", action: "allow" as const, protocol: "tcp" as const, port: 443, source: "any" }, { id: "deny-db", action: "deny" as const, protocol: "tcp" as const, port: 5432, source: "any" }]
    : [{ id: "allow-all-tcp", action: "allow" as const, protocol: "tcp" as const, port: "any" as const, source: "any" }];
  const firewallResult = evaluateFirewall(rules, protocol, Number(port), source);
  const windowsState = windowsBaseline.map(item => ({ ...item, enabled: windowsChecks[item.id] ?? false }));
  const windowsSummary = summarizeWindowsBaseline(windowsState);
  const report = buildInfrastructureReport();
  const tools = [
    { id: "network", label: "NETWORK DISCOVERY" },
    { id: "firewall", label: "FIREWALL RULES" },
    { id: "linux", label: "LINUX PERMISSIONS" },
    { id: "windows", label: "WINDOWS BASELINE" },
    { id: "report", label: "ASSESSMENT REPORT" },
  ] as const;
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">INFRASTRUCTURE SECURITY / DEFENSIVE ASSESSMENT</span><h2>Understand what is exposed. Reduce what is at risk.</h2><p>Investigate a fictional network, evaluate firewall policy, audit Linux permissions and harden a Windows baseline. Everything runs against fixed training evidence inside this page.</p></div>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Simulation only: no packets are sent, no real ports are scanned, and no host operating system is queried. The 10.20.0.0/24 inventory is fictional training data.</span></div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Infrastructure security exercises">
        {tools.map(item => <button type="button" key={item.id} role="tab" aria-selected={tool === item.id} className={tool === item.id ? "selected" : ""} onClick={() => setTool(item.id)}>{item.label}</button>)}
      </div>
      {tool === "network" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">TRAINING INVENTORY</span><label>Choose a known host<select value={hostAddress} onChange={event => setHostAddress(event.target.value)}>{["10.20.0.10","10.20.0.20","10.20.0.30"].map(address => <option key={address} value={address}>{address}</option>)}</select></label><p className="workbench-hint">Select a host to inspect the services already present in the fictional inventory. This is not a live scan.</p><div className="workbench-output"><small>HOSTNAME</small><strong>{host?.hostname ?? "Unknown training host"}</strong></div></div>
        <div className="workbench-result-card"><span className="eyebrow">KNOWN SERVICE INVENTORY</span>{host ? <div className="infra-service-list">{host.services.map(service => <div key={service.port}><strong>{service.port}/tcp</strong><span>{service.service}</span><small>{service.version}</small><span className={`infra-risk-tag ${service.port === 22 || service.port === 3389 || service.port === 5432 ? "warning" : "success"}`}>{service.port === 22 || service.port === 3389 || service.port === 5432 ? "REVIEW ACCESS" : "WEB SERVICE"}</span></div>)}</div> : <p>No host found in the training inventory.</p>}</div>
      </div>}
      {tool === "firewall" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">FIREWALL POLICY TESTER</span><label>Policy preset<select value={firewallMode} onChange={event => setFirewallMode(event.target.value as "strict" | "weak")}><option value="strict">Restricted: allow HTTPS, deny database</option><option value="weak">Weak: allow all TCP</option></select></label><label>Source address<select value={source} onChange={event => setSource(event.target.value)}><option>10.20.0.10</option><option>10.20.0.20</option><option>10.20.0.30</option><option>198.51.100.50</option></select></label><label>Protocol<select value={protocol} onChange={event => setProtocol(event.target.value as "tcp" | "udp")}><option value="tcp">TCP</option><option value="udp">UDP</option></select></label><label>Destination port<select value={port} onChange={event => setPort(event.target.value)}><option value="22">22 · SSH</option><option value="53">53 · DNS</option><option value="80">80 · HTTP</option><option value="443">443 · HTTPS</option><option value="3389">3389 · RDP</option><option value="5432">5432 · PostgreSQL</option></select></label></div>
        <div className="workbench-result-card"><span className="eyebrow">POLICY DECISION</span><strong className={firewallResult.action === "allow" ? "web-status-error" : "web-status-ok"}>{firewallResult.action.toUpperCase()} · {firewallResult.matchedRule}</strong><p>{firewallResult.explanation}</p><div className="workbench-code-block"><small>RULE ORDER</small><code>{rules.map(rule => rule.id + ": " + rule.action.toUpperCase() + " " + rule.protocol + "/" + rule.port).join("\n")}</code></div><p className="workbench-hint">Firewall rules are evaluated in order. A broad allow rule can expose services that should remain private.</p></div>
      </div>}
      {tool === "linux" && <div className="workbench-control-card"><span className="eyebrow">LINUX FILE PERMISSION AUDIT</span><p className="workbench-hint">Review each fictional file's owner, group and octal mode. Identify where excessive read or write access increases risk.</p><div className="infra-permission-list">{linuxPermissionSamples.map(item => <article key={item.path}><div><code>{item.path}</code><strong> {item.mode}</strong><span className={`infra-risk-tag ${item.risk}`}>{item.risk.toUpperCase()}</span></div><small>Owner: {item.owner} · Group: {item.group}</small><p>{item.explanation}</p><p><strong>Remediation:</strong> {item.recommendation}</p></article>)}</div></div>}
      {tool === "windows" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">WINDOWS SECURITY BASELINE</span><p className="workbench-hint">Toggle the controls you have verified as enabled on a fictional workstation. A checked box means the control is in place.</p>{windowsState.map(item => <label className="web-security-toggle" key={item.id}><input type="checkbox" checked={item.enabled} onChange={event => setWindowsChecks(previous => ({ ...previous, [item.id]: event.target.checked }))}/>{item.label}<small>{item.importance.toUpperCase()} PRIORITY · {item.rationale}</small></label>)}</div>
        <div className="workbench-result-card"><span className="eyebrow">BASELINE SCORE</span><div className="workbench-output"><small>CONTROLS VERIFIED</small><strong>{windowsSummary.passed} / {windowsState.length}</strong></div><strong className={windowsSummary.failed === 0 ? "web-status-ok" : "web-status-error"}>{windowsSummary.failed} FINDINGS · {windowsSummary.high} HIGH PRIORITY</strong>{windowsSummary.findings.map(item => <p key={item.id}><strong>{item.label}</strong><br/>{item.remediation}</p>)}</div>
      </div>}
      {tool === "report" && <div className="workbench-control-card"><span className="eyebrow">SAMPLE ASSESSMENT / FICTIONAL EVIDENCE</span><h3>Infrastructure remediation plan</h3><div className="infra-report-metrics"><div><strong>{report.critical}</strong><small>HIGH-RISK PERMISSION ISSUES</small></div><div><strong>{windowsSummary.high}</strong><small>HIGH-PRIORITY WINDOWS GAPS</small></div><div><strong>{windowsSummary.passed}/{windowsState.length}</strong><small>WINDOWS CONTROLS VERIFIED</small></div></div><h3>Recommended actions</h3><ol>{[...report.recommendations,...windowsSummary.findings.map(item => item.remediation)].map((item,index) => <li key={index}>{item}</li>)}</ol><p className="workbench-hint">This is a training summary, not a real security certification or scan report. Validate findings on systems you own or are authorized to assess.</p></div>}
      <div className="workbench-learning"><strong>Professional habit</strong><p>Record the asset, evidence, exposure, business impact, confidence and remediation owner. Prioritize reachable high-impact weaknesses and verify the fix rather than treating a scan result as proof of compromise.</p></div>
    </div>
  );
}

function IdentitySecurityLab() {
  const [tool, setTool] = useState<"directory" | "access" | "password" | "events" | "baseline" | "kerberos">("directory");
  const [userId, setUserId] = useState("u-001");
  const [resourceId, setResourceId] = useState("r-soc");
  const [password, setPassword] = useState("");
  const [policy, setPolicy] = useState({ minLength: 14, requireUpper: true, requireLower: true, requireNumber: true, requireSymbol: true, blockCommon: true });
  const access = evaluateDirectoryAccess(userId, resourceId);
  const passwordResult = assessPasswordPolicy(password, policy);
  const anomalies = detectIdentityAnomalies(identityEvents);
  const baseline = summarizeDirectoryBaseline(directoryBaseline);
  const tools = [
    { id: "directory", label: "DIRECTORY MAP" },
    { id: "access", label: "ACCESS CONTROL" },
    { id: "password", label: "PASSWORD POLICY" },
    { id: "events", label: "IDENTITY DETECTION" },
    { id: "baseline", label: "HARDENING BASELINE" },
    { id: "kerberos", label: "KERBEROS CONCEPTS" },
  ] as const;
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">IDENTITY SECURITY / ACTIVE DIRECTORY FUNDAMENTALS</span><h2>Understand identities. Control privileges. Detect abuse.</h2><p>Explore a fictional company directory, test group-based access, review password controls and investigate identity events. Learn the defensive concepts behind enterprise identity systems.</p></div>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Training simulation only. These identities, events and policies are fictional. No domain controller, directory, Kerberos service or authentication endpoint is contacted. Password checks run locally in memory and are not saved.</span></div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Identity security exercises">{tools.map(item => <button type="button" key={item.id} role="tab" aria-selected={tool === item.id} className={tool === item.id ? "selected" : ""} onClick={() => setTool(item.id)}>{item.label}</button>)}</div>
      {tool === "directory" && <div className="workbench-control-card"><span className="eyebrow">TRAINING DIRECTORY / EXAMPLE CORP</span><p className="workbench-hint">A directory service centralizes identities, groups and access. Organizational units (OUs) help organize objects and delegate administration; groups are commonly used to assign permissions.</p><div className="identity-tree"><div className="identity-tree-root">EXAMPLE.CORP <small>DOMAIN</small></div><div className="identity-tree-branch"><div><strong>OU: Security</strong><small>Maya Chen · SOC Analysts</small></div><div><strong>OU: IT</strong><small>Ravi Patel · IT Support · Server Operators</small></div><div><strong>OU: Finance</strong><small>Elena Garcia · Finance</small></div><div><strong>OU: HR</strong><small>Alex Morgan · HR · Disabled account</small></div><div><strong>OU: Service Accounts</strong><small>svc-backup · Backup Operators</small></div></div></div><div className="infra-permission-list">{directoryUsers.map(user => <article key={user.id}><div><strong>{user.name}</strong><span className={user.enabled ? "infra-risk-tag success" : "infra-risk-tag warning"}>{user.enabled ? "ENABLED" : "DISABLED"}</span>{user.privileged && <span className="infra-risk-tag high">PRIVILEGED</span>}</div><small>{user.title} · {user.department}</small><p>Groups: {user.groups.join(" · ")}</p></article>)}</div></div>}
      {tool === "access" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">ROLE & GROUP ACCESS CHECK</span><label>Training identity<select value={userId} onChange={event => setUserId(event.target.value)}>{directoryUsers.map(user => <option key={user.id} value={user.id}>{user.name}{user.enabled ? "" : " (disabled)"}</option>)}</select></label><label>Protected resource<select value={resourceId} onChange={event => setResourceId(event.target.value)}>{directoryResources.map(resource => <option key={resource.id} value={resource.id}>{resource.label} · {resource.classification}</option>)}</select></label><p className="workbench-hint">Access is granted only when the account is enabled and one of its groups is explicitly authorized for the resource.</p></div><div className="workbench-result-card"><span className="eyebrow">AUTHORIZATION DECISION</span><strong className={access.allowed ? "web-status-ok" : "web-status-error"}>{access.allowed ? "ACCESS GRANTED" : "ACCESS DENIED"}</strong><p>{access.reason}</p><p className="workbench-hint">Apply least privilege, review group membership regularly and remove access when a role changes.</p></div></div>}
      {tool === "password" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">PASSWORD POLICY REVIEW</span><label>Test phrase (local only)<input type="password" autoComplete="off" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter a test phrase"/></label><label>Minimum length<select value={policy.minLength} onChange={event => setPolicy(previous => ({ ...previous, minLength: Number(event.target.value) }))}><option value={12}>12 characters</option><option value={14}>14 characters</option><option value={16}>16 characters</option><option value={20}>20 characters</option></select></label><p className="workbench-hint">This checks a fictional policy in your browser. Never enter a real password. This exercise does not submit or store the input.</p></div><div className="workbench-result-card"><span className="eyebrow">POLICY CHECKLIST</span><strong>{passwordResult.passed} / {passwordResult.total} checks passed</strong>{passwordResult.checks.map(item => <p key={item.id} className={item.passed ? "web-status-ok" : "web-status-error"}>{item.passed ? "✓" : "○"} {item.label}</p>)}<p className="workbench-hint">Long, unique passwords or passphrases and MFA are stronger foundations than relying on complexity rules alone. Block known-compromised passwords and use a password manager.</p></div></div>}
      {tool === "events" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">SYNTHETIC IDENTITY EVENT LOG</span><div className="infra-permission-list">{identityEvents.map(event => <article key={event.id}><div><code>{event.time}</code><strong>{event.actor}</strong><span className={`infra-risk-tag ${event.severity === "high" ? "high" : event.severity}`}>{event.severity.toUpperCase()}</span></div><small>{event.event} · {event.source}</small><p>{event.detail}</p></article>)}</div></div><div className="workbench-result-card"><span className="eyebrow">DETECTION FINDINGS</span><strong>{anomalies.length} high-priority signals</strong>{anomalies.map(item => <article key={item.id} className="identity-finding"><strong>{item.title}</strong><p>{item.evidence}</p><small>RECOMMENDED INVESTIGATION</small><p>{item.action}</p></article>)}</div></div>}
      {tool === "baseline" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">DIRECTORY HARDENING CHECKLIST</span>{directoryBaseline.map(item => <label className="web-security-toggle" key={item.id}><input type="checkbox" checked={item.enabled} readOnly/>{item.label}<small>{item.recommendation}</small></label>)}</div><div className="workbench-result-card"><span className="eyebrow">BASELINE STATUS</span><div className="workbench-output"><small>CONTROLS IN PLACE</small><strong>{baseline.passed} / {directoryBaseline.length}</strong></div><strong className="web-status-error">{baseline.gaps} HARDENING GAPS</strong>{baseline.recommendations.map(item => <p key={item}>{item}</p>)}</div></div>}
      {tool === "kerberos" && <div className="workbench-control-card"><span className="eyebrow">KERBEROS / AUTHENTICATION CONCEPTS</span><h3>How the ticket-based authentication flow works</h3><div className="identity-kerberos-flow"><div><strong>01 · Client</strong><p>The user requests authentication using their domain identity.</p></div><div><strong>02 · Authentication Service (AS)</strong><p>The Key Distribution Center (KDC) verifies the initial identity exchange and issues a Ticket-Granting Ticket (TGT).</p></div><div><strong>03 · Ticket-Granting Service (TGS)</strong><p>The client requests a service ticket for a specific service using the TGT.</p></div><div><strong>04 · Target Service</strong><p>The service validates the ticket and applies its own authorization rules.</p></div></div><h3>Defensive monitoring priorities</h3><ul><li>Investigate unusual authentication patterns and unexpected service-account activity.</li><li>Protect privileged identities and service credentials; prefer managed service accounts where supported.</li><li>Monitor directory changes, ticket-related anomalies and unusual access to sensitive services.</li><li>Keep domain controllers patched, time synchronized and audit policies appropriately configured.</li></ul><p className="workbench-hint">A ticket proves an authentication exchange occurred; it does not automatically grant permission to every resource. Authentication and authorization are separate controls.</p></div>}
      <div className="workbench-learning"><strong>Professional identity-security habit</strong><p>Establish who owns an identity, why it exists, what it can access, how it authenticates, when its privileges changed and how you would detect misuse. Document evidence before recommending containment.</p></div>
    </div>
  );
}

function WebApiPenetrationLab() {
  const [tool, setTool] = useState<"idor" | "mass" | "rate" | "ssrf" | "cors" | "methodology">("idor");
  const [principal, setPrincipal] = useState("user-101");
  const [invoice, setInvoice] = useState("INV-1002");
  const [secure, setSecure] = useState(true);
  const [role, setRole] = useState("admin");
  const [credit, setCredit] = useState("9999");
  const [requests, setRequests] = useState("8");
  const [host, setHost] = useState("169.254.169.254");
  const [origin, setOrigin] = useState("https://evil.training.test");
  const [corsPreset, setCorsPreset] = useState<"strict" | "reflect">("strict");
  const requestResult = simulateApiRequest(`/api/invoices/${invoice}`, principal, secure);
  const massResult = simulateMassAssignment({ displayName: "Taylor Updated", role, creditLimit: Number(credit) }, secure);
  const rateResult = evaluateRateLimit(Number(requests), 5, 60);
  const fetchResult = evaluateUrlFetch(host, secure);
  const corsResult = evaluateCors(origin, corsPreset === "strict" ? ["https://app.training.test"] : [origin]);
  const tabs = [
    { id: "idor", label: "OBJECT ACCESS / IDOR" },
    { id: "mass", label: "MASS ASSIGNMENT" },
    { id: "rate", label: "RATE LIMITING" },
    { id: "ssrf", label: "SSRF DEFENCES" },
    { id: "cors", label: "CORS POLICY" },
    { id: "methodology", label: "TESTING METHOD" },
  ] as const;
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">WEB & API SECURITY / AUTHORIZED ASSESSMENT</span><h2>Test the control. Prove the impact. Recommend the fix.</h2><p>Practice common application and API security assessment patterns against a fictional service. Compare insecure and secure configurations, inspect evidence and learn how to write actionable findings.</p></div>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Closed simulation: only fixed training routes, users and records are evaluated locally. No HTTP requests, internet access, external URL fetches, credential checks or real targets are contacted. Use real testing tools only within written programme scope.</span></div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Web and API security exercises">{tabs.map(item => <button type="button" key={item.id} role="tab" aria-selected={tool === item.id} className={tool === item.id ? "selected" : ""} onClick={() => setTool(item.id)}>{item.label}</button>)}</div>
      {tool === "idor" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">OBJECT-LEVEL AUTHORIZATION TEST</span><label>Authenticated user<select value={principal} onChange={event => setPrincipal(event.target.value)}><option value="guest">Guest / unauthenticated</option><option value="user-101">User 101 · owns INV-1001</option><option value="user-202">User 202 · owns INV-1002</option><option value="support-1">Support operator</option><option value="admin-1">Administrator</option></select></label><label>Requested object<select value={invoice} onChange={event => setInvoice(event.target.value)}><option value="INV-1001">INV-1001 · User 101</option><option value="INV-1002">INV-1002 · User 202</option></select></label><label className="web-security-toggle"><input type="checkbox" checked={secure} onChange={event => setSecure(event.target.checked)}/> Enforce object ownership and role checks<small>Turn off to demonstrate a broken object-level authorization control in this toy API.</small></label></div>
        <div className="workbench-result-card"><span className="eyebrow">SIMULATED API RESPONSE</span><div className="workbench-output"><small>HTTP STATUS</small><strong>{requestResult.status}</strong></div><strong className={requestResult.status === 200 ? "web-status-ok" : "web-status-error"}>{requestResult.status === 200 ? "REQUEST ALLOWED" : "REQUEST BLOCKED"}</strong><pre className="web-security-code">{JSON.stringify({ path: `/api/invoices/${invoice}`, principal, status: requestResult.status, body: requestResult.message }, null, 2)}</pre><p className="workbench-hint">A user being authenticated does not mean they may access every object. Check authorization on every request, using the server-side principal and object relationship.</p></div>
      </div>}
      {tool === "mass" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">PROFILE UPDATE / TOY JSON BODY</span><label>Submitted role<select value={role} onChange={event => setRole(event.target.value)}><option value="user">user</option><option value="admin">admin</option></select></label><label>Submitted credit limit<input type="number" value={credit} onChange={event => setCredit(event.target.value)}/></label><label className="web-security-toggle"><input type="checkbox" checked={secure} onChange={event => setSecure(event.target.checked)}/> Use explicit writable-field allow-list<small>Secure mode accepts only displayName and email; privileged properties remain server-controlled.</small></label><pre className="web-security-code">{JSON.stringify({ displayName: "Taylor Updated", role, creditLimit: Number(credit) }, null, 2)}</pre></div>
        <div className="workbench-result-card"><span className="eyebrow">RESULTING TOY PROFILE</span><pre className="web-security-code">{JSON.stringify(massResult, null, 2)}</pre><strong className={massResult.role === "admin" || massResult.creditLimit !== 100 ? "web-status-error" : "web-status-ok"}>{massResult.role === "admin" || massResult.creditLimit !== 100 ? "UNEXPECTED PRIVILEGED FIELD CHANGE" : "PRIVILEGED FIELDS UNCHANGED"}</strong><p className="workbench-hint">Bind request fields to an explicit DTO/schema. Never mass-bind sensitive properties such as role, account status, ownership or financial limits.</p></div>
      </div>}
      {tool === "rate" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">REQUEST BURST SIMULATOR</span><label>Requests in a 60-second window<input type="number" min="0" max="100" value={requests} onChange={event => setRequests(event.target.value)}/></label><p className="workbench-hint">Training policy: 5 requests per 60 seconds. This is a calculation only; it does not send requests.</p></div><div className="workbench-result-card"><span className="eyebrow">RATE-LIMIT DECISION</span><strong className={rateResult.allowed ? "web-status-ok" : "web-status-error"}>{rateResult.allowed ? "WITHIN LIMIT" : "THROTTLED"}</strong><div className="infra-report-metrics"><div><strong>{rateResult.remaining}</strong><small>REQUESTS REMAINING</small></div><div><strong>{rateResult.retryAfterSeconds}s</strong><small>RETRY AFTER</small></div></div><p>{rateResult.message}</p><p className="workbench-hint">Apply limits by account and sensitive action, return clear 429 responses, use suitable shared storage in distributed deployments and avoid relying only on IP addresses.</p></div></div>}
      {tool === "ssrf" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">SERVER-SIDE FETCH POLICY</span><label>Requested hostname<input value={host} onChange={event => setHost(event.target.value)} placeholder="docs.training.test"/></label><label className="web-security-toggle"><input type="checkbox" checked={secure} onChange={event => setSecure(event.target.checked)}/> Enforce strict host allow-list<small>Strict mode permits only docs.training.test and status.training.test.</small></label><p className="workbench-hint">This checks a string against a toy policy. It does not resolve DNS, follow redirects or fetch any URL.</p></div><div className="workbench-result-card"><span className="eyebrow">FETCH POLICY RESULT</span><strong className={fetchResult.allowed ? "web-status-ok" : "web-status-error"}>{fetchResult.allowed ? "HOST ACCEPTED" : "HOST BLOCKED"}</strong><p>{fetchResult.message}</p><p className="workbench-hint">Production SSRF defences must validate URL scheme and destination IP after DNS resolution, account for IPv4/IPv6 and alternate encodings, block redirects to forbidden destinations, and enforce network egress controls.</p></div></div>}
      {tool === "cors" && <div className="workbench-grid"><div className="workbench-control-card"><span className="eyebrow">CROSS-ORIGIN POLICY</span><label>Origin header<input value={origin} onChange={event => setOrigin(event.target.value)}/></label><label>Server policy<select value={corsPreset} onChange={event => setCorsPreset(event.target.value as "strict" | "reflect")}><option value="strict">Strict exact allow-list</option><option value="reflect">Unsafe reflect-any-origin example</option></select></label><p className="workbench-hint">The unsafe preset is a conceptual anti-pattern: it models reflecting the supplied origin without validation.</p></div><div className="workbench-result-card"><span className="eyebrow">CORS RESPONSE POLICY</span><strong className={corsResult.allowed ? "web-status-ok" : "web-status-error"}>{corsResult.allowed ? "ORIGIN ACCEPTED" : "ORIGIN REJECTED"}</strong><pre className="web-security-code">{`Access-Control-Allow-Origin: ${corsResult.header}`}</pre><p>{corsResult.message}</p><p className="workbench-hint">CORS is a browser-enforced cross-origin sharing policy, not authentication. Never use wildcard or reflected origins with credentialed sensitive APIs.</p></div></div>}
      {tool === "methodology" && <div className="workbench-control-card"><span className="eyebrow">PROFESSIONAL ASSESSMENT WORKFLOW</span><div className="identity-kerberos-flow"><div><strong>01 · Establish authorization and scope</strong><p>Read programme rules, allowed assets, prohibited tests, rate limits, data-handling requirements and reporting channels before touching a target.</p></div><div><strong>02 · Map the application</strong><p>Identify roles, workflows, API routes, object identifiers, trust boundaries and sensitive actions using permitted passive and active methods.</p></div><div><strong>03 · Form a testable hypothesis</strong><p>State the expected control, the possible failure, the test account or role needed, and the smallest safe validation.</p></div><div><strong>04 · Validate with minimal impact</strong><p>Use only accounts and records you control or explicit programme test fixtures. Stop if real personal data or unintended impact appears.</p></div><div><strong>05 · Document reproducible evidence</strong><p>Record prerequisites, sanitized request and response, expected versus actual behavior, impact, scope and confidence.</p></div><div><strong>06 · Recommend and retest</strong><p>Explain the root cause and server-side remediation, then verify the fix within authorization.</p></div></div><h3>Finding report checklist</h3><ul><li>Clear title and affected in-scope asset</li><li>Severity rationale and realistic impact</li><li>Prerequisites and minimal reproduction steps</li><li>Sanitized evidence with secrets and personal data removed</li><li>Root cause, remediation and retest result</li></ul></div>}
      <div className="workbench-learning"><strong>Researcher mindset</strong><p>Don't confuse a suspicious response with a vulnerability. Establish a security boundary, test the control with the least possible impact, prove the difference between expected and actual behavior, and report only what the evidence supports.</p></div>
    </div>
  );
}

function CryptographyLab() {
  const [cipherText, setCipherText] = useState("KHOOR ZRUOG");
  const [shift, setShift] = useState(3);
  const [base64Text, setBase64Text] = useState("Q1lCRVJCUkVBQ0g=");
  const decoded = useMemo(() => decodeCaesarCipher(cipherText, shift), [cipherText, shift]);
  let base64Result = "";
  try { base64Result = decodeBase64(base64Text); } catch { base64Result = ""; }
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">CRYPTOGRAPHY / ENCODING VS ENCRYPTION</span><h2>Decode the message</h2><p>Encoding changes how data is represented. Encryption uses a key to protect confidentiality. These small tools demonstrate the difference.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <span className="eyebrow">TOOL 01 / CAESAR SHIFT</span><label>Ciphertext<input value={cipherText} onChange={(event) => setCipherText(event.target.value)} spellCheck={false}/></label>
          <label>Shift amount <strong>{shift}</strong><input type="range" min="0" max="25" value={shift} onChange={(event) => setShift(Number(event.target.value))}/></label>
          <div className="workbench-output"><small>DECODED TEXT</small><strong>{decoded || "—"}</strong></div>
          <p className="workbench-hint">A Caesar cipher moves each letter by a fixed number of places. It is useful for learning, not for protecting real data.</p>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">TOOL 02 / BASE64</span><label>Encoded text<input value={base64Text} onChange={(event) => setBase64Text(event.target.value)} spellCheck={false}/></label>
          <div className="workbench-output"><small>DECODED TEXT</small><strong>{base64Result || "No valid output"}</strong></div>
          {base64Text && !base64Result && <p className="workbench-error">This is not valid Base64 text.</p>}
          <p className="workbench-hint">Base64 is not encryption. Anyone with the encoded text can decode it without a secret key.</p>
        </div>
      </div>
    </div>
  );
}

const reverseSamples = {
  "license-checker": {
    name: "license-checker.elf", type: "ELF 64-bit LSB executable", architecture: "x86-64", entry: "0x401080",
    hex: "7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00",
    strings: ["Welcome to the training program", "check_license", "license_valid", "Access granted", "Access denied"],
  },
  "network-tool": {
    name: "network-tool.elf", type: "ELF 64-bit LSB PIE executable", architecture: "x86-64", entry: "0x000010a0",
    hex: "7f 45 4c 46 02 01 01 00 03 00 3e 00 01 00 00 00",
    strings: ["Usage: nettool <host>", "connect_to_host", "resolve_hostname", "timeout_seconds", "Connection failed"],
  },
};

function ReverseEngineeringLab() {
  const [sampleId, setSampleId] = useState<keyof typeof reverseSamples>("license-checker");
  const sample = reverseSamples[sampleId];
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">REVERSE ENGINEERING / STATIC INSPECTION</span><h2>Read the clues before running anything</h2><p>Inspect a fictional executable's metadata, hexadecimal header and readable strings. No file is executed or uploaded.</p></div>
      <div className="workbench-control-card">
        <label>Training artifact<select value={sampleId} onChange={(event) => setSampleId(event.target.value as keyof typeof reverseSamples)}><option value="license-checker">license-checker.elf</option><option value="network-tool">network-tool.elf</option></select></label>
        <div className="workbench-metadata-grid"><div><small>FILE TYPE</small><strong>{sample.type}</strong></div><div><small>ARCHITECTURE</small><strong>{sample.architecture}</strong></div><div><small>ENTRY POINT</small><strong>{sample.entry}</strong></div></div>
        <div className="workbench-code-block"><small>HEX HEADER</small><code>{sample.hex}</code></div>
        <div className="workbench-string-list"><small>RECOVERED STRINGS</small>{sample.strings.map((value) => <code key={value}>{value}</code>)}</div>
      </div>
      <div className="workbench-learning"><strong>Investigation question</strong><p>{sampleId === "license-checker" ? "Which recovered string most strongly suggests a license-validation routine? Look for a name that describes a check, then confirm it with other evidence." : "Which recovered string suggests that the program performs a DNS lookup? A function name is a clue, not proof of runtime behaviour."}</p></div>
    </div>
  );
}

function BinaryMemoryLab() {
  const [inputLength, setInputLength] = useState(10);
  const [boundsCheck, setBoundsCheck] = useState(false);
  const assessment = assessBuffer(inputLength, 8, boundsCheck);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">BINARY EXPLOITATION / MEMORY SAFETY</span><h2>See where a buffer ends</h2><p>A buffer has a fixed size. If a program copies more bytes than it reserved, nearby memory may be overwritten. This visualizer uses no real memory or executable.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <label>Input length <strong>{inputLength} bytes</strong><input type="range" min="0" max="16" value={inputLength} onChange={(event) => setInputLength(Number(event.target.value))}/></label>
          <div className="workbench-label">Bounds checking</div>
          <div className="workbench-choice-row"><button type="button" className={!boundsCheck ? "selected" : ""} onClick={() => setBoundsCheck(false)}>DISABLED</button><button type="button" className={boundsCheck ? "selected" : ""} onClick={() => setBoundsCheck(true)}>ENABLED</button></div>
          <div className={`workbench-http-result ${assessment.status === "overflow" ? "warning" : assessment.status === "rejected" ? "success" : ""}`}>
            <strong>{assessment.status === "overflow" ? "BOUNDARY CROSSED" : assessment.status === "rejected" ? "INPUT REJECTED SAFELY" : "INPUT FITS"}</strong>
            <p>{assessment.status === "overflow" ? `${assessment.overwrittenBytes} byte(s) would reach memory outside the buffer.` : assessment.status === "rejected" ? "The program checks the length and rejects the oversized input before copying it." : "The input fits inside the reserved buffer."}</p>
          </div>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">SIMULATED MEMORY MAP</span>
          <div className="memory-map-labels"><span>BUFFER · 8 BYTES</span><span>ADJACENT DATA</span></div>
          <div className="memory-map">
            {Array.from({ length: 12 }, (_, index) => {
              const inBuffer = index < 8;
              const filled = !boundsCheck && index < inputLength;
              return <div key={index} className={`memory-cell ${inBuffer ? "buffer-cell" : "adjacent-cell"} ${filled ? (inBuffer ? "filled" : "overwritten") : ""}`}>{filled ? "XX" : "··"}</div>;
            })}
          </div>
          <p className="workbench-hint">The first eight cells are the buffer. The remaining cells represent nearby data only for teaching; no actual overwrite occurs.</p>
        </div>
      </div>
    </div>
  );
}

function ForensicsLab() {
  const summaries = summarizeFailedLogins(forensicEvents);
  const [selectedIp, setSelectedIp] = useState("all");
  const filtered = selectedIp === "all" ? forensicEvents : forensicEvents.filter((event) => event.sourceIp === selectedIp);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">FORENSICS / LOG INVESTIGATION</span><h2>Build a timeline from authentication logs</h2><p>Filter synthetic host events and identify repeated failed login attempts. The IP addresses are reserved documentation examples.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <label>Filter source IP<select value={selectedIp} onChange={(event) => setSelectedIp(event.target.value)}><option value="all">All sources</option>{summaries.map((item) => <option value={item.sourceIp} key={item.sourceIp}>{item.sourceIp}</option>)}</select></label>
          <div className="workbench-evidence-list"><small>FAILED LOGIN COUNTS</small>{summaries.map((item) => <div key={item.sourceIp}><code>{item.sourceIp}</code><strong>{item.count}</strong></div>)}</div>
          <div className="workbench-learning compact"><strong>Leading failed-login source</strong><p>{summaries[0]?.sourceIp} · {summaries[0]?.count} failed attempts in this sample.</p></div>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">EVENT TIMELINE / {filtered.length} RECORDS</span>
          <div className="forensic-timeline">{filtered.map((event) => <div className="forensic-event" key={event.time + event.sourceIp}><time>{event.time}</time><div><strong>{event.event}</strong><small>{event.sourceIp}</small></div><span className={`event-outcome ${event.outcome}`}>{event.outcome.toUpperCase()}</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

function OsintLab() {
  const [showAnalysis, setShowAnalysis] = useState(false);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">OSINT / SOURCE VERIFICATION</span><h2>Is this really independent evidence?</h2><p>Use this fictional event report to compare an official notice, a repost and an independent municipal record. The goal is to verify a claim without investigating a real person.</p></div>
      <div className="osint-source-grid">
        <article><span className="source-kind primary">PRIMARY SOURCE</span><h3>Harbor Skills Day — Official Notice</h3><p>Published 12 November 2026. The event is scheduled for Pier Nine on 18 November.</p><small>Original organizer announcement</small></article>
        <article><span className="source-kind repost">REPOST</span><h3>Community Calendar Mirror</h3><p>Published 20 November 2026. Repeats the organizer's notice and original event date.</p><small>Copied from the official notice</small></article>
        <article><span className="source-kind independent">INDEPENDENT RECORD</span><h3>Municipal Venue Register</h3><p>Updated 13 November 2026. Lists Pier Nine as reserved for Harbor Skills Day on 18 November.</p><small>Separate municipal record</small></article>
      </div>
      <button className="secondary-button" type="button" onClick={() => setShowAnalysis((value) => !value)}>{showAnalysis ? "HIDE SOURCE ANALYSIS" : "COMPARE THE SOURCES"} <ArrowRight size={14}/></button>
      {showAnalysis && <div className="workbench-learning"><strong>What is independently corroborated?</strong><p>The official organizer notice and municipal venue register support the same venue and date through separate sources. The calendar mirror is a repost, so it is not independent confirmation. Its 20 November publication date is not the event date.</p><p>Record the original URL, access time and confidence level. Do not treat a repeated claim as a second independent source.</p></div>}
    </div>
  );
}

function GuidedExercisePanel({ exerciseId }: { exerciseId: LabExerciseId }) {
  const exercise = guidedLabExercises.find((item) => item.id === exerciseId)!;
  const [answer, setAnswer] = useState("");
  const [hintLevel, setHintLevel] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [savedProgress, setSavedProgress] = useState(false);
  const correct = submitted && checkLabAnswer(exercise, answer);
  return (
    <section className="guided-exercise" aria-labelledby="guided-exercise-title">
      <div className="guided-exercise-heading"><span className="eyebrow">GUIDED PRACTICE / NOT SCORED</span><span>{solved ? "COMPLETED" : "LEARNING EXERCISE"}</span></div>
      <h2 id="guided-exercise-title">{exercise.title}</h2>
      <p>{exercise.objective}</p>
      <label className="guided-exercise-question" htmlFor="guided-exercise-answer">{exercise.question}</label>
      <div className="guided-exercise-answer-row">
        <input id="guided-exercise-answer" value={answer} onChange={(event) => { setAnswer(event.target.value); setSubmitted(false); }} placeholder="Type your answer..." disabled={solved}/>
        <button type="button" onClick={async () => { setSubmitted(true); if (checkLabAnswer(exercise, answer)) { setSolved(true); if (supabase) { const { data: auth } = await supabase.auth.getUser(); if (auth.user) { const { error } = await supabase.rpc("record_cyro_learning_activity", { p_activity_type: "guided_lab_completed", p_activity_id: exercise.id }); setSavedProgress(!error); } } } }} disabled={!answer.trim() || solved}>CHECK</button>
      </div>
      {submitted && <div className={correct ? "guided-exercise-feedback correct" : "guided-exercise-feedback"} role="status">{correct ? "Correct — well done." : "Not quite. Review a hint and try again."}</div>}
      {!solved && <div className="guided-exercise-hints"><button type="button" onClick={() => setHintLevel((level) => Math.min(2, level + 1))} disabled={hintLevel === 3}> {hintLevel === 0 ? "GET A HINT" : "NEXT HINT"} </button>{hintLevel > 0 && <p>{getLabHint(exercise, hintLevel - 1)}</p>}</div>}
      {solved && <div className="guided-exercise-feedback correct" role="status"><strong>Why this matters</strong><p>{exercise.explanation}</p>{savedProgress && <small>Progress saved to your account.</small>}{!savedProgress && <small>Practice complete in this session. Sign in and apply the learning-activity migration to sync progress.</small>}<button type="button" onClick={() => { setAnswer(""); setHintLevel(0); setSubmitted(false); setSolved(false); setSavedProgress(false); }}>TRY AGAIN</button></div>}
    </section>
  );
}

export default function LabWorkbenchPage() {
  const [active, setActive] = useState<LabModule>("web");
  return (
    <section className="section-page workbench-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CYBER LABS / MULTI-DISCIPLINE WORKBENCH</div>
      <h1>Learn by testing ideas.</h1>
      <p className="section-description">Thirteen safe, interactive practice rooms, including six professional learning tracks. Change an input, observe the result and understand the security concept before you take on a harder CTF challenge.</p>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>All evidence and systems here are fictional simulations. No real targets, files, accounts or host commands are used. These practice rooms do not award competitive CTF points.</span></div>
      <div className="workbench-tabs" aria-label="Choose a practice room">
        {modules.map((module) => {
          const Icon = module.icon;
          return <button type="button" key={module.id} className={active === module.id ? "active" : ""} onClick={() => setActive(module.id)} aria-pressed={active === module.id}><Icon size={16}/><span><strong>{module.label}</strong><small>{module.description}</small></span></button>;
        })}
      </div>
      <div className="workbench-stage">
        {active === "web" && <WebSecurityLab/>}
        {active === "crypto" && <CryptographyLab/>}
        {active === "reverse" && <ReverseEngineeringLab/>}
        {active === "memory" && <BinaryMemoryLab/>}
        {active === "forensics" && <ForensicsLab/>}
        {active === "osint" && <OsintLab/>}
        {active === "infrastructure" && <InfrastructureSecurityLab/>}
        {active === "identity" && <IdentitySecurityLab/>}
        {active === "webapi" && <WebApiPenetrationLab/>}
        {active === "cloud" && <CloudSecurityLab/>}
        {active === "wireless" && <WirelessMobileIotLab/>}
        {active === "advanced-os" && <AdvancedOsSecurityLab/>}
        {active === "professional-pathways" && <ProfessionalPathwaysLab/>}
      </div>
      {active !== "infrastructure" && active !== "identity" && active !== "webapi" && active !== "cloud" && active !== "wireless" && active !== "advanced-os" && active !== "professional-pathways" && <GuidedExercisePanel key={active} exerciseId={active}/>}
      <div className="workbench-next-step"><div><span className="eyebrow">MORE INVESTIGATIONS</span><strong>Explore original evidence-based investigations.</strong></div><Link className="secondary-button" to="/labs/original-evidence">OPEN 20 ORIGINAL LABS <ArrowRight size={14}/></Link><Link className="secondary-button" to="/ctf">OPEN CTF ARENA <ArrowRight size={14}/></Link></div>
    </section>
  );
}
