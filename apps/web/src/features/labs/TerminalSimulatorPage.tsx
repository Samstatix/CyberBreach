import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, CircleHelp, Eraser, ShieldCheck, TerminalSquare } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { completeLabTask, syncGuestLabTasks } from "../../lib/labTaskProgress";
import type { LabTaskResult } from "../../lib/labTaskProgress";
import { findSimulatedMatches, getSimulatedDnsAnswer } from "./terminalSimulatorLogic";

type LineKind = "command" | "output" | "error";
type TerminalLine = { id: number; kind: LineKind; text: string };

const initialLines: TerminalLine[] = [
  { id: 1, kind: "output", text: "CYBERBREACH SIMULATED LINUX ENVIRONMENT" },
  { id: 2, kind: "output", text: "Training host: analyst-lab-01 · User: analyst · Kernel: simulated 6.1" },
  { id: 3, kind: "output", text: "This is a browser simulation. Commands do not run on your computer or a real server." },
  { id: 4, kind: "output", text: "Type help to see the available commands." },
];

const helpText = [
  "Available simulated commands:",
  "  help                     Show this command list",
  "  clear                    Clear the terminal display",
  "  whoami                   Show the simulated current user",
  "  pwd                      Print the simulated working directory",
  "  ls [path]                List simulated files",
  "  ls -l [path]            Show simulated file permissions and ownership",
  "  cd [path]                Change the simulated directory",
  "  cat README.md            Read the lab notes",
  "  cat /etc/os-release      Read simulated OS information",
  "  cat /var/log/auth.log    Inspect sample authentication logs",
  "  ip addr                  Show simulated network interfaces",
  "  ip route                 Show the simulated route table",
  "  ss -tuln                 Show simulated listening sockets",
  "  ps                       Show the simulated process list",
  "  top                      Show a fixed training snapshot of process activity",
  "  grep TEXT FILE           Find a literal string in a simulated evidence file",
  "  dig HOSTNAME             Query the simulated training DNS zone",
  "  id                       Show simulated user and group IDs",
  "  groups                   List simulated group memberships",
  "  sudo -l                  Review simulated sudo permissions",
  "  getfacl FILE             Show a fixed training ACL example",
  "  stat FILE                Show simulated file metadata",
  "  systemctl status SERVICE Inspect a training service",
  "  ufw status               Show the training firewall rules",
  "  chmod MODE FILE          Preview a simulated permission change",
  "  chown USER:GROUP FILE    Preview simulated ownership changes",
  "  find /usr -perm -4000   Show fixed SUID inventory evidence",
  "  getcap -r /usr/local/bin Show fixed file-capability evidence",
  "  crontab -l              Show fixed analyst scheduled tasks",
  "  ssh-key-review          Show synthetic authorised-key review notes",
  "  history                  Show commands entered in this session",
  "",
  "Tip: try pwd, ls, then cat README.md.",
];

const filesByDirectory: Record<string, string[]> = {
  "/home/analyst": ["README.md", "notes.txt", "evidence/"],
  "/home/analyst/evidence": ["auth.log", "network-summary.txt"],
  "/var/log": ["auth.log", "syslog", "kern.log", "dns.log", "web-access.log"],
  "/etc": ["hostname", "os-release", "hosts", "ssh/"],
  "/etc/ssh": ["sshd_config"],
  "/tmp": ["README.tmp"],
  "/usr/bin": ["cat", "grep", "ls", "ssh"],
  "/": ["etc/", "home/", "tmp/", "usr/", "var/"],
};

