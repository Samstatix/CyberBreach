import { getPublishedChallenges } from "../ctf/challengeCatalog";

export type SkillNode = {
  id: string;
  title: string;
  kind: "lesson" | "challenge" | "mission" | "lab" | "practice";
  reference: string;
};

export type SkillTree = {
  id: string;
  title: string;
  description: string;
  accent: string;
  nodes: SkillNode[];
};

function lessons(items: Array<[string, string]>): SkillNode[] {
  return items.map(([reference, title]) => ({
    id: "lesson:" + reference,
    title,
    kind: "lesson",
    reference,
  }));
}

function missions(items: Array<[string, string]>): SkillNode[] {
  return items.map(([reference, title]) => ({
    id: "mission:" + reference,
    title,
    kind: "mission",
    reference,
  }));
}

function labTasks(items: Array<[string, string]>): SkillNode[] {
  return items.map(([reference, title]) => ({
    id: "lab:" + reference,
    title,
    kind: "lab",
    reference,
  }));
}

function practiceRooms(items: Array<[string, string]>): SkillNode[] {
  return items.map(([reference, title]) => ({
    id: "practice:" + reference,
    title,
    kind: "practice",
    reference,
  }));
}

function challenges(category: string): SkillNode[] {
  return getPublishedChallenges()
    .filter((challenge) => challenge.category === category)
    .map((challenge) => ({
      id: "challenge:" + challenge.slug,
      title: challenge.title,
      kind: "challenge" as const,
      reference: challenge.slug,
    }));
}

