/**
 * Phases 42–47 professional pathways use synthetic evidence only.
 * No binaries are executed, malware is handled, targets are scanned or external services contacted.
 */
export type TrackId = "reverse" | "malware" | "soc" | "bugbounty" | "purple" | "capstone";
type ProfessionalScenario = { title: string; brief: string; question: string; options: string[]; answer: string; explanation: string; objective: string; lessons: string[] };
export const professionalScenarios: Record<TrackId, ProfessionalScenario> = {
  reverse: {
    title: "Binary triage and patch reasoning",
    brief: "A fictional PE application changes its input parser between two releases. The new build adds a bounds check before copying user-controlled data.",
    question: "What is the strongest next step for a vulnerability researcher?",
    options: ["Run the unknown binary on a production workstation", "Compare control flow and data validation in an isolated, authorized lab", "Assume the patch proves the entire application is secure", "Publish an exploit before validating impact"],
    answer: "Compare control flow and data validation in an isolated, authorized lab",
    explanation: "Use static inspection first, compare the changed code path, then validate the root cause with a harmless controlled test in a disposable lab. Do not execute unknown binaries on production systems.",
    objective: "Explain ELF/PE structure, static versus dynamic analysis, control flow, memory safety and patch-diff reasoning.",
    lessons: ["Executable anatomy: ELF/PE headers, sections, imports, symbols and architecture", "Static reasoning: strings, control flow, call graphs and data validation", "Patch research: compare versions, isolate root cause and document safe reproduction"]
  },
  malware: {
    title: "Malware triage from synthetic indicators",
    brief: "An endpoint alert reports an unsigned executable, an unusual persistence entry and an outbound connection to a newly observed domain. No sample is provided.",
    question: "What should the analyst do first?",
    options: ["Execute the file on a normal workstation", "Preserve alert context and hashes, isolate according to policy, and analyse metadata in a controlled sandbox", "Delete all logs to remove the alert", "Visit the domain from a personal device"],
    answer: "Preserve alert context and hashes, isolate according to policy, and analyse metadata in a controlled sandbox",
    explanation: "Preserve evidence and chain of custody, follow containment policy, enrich indicators and use an isolated sandbox. Never run an unknown sample on a normal endpoint.",
    objective: "Triage indicators of compromise, persistence clues, file metadata, sandbox reports and threat-intelligence confidence.",
    lessons: ["Triage safely: hashes, metadata, signer status and chain of custody", "Behaviour analysis: persistence, process trees, network indicators and sandbox reports", "Threat intelligence: IOC confidence, enrichment, ATT&CK mapping and containment"]
  },
  soc: {
    title: "SOC alert correlation",
    brief: "A synthetic timeline shows repeated failed logins, a successful sign-in from a new location and a privileged group change minutes later.",
    question: "Which assessment is most defensible?",
    options: ["Treat every failed login as confirmed compromise", "Correlate identity, device, source and privilege-change evidence; verify the change owner and escalate if unauthorised", "Close the alert because a successful login occurred", "Disable all accounts in the organisation"],
    answer: "Correlate identity, device, source and privilege-change evidence; verify the change owner and escalate if unauthorised",
    explanation: "Correlation and context reduce false positives. Validate the actor, target, device, timing and change approval, preserve evidence and follow incident severity procedures.",
    objective: "Build detection logic, triage alerts, correlate telemetry, manage false positives and document incident response.",
    lessons: ["Telemetry foundations: identity, endpoint, network, DNS and cloud events", "Detection engineering: hypotheses, correlation, severity and false-positive tuning", "Incident handling: timeline, escalation, evidence preservation and response playbooks"]
  },
  bugbounty: {
    title: "Bug bounty scope and validation",
    brief: "A programme lists app.example.test and excludes its payment processor and all denial-of-service testing. A researcher discovers a possible access-control issue on the listed app.",
    question: "What is the correct next action?",
    options: ["Test the payment processor because it is linked", "Validate only with test accounts and minimal non-destructive evidence inside the listed scope", "Dump all customer records to prove impact", "Continue testing after the programme closes"],
    answer: "Validate only with test accounts and minimal non-destructive evidence inside the listed scope",
    explanation: "Read current scope and rules, use owned test accounts, minimise data access, avoid prohibited actions and submit a reproducible report with impact and remediation.",
    objective: "Interpret scope, validate vulnerabilities safely, assess impact, write high-quality reports and follow responsible disclosure.",
    lessons: ["Programme rules: asset scope, exclusions, safe harbour and test accounts", "Validation: minimal proof, impact reasoning, reproducibility and data minimisation", "Reporting: clear title, steps, evidence, severity rationale and remediation"]
  },
  purple: {
    title: "Purple-team detection validation",
    brief: "A tabletop exercise simulates an approved account discovery technique. The blue team has endpoint and identity telemetry but no alert for the activity.",
    question: "What is the best collaborative outcome?",
    options: ["Run the technique against an unrelated public target", "Document the approved simulation, identify telemetry gaps, create a detection, and retest safely", "Disable endpoint logging to reduce noise", "Declare the environment compromised without evidence"],
    answer: "Document the approved simulation, identify telemetry gaps, create a detection, and retest safely",
    explanation: "Purple teaming connects controlled adversary emulation with measurable defensive improvements. Record scope, expected telemetry, detection logic, outcome and retest evidence.",
    objective: "Map emulation to detections, improve telemetry, tune alerting and measure defensive coverage.",
    lessons: ["Rules of engagement: authorised scope, objectives, safety controls and rollback", "Detection mapping: expected telemetry, analytic logic and coverage gaps", "Collaborative retest: tune detections, measure outcomes and record lessons"]
  },
  capstone: {
    title: "Integrated professional capstone",
    brief: "A fictional organisation reports suspicious privileged activity, an exposed development service and an unpatched application component. You have a limited assessment window.",
    question: "Which approach demonstrates professional judgement?",
    options: ["Exploit every issue immediately", "Confirm authorisation and scope, prioritise risk, preserve evidence, validate minimally, coordinate containment and deliver a remediation report", "Ignore the business owner and change production settings", "Report only a list of tools used"],
    answer: "Confirm authorisation and scope, prioritise risk, preserve evidence, validate minimally, coordinate containment and deliver a remediation report",
    explanation: "Professional competence combines technical reasoning, scope discipline, evidence quality, risk prioritisation, communication and actionable remediation.",
    objective: "Integrate technical assessment, investigation, prioritisation, teamwork, reporting and professional ethics.",
    lessons: ["Plan: authorisation, scope, stakeholders, timebox and risk priorities", "Execute: preserve evidence, validate safely, correlate findings and coordinate response", "Deliver: executive summary, technical proof, remediation plan and limitations"]
  }
};
export function assessTrackAnswer(track: TrackId, selected: string) {
  const scenario = professionalScenarios[track];
  const correct = selected === scenario.answer;
  return { correct, feedback: correct ? scenario.explanation : "Not quite. Re-read the scope and evidence, then choose the option that is safe, proportionate and supported by the facts.", objective: scenario.objective };
}
export type CapstoneEvidence = { scopeConfirmed: boolean; evidencePreserved: boolean; impactValidated: boolean; detectionConsidered: boolean; remediationProvided: boolean; reportClear: boolean };
export function scoreCapstone(evidence: CapstoneEvidence) {
  const dimensions: Array<[keyof CapstoneEvidence, string]> = [
    ["scopeConfirmed", "Authorisation and scope"],
    ["evidencePreserved", "Evidence preservation"],
    ["impactValidated", "Impact validation"],
    ["detectionConsidered", "Detection and response"],
    ["remediationProvided", "Remediation quality"],
    ["reportClear", "Professional reporting"]
  ];
  const gaps = dimensions.filter(([key]) => !evidence[key]).map(([,label]) => label);
  const score = Math.round(((dimensions.length - gaps.length) / dimensions.length) * 100);
  return { score, passed: dimensions.length - gaps.length, total: dimensions.length, gaps, status: score === 100 ? "CHECKLIST COMPLETE" : score >= 67 ? "DEVELOPING" : "FOUNDATION REQUIRED" };
}
export const professionalTrackOrder: TrackId[] = ["reverse", "malware", "soc", "bugbounty", "purple", "capstone"];