const fileContents: Record<string, string[]> = {
  "README.md": [
    "# Analyst Lab Notes",
    "This simulated host contains sample evidence for beginner Linux practice.",
    "The evidence is fictional and uses documentation-only IP addresses.",
    "Suggested workflow: identify your user, inspect the current directory, then review the authentication log.",
  ],
  "notes.txt": [
    "Investigation note:",
    "- Several failed SSH logins were recorded before a successful login.",
    "- Compare timestamps and source addresses.",
    "- This is a synthetic exercise, not a real incident.",
  ],
  "auth.log": [
    "Nov 27 08:12:04 analyst-lab sshd[410]: Failed password for invalid user admin from 192.0.2.44 port 51221 ssh2",
    "Nov 27 08:12:11 analyst-lab sshd[412]: Failed password for analyst from 192.0.2.44 port 51229 ssh2",
    "Nov 27 08:12:19 analyst-lab sshd[417]: Failed password for analyst from 192.0.2.44 port 51238 ssh2",
    "Nov 27 08:14:02 analyst-lab sshd[431]: Accepted publickey for analyst from 192.0.2.25 port 52001 ssh2",
  ],
  "network-summary.txt": [
    "Interface: eth0",
    "Address: 192.0.2.25/24",
    "Default gateway: 192.0.2.1",
    "Note: 192.0.2.0/24 is reserved for documentation examples.",
  ],
  "/var/log/dns.log": [
    "Nov 28 09:01:12 dnsmasq query[A] portal.training.test from 192.0.2.25",
    "Nov 28 09:01:13 dnsmasq forwarded portal.training.test to 192.0.2.1",
    "Nov 28 09:04:21 dnsmasq query[A] telemetry.training.invalid from 192.0.2.25",
    "Nov 28 09:04:22 dnsmasq reply telemetry.training.invalid is NXDOMAIN",
    "Nov 28 09:04:26 dnsmasq query[A] telemetry.training.invalid from 192.0.2.25",
    "Nov 28 09:04:27 dnsmasq reply telemetry.training.invalid is NXDOMAIN",
    "Nov 28 09:05:02 dnsmasq query[A] telemetry.training.invalid from 192.0.2.25",
    "Nov 28 09:05:03 dnsmasq reply telemetry.training.invalid is NXDOMAIN",
  ],
  "/var/log/web-access.log": [
    "192.0.2.25 - - [28/Nov/2026:09:11:02 +0000] \\\"GET / HTTP/1.1\\\" 200 812",
    "198.51.100.23 - - [28/Nov/2026:09:12:11 +0000] \\\"POST /login HTTP/1.1\\\" 401 128",
    "198.51.100.23 - - [28/Nov/2026:09:12:19 +0000] \\\"POST /login HTTP/1.1\\\" 401 128",
    "198.51.100.23 - - [28/Nov/2026:09:12:28 +0000] \\\"POST /login HTTP/1.1\\\" 401 128",
    "192.0.2.25 - - [28/Nov/2026:09:13:03 +0000] \\\"GET /health HTTP/1.1\\\" 200 22",
  ],
  "sshd_config": [
    "# Simulated OpenSSH server configuration",
    "PermitRootLogin no",
    "PasswordAuthentication no",
    "PubkeyAuthentication yes",
  ],
  "README.tmp": ["Temporary training file. No real files are stored."],
  "/etc/os-release": [
    "NAME=\"CyberBreach Training Linux\"",
    "ID=cyberbreach-lab",
    "VERSION=\"1.0 (simulated)\"",
    "PRETTY_NAME=\"CyberBreach Training Linux 1.0 (simulated)\"",
  ],
};

const labTasks = [
  { id: "linux-auth-source", title: "Trace failed SSH logins", command: "cat /var/log/auth.log", prompt: "Which source IP appears repeatedly in the failed SSH attempts?", placeholder: "Enter the repeated source IP" },
  { id: "linux-listening-ports", title: "Identify listening services", command: "ss -tuln", prompt: "Which TCP ports are listening? Submit the port numbers in ascending order, separated by commas.", placeholder: "Example: 22,80,443" },
  { id: "linux-default-gateway", title: "Find the default gateway", command: "ip route", prompt: "Which IP address is used by the default route as the gateway?", placeholder: "Enter the gateway IP" },
  { id: "linux-current-user", title: "Identify the current user", command: "whoami", prompt: "Which username is returned by the simulated whoami command?", placeholder: "Enter the username" },
  { id: "linux-dns-failures", title: "Investigate repeated DNS failures", command: "grep NXDOMAIN /var/log/dns.log", prompt: "How many NXDOMAIN reply events appear in the DNS log?", placeholder: "Enter the event count" },
  { id: "linux-dns-alias", title: "Resolve a training DNS alias", command: "dig api.training.test", prompt: "Which canonical hostname is returned for api.training.test?", placeholder: "Enter the canonical hostname" },
  { id: "linux-web-failed-logins", title: "Correlate failed web logins", command: "grep 401 /var/log/web-access.log", prompt: "Which source IP appears in all three HTTP 401 login responses?", placeholder: "Enter the source IP" },
];