export const skillTrees: SkillTree[] = [
  {
    id: "core-security",
    title: "Security Foundations",
    description: "Build the mental models used across every security discipline.",
    accent: "FOUNDATION",
    nodes: lessons([
      ["security-goals", "What are we protecting?"],
      ["threats-vulnerabilities-risk", "Threats, vulnerabilities and risk"],
      ["defense-in-depth", "Defense in depth and least privilege"],
    ]),
  },
  {
    id: "web-security",
    title: "Web Security",
    description: "Understand web requests, sessions and access-control failures.",
    accent: "APPLICATION",
    nodes: [
      ...lessons([
        ["web-request-response", "How a website talks"],
        ["web-cookies-sessions", "Cookies and sessions"],
        ["web-object-authorization", "Who is allowed to see this?"],
        ["ctf-web-request-triage", "Read a web request like an analyst"],
        ["ctf-web-authorization-matrix", "Build a simple authorization matrix"],
      ]),
      ...challenges("web-exploitation"),
    ],
  },
  {
    id: "networking",
    title: "Networking",
    description: "Learn how devices address one another and exchange information.",
    accent: "INFRASTRUCTURE",
    nodes: [
      ...lessons([
        ["ip-ports-protocols", "IP addresses, ports and protocols"],
        ["dns-and-http", "DNS and HTTP: opening a website"],
      ]),
      ...challenges("network-protocol-analysis"),
    ],
  },
  {
    id: "cloud-container-devsecops",
    title: "Cloud, Containers and DevSecOps",
    description: "Assess cloud identity, workload isolation and software delivery controls.",
    accent: "CLOUD SECURITY",
    nodes: challenges("cloud-container-devsecops"),
  },
  {
    id: "ics-iot-security",
    title: "ICS, IoT and Embedded Security",
    description: "Investigate industrial protocols, device boundaries and embedded evidence safely.",
    accent: "OT AND EMBEDDED",
    nodes: challenges("ics-iot-security"),
  },
  {
    id: "linux-systems",
    title: "Linux and Systems",
    description: "Build confidence with filesystems, users and permissions.",
    accent: "SYSTEMS",
    nodes: [
      ...lessons([
        ["linux-filesystem", "Files, folders and navigation"],
        ["linux-permissions", "Users and file permissions"],
      ]),
      ...labTasks([
        ["linux-auth-source", "SSH authentication log investigation"],
        ["linux-listening-ports", "Identify listening network services"],
        ["linux-default-gateway", "Find the default network gateway"],
        ["linux-current-user", "Identify the current Linux user"],
      ]),
    ],
  },
  {
    id: "cryptography",
    title: "Cryptography",
    description: "Distinguish encoding, hashing and public-key cryptography.",
    accent: "MATHEMATICS",
    nodes: [
      ...lessons([
        ["crypto-encoding-encryption", "Encoding is not encryption"],
        ["crypto-hash-integrity", "Hashes and integrity"],
        ["crypto-public-key", "Public and private keys"],
        ["ctf-crypto-bytes-and-encodings", "Bytes, hexadecimal and Base64"],
        ["ctf-crypto-hash-integrity", "Verify a file with a cryptographic hash"],
      ]),
      ...challenges("cryptography"),
    ],
  },
  {
    id: "digital-forensics",
    title: "Digital Forensics",
    description: "Preserve evidence, build timelines and inspect network artifacts.",
    accent: "INVESTIGATION",
    nodes: [
      ...lessons([
        ["forensics-evidence-preservation", "Preserve before you investigate"],
        ["forensics-log-timeline", "Build a timeline from logs"],
        ["forensics-packet-basics", "Read a network packet"],
        ["ctf-forensics-time-normalization", "Build a reliable event timeline"],
        ["ctf-forensics-chain-of-custody", "Protect evidence integrity"],
      ]),
      ...challenges("forensics"),
    ],
  },
  {
    id: "ai-security",
    title: "AI Security",
    description: "Explore prompt injection, tool permissions and retrieval risks.",
    accent: "EMERGING",
    nodes: [
      ...lessons([
        ["ai-prompt-injection", "Prompt injection in plain language"],
        ["ai-tool-permissions", "Give AI tools only what they need"],
        ["ai-retrieval-data-protection", "Protect data in retrieval systems"],
      ]),
      ...challenges("ai-llm-security"),
    ],
  },
  {
    id: "reverse-engineering",
    title: "Reverse Engineering",
    description: "Read program artifacts and reason about transformations.",
    accent: "LOW LEVEL",
    nodes: [
      ...lessons([
        ["reverse-static-inspection", "Read a program without running it"],
        ["reverse-control-flow", "Follow the program's decisions"],
        ["re-elf-pe-anatomy", "Executable anatomy: ELF and PE"],
        ["re-static-analysis-control-flow", "Static analysis and control-flow reasoning"],
        ["re-patch-root-cause", "Patch comparison and root-cause analysis"],
        ["ctf-re-file-identification", "Identify a file before analysing it"],
        ["ctf-re-control-flow-tracing", "Trace a simple program branch"],
      ]),
      ...challenges("reverse-engineering"),
    ],
  },
  {
    id: "binary-exploitation",
    title: "Binary Exploitation",
    description: "Understand memory layout, stack frames and object lifetimes.",
    accent: "LOW LEVEL",
    nodes: [
      ...lessons([
        ["pwn-memory-layout", "How a program uses memory"],
        ["pwn-memory-protections", "Why memory protections matter"],
        ["ctf-pwn-buffer-boundaries", "Understand buffer boundaries"],
        ["ctf-pwn-mitigation-basics", "Map common memory protections"],
      ]),
      ...challenges("binary-exploitation"),
    ],
  },
  {
    id: "osint",
    title: "OSINT and Intelligence",
    description: "Correlate evidence carefully while respecting privacy and scope.",
    accent: "INTELLIGENCE",
    nodes: [
      ...lessons([
        ["osint-scope-and-ethics", "Start with a safe research scope"],
        ["osint-source-verification", "Verify before you believe"],
        ["ctf-osint-source-provenance", "Check source provenance"],
        ["ctf-osint-metadata-limits", "Understand the limits of file metadata"],
      ]),
      ...challenges("osint-misc"),
    ],
  },
  {
    id: "incident-response",
    title: "Incident Response",
    description: "Practice evidence preservation, scoped containment and accountable response decisions.",
    accent: "OPERATIONS",
    nodes: missions([
      ["auth-burst", "Unusual account activity"],
      ["dns-burst", "Unexpected outbound DNS"],
      ["priv-change", "Unexpected privileged change"],
    ]),
  },
  {
    id: "security-assessment",
    title: "Security Assessment Methodology",
    description: "Plan authorized assessments, validate evidence and communicate remediation responsibly.",
    accent: "PROFESSIONAL PRACTICE",
    nodes: lessons([
      ["assessment-authorization-scope", "Permission, scope and rules of engagement"],
      ["assessment-planning-threat-model", "Understand the system before testing"],
      ["assessment-reconnaissance", "Reconnaissance and attack-surface mapping"],
      ["assessment-validation-evidence", "Validate findings and preserve evidence"],
      ["assessment-reporting-remediation", "Report risk and verify remediation"],
      ["assessment-ethics-responsible-disclosure", "Ethics, disclosure and professional judgment"],
    ]),
  },
  {
    id: "security-automation",
    title: "Python Security Automation",
    description: "Use beginner-friendly Python to process synthetic security data and create reproducible analysis.",
    accent: "PROGRAMMING",
    nodes: lessons([
      ["python-values-and-control-flow", "Values, variables and decisions"],
      ["python-files-and-safe-input", "Read files and validate input"],
      ["python-parse-security-logs", "Parse logs and summarize events"],
      ["python-regular-expressions-and-reporting", "Patterns, summaries and clear output"],
    ]),
  },
  
    {
      id: "malware-intelligence",
      title: "Malware Analysis and Threat Intelligence",
      description: "Triage suspicious artefacts safely, correlate behaviour and assess intelligence confidence.",
      accent: "DEFENSIVE RESEARCH",
      nodes: lessons([
        ["malware-safe-triage", "Safe triage and evidence preservation"],
        ["malware-behaviour-indicators", "Behaviour indicators and persistence"],
        ["malware-threat-intelligence-confidence", "Threat intelligence and confidence"],
      ]),
    },
    {
      id: "soc-siem",
      title: "SOC and SIEM Operations",
      description: "Collect telemetry, investigate alerts and engineer reliable detections.",
      accent: "SECURITY OPERATIONS",
      nodes: lessons([
        ["soc-telemetry-foundations", "Telemetry: what your systems can tell you"],
        ["soc-alert-correlation", "Alert triage and event correlation"],
        ["soc-detection-engineering", "Detection engineering and tuning"],
      ]),
    },
    {
      id: "professional-bug-bounty",
      title: "Professional Bug Bounty",
      description: "Work within written scope, validate safely and communicate actionable findings.",
      accent: "AUTHORISED ASSESSMENT",
      nodes: lessons([
        ["bb-scope-rules-of-engagement", "Scope, permission and rules of engagement"],
        ["bb-safe-validation-impact", "Safe validation and impact assessment"],
        ["bb-professional-reporting", "Write a high-quality vulnerability report"],
      ]),
    },
    {
      id: "purple-team",
      title: "Red, Blue and Purple Team Operations",
      description: "Plan controlled emulation, map behaviour to telemetry and retest defensive improvements.",
      accent: "DEFENSIVE VALIDATION",
      nodes: lessons([
        ["purple-rules-of-engagement", "Rules of engagement and safe emulation"],
        ["purple-telemetry-detection-mapping", "Map behaviour to defensive telemetry"],
        ["purple-retest-improvement", "Retest, measure and improve"],
      ]),
    },
    {
      id: "professional-capstone",
      title: "Professional Cybersecurity Capstone",
      description: "Integrate scope, evidence, analysis, remediation and communication in a fictional organisation scenario.",
      accent: "FINAL INTEGRATION",
      nodes: lessons([
        ["capstone-engagement-planning", "Plan the engagement"],
        ["capstone-investigation-evidence", "Investigate and preserve evidence"],
        ["capstone-professional-report", "Deliver the professional report"],
      ]),
    },
  {
    id: "guided-practice",
    title: "Guided Practice Rooms",
    description: "Apply Academy concepts through safe, fictional investigations before attempting independent CTF challenges.",
    accent: "HANDS-ON PRACTICE",
    nodes: practiceRooms([
      ["linux", "Linux Access Review"],
      ["network", "Network Service Exposure"],
      ["web", "Web API Authorization"],
      ["soc", "SOC Alert Correlation"],
      ["forensics", "Digital Forensics Timeline"],
      ["python", "Python Log Triage"],
      ["cloud", "Cloud Access Review"],
      ["identity", "Directory Trust Review"],
      ["supply-chain", "Pipeline Trust Review"],
      ["wireless-iot", "Connected Device Review"],
      ["malware", "Safe Malware Triage"],
      ["incident-response", "Incident Containment"],
      ["crypto", "Cryptography Warm-up"],
      ["reverse", "Reverse Engineering Warm-up"],
      ["pwn", "Memory Safety Warm-up"],
      ["osint", "Source Verification Warm-up"],
    ]),
  }
  ];
