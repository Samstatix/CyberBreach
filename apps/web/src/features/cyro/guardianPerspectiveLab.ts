import type { CyberBreachFactionId } from "../story/cyberBreachLore";

export type GuardianScenarioPerspective = {
  focus: string;
  firstQuestion: string;
  safeNextStep: string;
  blindSpot: string;
};

export type EvidenceClassification = "observed" | "inference" | "not-established";

export type EvidenceStatement = {
  id: string;
  statement: string;
  classification: EvidenceClassification;
  explanation: string;
};

export type GuardianPerspectiveScenario = {
  id: string;
  title: string;
  summary: string;
  knownFacts: string[];
  notEstablished: string[];
  perspectives: Record<CyberBreachFactionId, GuardianScenarioPerspective>;
  evidenceStatements: EvidenceStatement[];
  synthesis: string[];
  reflectionPrompt: string;
};

export const guardianPerspectiveScenarios: GuardianPerspectiveScenario[] = [
  {
    id: "authentication-anomaly",
    title: "Unusual authentication activity",
    summary: "A routine release is followed by a spike in failed sign-ins from unfamiliar regions. No successful account takeover has been confirmed.",
    knownFacts: [
      "The failed sign-in volume increased shortly after a login configuration change.",
      "The monitoring system recorded unfamiliar source regions.",
      "There is currently no confirmed successful account takeover.",
    ],
    notEstablished: [
      "That an attacker has accessed an account.",
      "That the unfamiliar locations represent malicious activity.",
      "That the release caused the alert or that the new configuration is safe.",
    ],
    perspectives: {
      sentinel: {
        focus: "Protect account holders and the authentication service while preserving reliable evidence.",
        firstQuestion: "Which accounts and authentication controls are affected, and what do the sign-in and session records actually show?",
        safeNextStep: "Preserve relevant logs, verify the release configuration and review active sessions. Use narrow protective controls only when the evidence supports them.",
        blindSpot: "A strong desire for stability can lead to broad restrictions before the impact and scope are understood.",
      },
      phantom: {
        focus: "Test the assumption that the alert proves compromise, using a defined and authorised scope.",
        firstQuestion: "Can the new configuration or a known test condition reproduce the failed-sign-in pattern without exposing real accounts?",
        safeNextStep: "Compare the release against the approved baseline and reproduce the behaviour with test accounts in staging.",
        blindSpot: "Technical reproduction can become the main focus while the immediate effect on account holders receives too little attention.",
      },
      rogue: {
        focus: "Map the timeline and separate observed facts from explanations that are still uncertain.",
        firstQuestion: "What changed at the same time as the alert, and which details remain unknown?",
        safeNextStep: "Build a short timeline from the release, monitoring and authentication records, then identify the safest observation that would reduce uncertainty.",
        blindSpot: "Exploration can continue too long if new evidence begins to justify immediate protective action.",
      },
    },
    evidenceStatements: [
      { id: "login-observed", statement: "The monitoring system recorded more failed sign-ins after the configuration change.", classification: "observed", explanation: "The monitoring record directly reports the increase and its timing. It does not establish why the increase happened." },
      { id: "login-inference", statement: "The configuration change caused the failed sign-ins.", classification: "inference", explanation: "The timing suggests a possible relationship, but correlation alone does not prove the change caused the failures." },
      { id: "login-unknown", statement: "An attacker successfully accessed an account.", classification: "not-established", explanation: "The scenario says no successful account takeover has been confirmed. This claim needs further evidence." },
    ],
    synthesis: [
      "Preserve the relevant authentication and release evidence.",
      "Check the affected scope and current account/session impact.",
      "Reproduce the configuration behaviour only in an authorised test environment.",
      "Update the assessment when new evidence distinguishes benign failures from genuine compromise.",
    ],
    reflectionPrompt: "What new evidence would make you change your current assessment or choose a stronger protective action?",
  },
  {
    id: "public-test-endpoint",
    title: "A public test endpoint",
    summary: "A staging API route is found to be reachable from the public internet and returns environment and version metadata. No credentials or customer records have been observed.",
    knownFacts: [
      "A route labelled as staging responds from an external network.",
      "The observed response contains environment and version metadata.",
      "No credentials, customer records or write capability have been observed so far.",
    ],
    notEstablished: [
      "That the endpoint exposes sensitive data.",
      "That the endpoint can modify production systems.",
      "That the staging route is isolated from production dependencies.",
    ],
    perspectives: {
      sentinel: {
        focus: "Understand whether the endpoint creates a real exposure for systems, users or operational information.",
        firstQuestion: "Who owns this route, what environment does it connect to, and what information is actually exposed?",
        safeNextStep: "Preserve the response and ownership details, confirm the environment boundary, then restrict public access if the owner verifies it is not intended to be public.",
        blindSpot: "Closing the route immediately without checking dependencies may interrupt legitimate testing or deployment workflows.",
      },
      phantom: {
        focus: "Validate the security boundary and challenge assumptions about what the route can reach.",
        firstQuestion: "What can an explicitly authorised, read-only test account observe, and where does the permitted scope end?",
        safeNextStep: "Ask the owner for written scope and test the route in a controlled environment using non-sensitive test data.",
        blindSpot: "A narrow technical test may miss the business context and the people who rely on the staging service.",
      },
      rogue: {
        focus: "Investigate how the route became public and identify what is not yet known about its purpose.",
        firstQuestion: "Was this route intentionally exposed for a temporary test, or did a configuration change make it public unexpectedly?",
        safeNextStep: "Trace the deployment and configuration history, then list the remaining unknowns before proposing a change.",
        blindSpot: "Following the configuration history can delay containment if the endpoint is confirmed to expose sensitive systems.",
      },
    },
    evidenceStatements: [
      { id: "endpoint-observed", statement: "The public request returned environment and version metadata.", classification: "observed", explanation: "This is what the test request directly returned and can be recorded as an observation." },
      { id: "endpoint-inference", statement: "A deployment setting may have made the staging route public.", classification: "inference", explanation: "A deployment setting is one plausible explanation, but the configuration history has not yet confirmed it." },
      { id: "endpoint-unknown", statement: "Customer records are publicly accessible through the endpoint.", classification: "not-established", explanation: "No customer records have been observed. Do not claim exposure without authorised evidence." },
    ],
    synthesis: [
      "Record the observed response without probing beyond the authorised boundary.",
      "Confirm the route owner, intended audience and environment separation.",
      "Use a written, read-only test scope and non-sensitive test data to validate exposure.",
      "Apply the smallest effective access restriction and verify that intended workflows still operate.",
    ],
    reflectionPrompt: "Which fact would you need before deciding whether this endpoint should be restricted immediately?",
  },
  {
    id: "unexpected-data-export",
    title: "An unexpected data export",
    summary: "A scheduled synchronisation produces a much larger export than usual from a shared project workspace. The workspace owner does not recognise the volume, and no external sharing is confirmed.",
    knownFacts: [
      "The export volume is higher than the recent baseline.",
      "The event is associated with a scheduled synchronisation job.",
      "The workspace owner has not confirmed a manual export request.",
    ],
    notEstablished: [
      "That information left the organisation.",
      "That the synchronisation account was compromised.",
      "That the export contains personal or confidential information.",
    ],
    perspectives: {
      sentinel: {
        focus: "Protect the information and the people represented in it while preserving a reliable audit trail.",
        firstQuestion: "What data categories were included, who or what account initiated the export, and where was the output delivered?",
        safeNextStep: "Preserve audit records, identify the export destination and data categories, and pause only the affected job if there is evidence of ongoing exposure.",
        blindSpot: "Protective action can become too broad if the export is a legitimate process that has simply changed volume.",
      },
      phantom: {
        focus: "Test competing explanations for the export using approved audit and test records.",
        firstQuestion: "Can the volume be explained by a changed sync rule, retry loop or duplicated source data?",
        safeNextStep: "Compare the job configuration and recent run history, then reproduce the volume change with synthetic data in a test workspace.",
        blindSpot: "Explaining the mechanism does not by itself establish whether sensitive information was accessed or disclosed.",
      },
      rogue: {
        focus: "Follow the data movement timeline and identify the gaps between event, destination and interpretation.",
        firstQuestion: "What changed in the source, schedule, service account or destination before the export volume increased?",
        safeNextStep: "Build a timeline from the job history and audit events, marking each statement as observed, reported or still unknown.",
        blindSpot: "A broad investigation can become unfocused unless it keeps the data owner and potential impact in view.",
      },
    },
    evidenceStatements: [
      { id: "export-observed", statement: "The scheduled job produced a larger export than its recent baseline.", classification: "observed", explanation: "The job history and baseline comparison directly support this statement." },
      { id: "export-inference", statement: "A changed synchronisation rule may explain the increased volume.", classification: "inference", explanation: "A changed rule is a testable explanation, not yet a confirmed cause." },
      { id: "export-unknown", statement: "The exported information was shared outside the organisation.", classification: "not-established", explanation: "The scenario contains no confirmed external sharing. Check destination and audit evidence before making this claim." },
    ],
    synthesis: [
      "Preserve the export event, job history and relevant access records.",
      "Identify the data categories, destination and service identity involved.",
      "Compare recent job changes and reproduce benign explanations with synthetic data.",
      "Escalate proportionately if evidence shows sensitive information was exposed or the export is continuing unexpectedly.",
    ],
    reflectionPrompt: "What evidence would distinguish an unusual but legitimate synchronisation from an unauthorised disclosure?",
  },
];

export function findGuardianPerspectiveScenario(id: string): GuardianPerspectiveScenario | undefined {
  return guardianPerspectiveScenarios.find((scenario) => scenario.id === id);
}

export function evaluateEvidenceClassification(
  statement: EvidenceStatement,
  selected: EvidenceClassification | null,
): { isCorrect: boolean; expected: EvidenceClassification; explanation: string } | null {
  if (!selected) return null;
  return {
    isCorrect: selected === statement.classification,
    expected: statement.classification,
    explanation: statement.explanation,
  };
}