function normalizePath(currentDirectory: string, requestedPath: string): string {
  const base = requestedPath.startsWith("/") ? [] : currentDirectory.split("/").filter(Boolean);
  for (const segment of requestedPath.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") base.pop();
    else base.push(segment);
  }
  return "/" + base.join("/");
}

/**
 * A deliberately allow-listed shell simulator.
 *
 * User input is parsed as text and matched against known training commands.
 * It is never passed to eval, a process runner, a shell, or a network request.
 */
export default function TerminalSimulatorPage() {
  const [lines, setLines] = useState<TerminalLine[]>(initialLines);
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [workingDirectory, setWorkingDirectory] = useState("/home/analyst");
  const [nextId, setNextId] = useState(5);
  const [findings, setFindings] = useState<Record<string, string>>({});
  const [taskResults, setTaskResults] = useState<Record<string, LabTaskResult>>({});
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const [busyTaskIds, setBusyTaskIds] = useState<string[]>([]);
  const outputRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { progress } = usePlayerProgress(user?.id);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  useEffect(() => {
    void syncGuestLabTasks(user?.id);
  }, [user?.id]);

  function runCommand(rawCommand: string) {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const name = parts[0];
    const args = parts.slice(1);
    const commandLine: TerminalLine = {
      id: nextId,
      kind: "command",
      text: "analyst@lab:" + workingDirectory + "$ " + trimmed,
    };
    setHistory((previous) => [...previous, trimmed]);

    if (name === "clear") {
      setLines([]);
      setNextId((previous) => previous + 1);
      return;
    }

    let output: string[] = [];
    let kind: LineKind = "output";

    if (name === "help") output = helpText;
    else if (name === "whoami") output = ["analyst"];
    else if (name === "pwd") output = [workingDirectory];
    else if (name === "id") output = ["uid=1001(analyst) gid=1001(analyst) groups=1001(analyst),27(sudo-lab)"];
    else if (name === "groups") output = ["analyst sudo-lab"];
    else if (name === "sudo" && args[0] === "-l") output = ["User analyst may run the following commands on analyst-lab-01:", "    (root) /usr/bin/systemctl status *", "    (root) /usr/bin/journalctl -u *"];
    else if (name === "getfacl" && args.length === 1) output = ["# file: " + args[0], "# owner: root", "# group: www-data", "user::rw-", "group::r--", "other::---", "# No additional named ACL entries in this training example."];
    else if (name === "stat" && args.length === 1) output = ["  File: " + args[0], "  Size: 256       Blocks: 8          IO Block: 4096 regular file", "Access: (0640/-rw-r-----)  Uid: ( 0/root)   Gid: ( 33/www-data)", "Modify: 2026-11-28 09:00:00.000000000 +0000"];
    else if (name === "systemctl" && args[0] === "status" && args[1]) output = ["● " + args[1] + ".service - Training " + args[1] + " service", "   Loaded: loaded (/usr/lib/systemd/system/" + args[1] + ".service; enabled)", "   Active: active (running) since Fri 2026-11-28 09:00:00 UTC", "   This is fixed training output. Use the administration lab to simulate service changes."];
    else if (name === "ufw" && args[0] === "status") output = ["Status: active", "To                         Action      From", "--                         ------      ----", "22/tcp                     ALLOW       192.0.2.0/24", "80/tcp                     ALLOW       Anywhere", "23/tcp                     ALLOW       Anywhere", "Use the administration lab to practise firewall remediation."];
    else if (name === "chmod" && args.length === 2) output = ["Training preview: chmod " + args[0] + " " + args[1], "No file permissions were changed. Use the Linux Foundations permission visualiser to explore modes."];
    else if (name === "chown" && args.length === 2) output = ["Training preview: chown " + args[0] + " " + args[1], "No file ownership was changed. Use the Linux Administration lab to practise access reviews."];
    else if (name === "find" && args[0] === "/usr" && args[1] === "-perm" && args[2] === "-4000") output = ["/usr/bin/passwd", "/usr/bin/su", "/usr/local/bin/backup-helper  [REVIEW: unexpected custom SUID file]", "Fixed synthetic inventory. No host filesystem is searched."];
    else if (name === "getcap" && args[0] === "-r" && args[1] === "/usr/local/bin") output = ["/usr/local/bin/diag-agent cap_setuid=ep  [REVIEW: validate business need]", "Fixed synthetic capability inventory. No file capabilities are inspected on your device."];
    else if (name === "crontab" && args[0] === "-l") output = ["# Training user crontab", "15 2 * * * /usr/local/bin/rotate-user-logs", "# System cron definitions are reviewed in the Linux defensive investigation lab."];
    else if (name === "ssh-key-review") output = ["Synthetic evidence: analyst authorized_keys includes an unverified key comment 'temp-access'.", "Correlate key ownership, approval records and auth.log before revocation.", "No real SSH keys or authentication records are accessed."];
    else if (name === "ls") {
      const requestedPath = args.find((argument) => !argument.startsWith("-"));
      const target = requestedPath ? normalizePath(workingDirectory, requestedPath) : workingDirectory;
      const entries = filesByDirectory[target];
      if (!entries) {
        output = ["ls: cannot access '" + (requestedPath ?? target) + "': No such file or directory"];
        kind = "error";
      } else if (args.includes("-l") || args.includes("-la") || args.includes("-al")) {
        output = ["total " + entries.length, ...entries.map((entry) => {
          const directory = entry.endsWith("/");
          const name = entry.replace(/\/$/, "");
          const permissions = directory ? "drwxr-xr-x" : name === "auth.log" || name === "notes.txt" ? "-rw-r-----" : "-rw-r--r--";
          return permissions + " 1 analyst analyst " + (directory ? "4096" : "256") + " Nov 28 09:00 " + entry;
        })];
      } else output = entries;
    } else if (name === "cd") {
      const target = args[0] ? normalizePath(workingDirectory, args[0]) : "/home/analyst";
      if (filesByDirectory[target]) {
        setWorkingDirectory(target);
      } else {
        kind = "error";
        output = ["cd: " + (args[0] ?? "") + ": No such directory in this simulation"];
      }
    } else if (name === "cat") {
      const requested = args.join(" ");
      const target = requested.startsWith("/") ? requested : normalizePath(workingDirectory, requested);
      const baseName = target.split("/").pop() ?? target;
      const fileOutput = fileContents[target] ?? fileContents[baseName];
      if (fileOutput) output = fileOutput;
      else {
        kind = "error";
        output = ["cat: " + (requested || "(missing filename)") + ": No such file in this simulation"];
      }
    } else if (name === "ip" && args[0] === "addr") {
      output = [
        "1: lo: <LOOPBACK,UP> mtu 65536",
        "    inet 127.0.0.1/8 scope host lo",
        "2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500",
        "    inet 192.0.2.25/24 brd 192.0.2.255 scope global eth0",
      ];
    } else if (name === "ip" && args[0] === "route") {
      output = [
        "default via 192.0.2.1 dev eth0",
        "192.0.2.0/24 dev eth0 proto kernel scope link src 192.0.2.25",
      ];
    } else if (name === "ss" && args[0] === "-tuln") {
      output = [
        "Netid State  Local Address:Port",
        "tcp   LISTEN 0.0.0.0:22",
        "tcp   LISTEN 0.0.0.0:80",
        "tcp   LISTEN 0.0.0.0:443",
      ];
    } else if (name === "ps") {
      output = [
        "PID TTY          TIME CMD",
        "  1 ?        00:00:02 systemd",
        "412 ?        00:00:00 sshd",
        "731 pts/0    00:00:00 bash",
        "802 ?        00:00:01 nginx",
        "911 pts/0    00:00:00 log-review",
      ];
    } else if (name === "top") {
      output = [
        "top - 09:20:00 up 12 days,  load average: 0.08, 0.12, 0.10",
        "Tasks: 5 total, 1 running, 4 sleeping",
        "%Cpu(s): 2.1 us, 1.0 sy, 96.9 id",
        "PID USER   %CPU %MEM COMMAND",
        "731 analyst 1.4 2.1 bash",
        "802 www-data 0.7 3.4 nginx",
      ];
    } else if (name === "grep" && args.length >= 2) {
      const pattern = args[0];
      const requested = args.slice(1).join(" ");
      const target = requested.startsWith("/") ? requested : normalizePath(workingDirectory, requested);
      const source = fileContents[target];
      if (!source) {
        kind = "error";
        output = ["grep: " + requested + ": No such file in this simulation"];
      } else {
        const matches = findSimulatedMatches(source, pattern);
        output = matches.length ? matches : [];
        if (!matches.length) output = ["(no matching lines)"];
      }
    } else if (name === "dig" && args.length === 1) {
      output = getSimulatedDnsAnswer(args[0]);
    } else if (name === "history") {
      output = history.length ? history.map((item, index) => " " + (index + 1) + "  " + item) : ["No previous commands."];
    } else {
      kind = "error";
      output = ["bash: " + name + ": command not found in this training simulator. Type 'help' for supported commands."];
    }

    const outputLines = output.map((text, index) => ({
      id: nextId + 1 + index,
      kind,
      text,
    }));
    setLines((previous) => [...previous, commandLine, ...outputLines]);
    setNextId((previous) => previous + output.length + 1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(command);
    setCommand("");
  }

  function useSuggestion(value: string) {
    setCommand(value);
    document.getElementById("simulated-terminal-input")?.focus();
  }

  async function handleLabTaskSubmit(event: FormEvent<HTMLFormElement>, taskId: string) {
    event.preventDefault();
    setBusyTaskIds((previous) => [...previous, taskId]);
    setTaskErrors((previous) => ({ ...previous, [taskId]: "" }));
    try {
      const result = await completeLabTask(taskId, findings[taskId] ?? "", user?.id);
      setTaskResults((previous) => ({ ...previous, [taskId]: result }));
    } catch (error) {
      setTaskErrors((previous) => ({
        ...previous,
        [taskId]: error instanceof Error ? error.message : "The lab task could not be saved.",
      }));
    } finally {
      setBusyTaskIds((previous) => previous.filter((id) => id !== taskId));
    }
  }

  function resetTerminal() {
    setLines(initialLines);
    setHistory([]);
    setWorkingDirectory("/home/analyst");
    setCommand("");
    setFindings({});
    setTaskResults({});
    setTaskErrors({});
    setBusyTaskIds([]);
    setNextId(5);
  }

  return (
    <section className="section-page terminal-lab-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">BROWSER SIMULATION / LINUX FOUNDATIONS</div>
      <h1>Linux practice terminal</h1>
      <p className="section-description">Try basic Linux commands in a safe, simulated environment. The terminal understands a small list of teaching commands; it is not connected to your computer or the internet.</p>

      <div className="terminal-safety-banner"><ShieldCheck size={17}/><p><strong>Safe simulation:</strong> no real shell, file system, host access or network activity is available here.</p></div>

      <div className="terminal-panel">
        <div className="terminal-panel-header">
          <div><span className="terminal-lights"><i/><i/><i/></span><strong><TerminalSquare size={15}/> analyst@cyberbreach-lab</strong></div>
          <button type="button" onClick={resetTerminal}><Eraser size={14}/> RESET</button>
        </div>
        <div className="terminal-output" ref={outputRef} aria-label="Simulated terminal output" aria-live="polite">
          {lines.map((line) => (
            <div className={"terminal-line " + line.kind} key={line.id}>
              {line.kind === "command" ? <ChevronRight size={13}/> : null}
              <span>{line.text}</span>
            </div>
          ))}
          <div className="terminal-current-path"><span>analyst@lab:{workingDirectory}$</span></div>
        </div>
        <form className="terminal-input-row" onSubmit={handleSubmit}>
          <label htmlFor="simulated-terminal-input">analyst@lab:{workingDirectory}$</label>
          <input id="simulated-terminal-input" value={command} onChange={(event) => setCommand(event.target.value)} autoComplete="off" spellCheck={false} placeholder="Type a command, e.g. help" />
          <button type="submit" disabled={!command.trim()}>RUN</button>
        </form>
      </div>

      <div className="terminal-suggestions"><strong>Try a command</strong>{["help", "pwd", "ls", "cat README.md", "cat /var/log/auth.log", "grep NXDOMAIN /var/log/dns.log", "dig api.training.test", "grep 401 /var/log/web-access.log", "ip addr", "ss -tuln", "ls -l", "ps", "top"].map((item) => <button key={item} type="button" onClick={() => useSuggestion(item)}>{item}</button>)}</div>

      <div className="terminal-task-list">
        <div className="terminal-task-list-heading"><div><CircleHelp size={18}/><strong>Linux mini investigations</strong></div><span>{labTasks.length} TASKS · 50 XP EACH</span></div>
        {!user && <p className="account-public-note"><Link to="/account">Sign in or create a free account</Link> to submit findings and earn synchronized XP. The terminal remains available for practice.</p>}
        {labTasks.map((task, index) => {
          const completed = progress.completedLabTaskIds.includes(task.id);
          const inspected = history.some((item) => item === task.command);
          const result = taskResults[task.id];
          const error = taskErrors[task.id];
          const busy = busyTaskIds.includes(task.id);
          return (
            <article className="terminal-task-card" key={task.id}>
              <div><strong>INVESTIGATION {String(index + 1).padStart(2, "0")} · {task.title}</strong><span className="terminal-task-reward">+50 XP</span></div>
              <p>{task.prompt}</p>
              <small>INSPECT EVIDENCE: <code>{task.command}</code></small>
              {completed ? (
                <p className="lab-task-result correct">Investigation complete. Your 50 XP reward has been recorded.</p>
              ) : (
                <>
                  <form className="lab-task-answer-form" onSubmit={(event) => void handleLabTaskSubmit(event, task.id)}>
                    <input aria-label={task.title + " answer"} value={findings[task.id] ?? ""} onChange={(event) => setFindings((previous) => ({ ...previous, [task.id]: event.target.value }))} placeholder={task.placeholder}/>
                    <button type="submit" disabled={!user || !inspected || !(findings[task.id] ?? "").trim() || busy}>{busy ? "CHECKING…" : "SUBMIT"}</button>
                  </form>
                  <p className="lab-task-result">{!user ? "Sign in to submit your finding. Evidence commands remain available in guest mode." : !inspected ? "Run the evidence command above to unlock this answer field." : "Submit your finding to complete this task and earn 50 XP."}</p>
                  {result && <p className={"lab-task-result " + (result.correct ? "correct" : "incorrect")}>{result.message}{result.xp_awarded > 0 ? " +" + result.xp_awarded + " XP." : ""}</p>}
                  {error && <p className="lab-task-result incorrect">{error}</p>}
                </>
              )}
            </article>
          );
        })}
      </div>
      <p className="practice-only-note">All output is synthetic training data. The address range 192.0.2.0/24 is reserved for documentation examples.</p>
    </section>
  );
}
