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

export type TimelineConfidence = "observed" | "reported" | "inferred";

export type EvidenceProvenance = "system-record" | "direct-observation" | "reported-statement" | "analyst-inference";

export type EvidenceSourceReview = {
  id: string;
  sourceName: string;
  provenance: EvidenceProvenance;
  whatItSupports: string;
  whatItDoesNotProve: string;
  corroborationCheck: string;
};

export type EvidencePreservationStep = {
  id: string;
  label: string;
  rationale: string;
  caution: string;
};

export type ScenarioTimelineEvent = {
  id: string;
  sequence: number;
  timeLabel: string;
  event: string;
  source: string;
  confidence: TimelineConfidence;
};

export type ResponsePosture = "proportionate" | "premature" | "insufficient";

export type ResponseOption = {
  id: string;
  label: string;
  action: string;
  posture: ResponsePosture;
  rationale: string;
  reassessWhen: string;
  simulatedOutcome: string;
  newEvidence: string;
  nextQuestion: string;
};

export type GuardianPerspectiveScenario = {
  id: string;
  title: string;
  summary: string;
  knownFacts: string[];
  notEstablished: string[];
  perspectives: Record<CyberBreachFactionId, GuardianScenarioPerspective>;
  evidenceStatements: EvidenceStatement[];
  responseOptions: ResponseOption[];
  timelineEvents: ScenarioTimelineEvent[];
  timelineGaps: string[];
  evidenceSources: EvidenceSourceReview[];
  preservationPlan: EvidencePreservationStep[];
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
    responseOptions: [
      { id: "login-scope-first", label: "Preserve evidence and scope the risk", action: "Keep the relevant records, verify the release configuration, identify affected accounts and review active sessions. Apply narrow protective controls if evidence supports them.", posture: "proportionate", rationale: "This protects the service while keeping the assessment tied to what the records show. It avoids assuming either a confirmed compromise or a harmless alert.", reassessWhen: "Confirmed unauthorised sessions, credible account takeover indicators or evidence of ongoing abuse would justify stronger containment.", simulatedOutcome: "The review finds that most failures came from a test integration using an outdated setting. One session still needs verification, so the team keeps a narrow watch while confirming the account owner.", newEvidence: "The configuration mismatch explains the majority of failed attempts, but one session record remains unresolved. No account takeover is confirmed in this branch.", nextQuestion: "Which record would you verify before deciding whether to widen containment?" },
      { id: "login-lock-all", label: "Lock every account immediately", action: "Apply a platform-wide account lockout before checking the affected scope.", posture: "premature", rationale: "The scenario has no confirmed successful takeover. A broad lockout could disrupt legitimate users and may be disproportionate before the scope is known.", reassessWhen: "Evidence of widespread account compromise or active abuse across the service could make broad containment necessary.", simulatedOutcome: "Legitimate users lose access and support requests increase. The team still has to identify which accounts were actually affected before it can make a precise assessment.", newEvidence: "The lockout confirms service disruption, but it does not establish whether any account was compromised.", nextQuestion: "How could you restore access safely while preserving the evidence needed to assess the original alert?" },
      { id: "login-dismiss", label: "Dismiss the alert because no takeover is confirmed", action: "Close the alert without checking the configuration, affected accounts or session records.", posture: "insufficient", rationale: "No confirmed takeover is not the same as no risk. The failed sign-ins and recent configuration change still need a proportionate review.", reassessWhen: "A verified benign cause, documented baseline comparison and normal session records could support closing the alert.", simulatedOutcome: "The alert is closed, but the unusual sign-in pattern continues for another review window. The team now has a longer evidence period to examine.", newEvidence: "A second monitoring window shows the pattern has not returned to baseline. There is still no confirmed successful takeover.", nextQuestion: "What narrow check would you perform before deciding whether the alert is benign?" },
    ],
    timelineEvents: [
          {
                "id": "auth-event-1",
                "sequence": 1,
                "timeLabel": "09:00",
                "event": "A login configuration change is deployed.",
                "source": "Release record",
                "confidence": "observed"
          },
          {
                "id": "auth-event-2",
                "sequence": 2,
                "timeLabel": "09:15",
                "event": "Failed sign-in volume rises above the recent baseline.",
                "source": "Authentication monitoring",
                "confidence": "observed"
          },
          {
                "id": "auth-event-3",
                "sequence": 3,
                "timeLabel": "09:20",
                "event": "The monitoring system creates an anomaly alert.",
                "source": "Alert record",
                "confidence": "observed"
          },
          {
                "id": "auth-event-4",
                "sequence": 4,
                "timeLabel": "09:30",
                "event": "An initial review notes that the timing may connect the configuration change to the sign-in increase.",
                "source": "Initial analyst hypothesis",
                "confidence": "inferred"
          },
          {
                "id": "auth-event-5",
                "sequence": 5,
                "timeLabel": "09:45",
                "event": "The release owner confirms the configuration change was part of the planned deployment.",
                "source": "Release owner statement",
                "confidence": "reported"
          }
    ],
    timelineGaps: [
          "Which accounts and sessions are within the affected scope?",
          "Can the configuration change reproduce the failure pattern in a controlled test?",
          "Does any session record require further validation?"
    ],
    evidenceSources: [
          {
                "id": "auth-source-release",
                "sourceName": "Release and configuration record",
                "provenance": "system-record",
                "whatItSupports": "The configuration change was deployed at the recorded time and shows the settings that were applied.",
                "whatItDoesNotProve": "It does not prove the change caused the sign-in increase or that the resulting configuration was harmless.",
                "corroborationCheck": "Compare the approved change record, deployment diff and previous known-good configuration."
          },
          {
                "id": "auth-source-monitoring",
                "sourceName": "Authentication monitoring events",
                "provenance": "system-record",
                "whatItSupports": "The monitoring system recorded an increase in failed sign-ins and the source-region values it observed.",
                "whatItDoesNotProve": "It does not identify an attacker, prove malicious intent or establish a successful account takeover.",
                "corroborationCheck": "Check event completeness and compare the identity-provider records for the same accounts and time window."
          },
          {
                "id": "auth-source-session",
                "sourceName": "Identity-provider session review",
                "provenance": "system-record",
                "whatItSupports": "The reviewed session records show whether successful sessions were visible in the checked time window.",
                "whatItDoesNotProve": "A limited review does not prove that every account, token or retained session record has been examined.",
                "corroborationCheck": "Confirm the review scope, token/session coverage and any account-owner reports before closing the question."
          },
          {
                "id": "auth-source-owner",
                "sourceName": "Release owner statement",
                "provenance": "reported-statement",
                "whatItSupports": "The owner reports that the configuration change was part of the planned deployment.",
                "whatItDoesNotProve": "A planned change is not automatically a safe change and does not establish causation.",
                "corroborationCheck": "Verify the statement against the approved change ticket and the deployed configuration."
          }
    ],
    preservationPlan: [
          {
                "id": "auth-preserve-logs",
                "label": "Preserve original authentication and alert records in the approved evidence location.",
                "rationale": "Keeping the original records unchanged supports later review and helps distinguish source data from analyst notes.",
                "caution": "Do not edit, truncate or overwrite source logs; follow the organisation's authorised collection and retention process."
          },
          {
                "id": "auth-record-window",
                "label": "Record the exact time window, timezone, systems and collection method.",
                "rationale": "A clear collection scope makes it possible to compare authentication, release and session records consistently.",
                "caution": "A missing timezone or incomplete time window can create misleading event correlations."
          },
          {
                "id": "auth-config-snapshot",
                "label": "Retain the deployed configuration snapshot and approved change record.",
                "rationale": "The configuration and release record can be compared with the sign-in timeline without assuming causation.",
                "caution": "Store snapshots with restricted access and avoid copying secrets or unrelated personal data into a general report."
          },
          {
                "id": "auth-integrity",
                "label": "Record who collected each copy and preserve integrity metadata where supported.",
                "rationale": "A collection note and hash of an exported copy can help detect later changes to that copy.",
                "caution": "A hash supports integrity checking; it does not prove the source record is complete, accurate or authentic."
          }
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
    responseOptions: [
      { id: "endpoint-verify", label: "Confirm ownership and authorised scope", action: "Preserve the observed response, confirm the route owner and environment boundary, then use a written read-only test scope. Restrict public access if the owner confirms it is unintended.", posture: "proportionate", rationale: "This validates the exposure without probing beyond permission and keeps any restriction tied to the route's actual purpose and dependencies.", reassessWhen: "Evidence of sensitive data exposure, production connectivity or unintended write access would justify immediate, targeted containment.", simulatedOutcome: "The owner confirms that the staging route was intended for internal use. A controlled review finds only approved metadata, and the route is restricted without interrupting the main service.", newEvidence: "The deployment record shows an access setting changed recently. No customer data or production write path is observed in this branch.", nextQuestion: "What verification would confirm the route is no longer publicly reachable and that intended testing still works?" },
      { id: "endpoint-probe", label: "Start broad active testing immediately", action: "Run broad tests against the public route before confirming ownership or permission.", posture: "premature", rationale: "Public reachability is not permission to test. Unscoped activity could affect a system or environment outside the learner's authority.", reassessWhen: "Written authorisation, a defined test window and an agreed non-production scope would allow a controlled assessment.", simulatedOutcome: "The owner pauses the activity because no written test scope was agreed. The team has to clarify permission and preserve the initial observation before any further assessment.", newEvidence: "The original metadata response remains the only verified observation. No additional access or exposure has been established.", nextQuestion: "What written scope and test boundary would be needed before continuing?" },
      { id: "endpoint-ignore", label: "Ignore it because only metadata is visible", action: "Close the finding without checking who owns the route or what environment it connects to.", posture: "insufficient", rationale: "Environment and version details may still reveal useful operational information. The route's purpose and boundaries have not been confirmed.", reassessWhen: "The owner can verify that the route is intentionally public, contains only approved metadata and is isolated from sensitive systems.", simulatedOutcome: "A later configuration review confirms the route was not meant to be public. The metadata remains exposed until the route owner applies a targeted restriction.", newEvidence: "The deployment history shows the route became public after a configuration change. No sensitive data exposure is confirmed.", nextQuestion: "What is the smallest access change that addresses the confirmed exposure without breaking the staging workflow?" },
    ],
    timelineEvents: [
          {
                "id": "api-event-1",
                "sequence": 1,
                "timeLabel": "10:00",
                "event": "A staging API route is deployed.",
                "source": "Deployment record",
                "confidence": "observed"
          },
          {
                "id": "api-event-2",
                "sequence": 2,
                "timeLabel": "10:30",
                "event": "The route is found reachable from an external network.",
                "source": "Initial reachability check",
                "confidence": "observed"
          },
          {
                "id": "api-event-3",
                "sequence": 3,
                "timeLabel": "11:00",
                "event": "The response containing environment and version metadata is recorded.",
                "source": "Captured response",
                "confidence": "observed"
          },
          {
                "id": "api-event-4",
                "sequence": 4,
                "timeLabel": "11:15",
                "event": "An initial review suggests a deployment setting may have exposed the route.",
                "source": "Initial analyst hypothesis",
                "confidence": "inferred"
          },
          {
                "id": "api-event-5",
                "sequence": 5,
                "timeLabel": "11:30",
                "event": "The owner says the route was intended for internal use only.",
                "source": "Route owner statement",
                "confidence": "reported"
          }
    ],
    timelineGaps: [
          "Which access-control or deployment setting exposed the route?",
          "What systems or data sources can the staging environment reach?",
          "Has any sensitive information been observed within the explicitly authorised scope?"
    ],
    evidenceSources: [
          {
                "id": "api-source-response",
                "sourceName": "Captured metadata response",
                "provenance": "direct-observation",
                "whatItSupports": "The route returned the recorded environment and version metadata from the test vantage at that time.",
                "whatItDoesNotProve": "It does not prove that customer records, credentials or production write paths are accessible.",
                "corroborationCheck": "Preserve the response and compare it with the route owner's approved, read-only test scope."
          },
          {
                "id": "api-source-reachability",
                "sourceName": "External reachability check",
                "provenance": "direct-observation",
                "whatItSupports": "The route responded to a request from the recorded external network location.",
                "whatItDoesNotProve": "One reachability observation does not establish the complete access boundary or the route's intended audience.",
                "corroborationCheck": "Confirm the test vantage, time, route identity and written permission before any repeat check."
          },
          {
                "id": "api-source-deploy",
                "sourceName": "Deployment and access-control record",
                "provenance": "system-record",
                "whatItSupports": "The deployment history shows the route version and access settings recorded by the platform.",
                "whatItDoesNotProve": "It does not by itself prove which setting caused public reachability or what connected systems were exposed.",
                "corroborationCheck": "Compare the deployment diff with the intended access policy and environment dependency map."
          },
          {
                "id": "api-source-owner",
                "sourceName": "Route owner statement",
                "provenance": "reported-statement",
                "whatItSupports": "The owner reports that the route was intended for internal use only.",
                "whatItDoesNotProve": "Intent does not prove that the deployed access control matched the design or that no one accessed the route.",
                "corroborationCheck": "Verify the statement against the approved design, route configuration and available access records."
          }
    ],
    preservationPlan: [
          {
                "id": "api-preserve-response",
                "label": "Retain the exact observed response and request context already collected within the authorised scope.",
                "rationale": "The response, timestamp and test vantage document what was actually observed.",
                "caution": "Do not perform additional probing or access beyond written permission to gather more material."
          },
          {
                "id": "api-preserve-config",
                "label": "Preserve the relevant deployment and access-control configuration before any approved change.",
                "rationale": "A configuration snapshot helps explain how the route became reachable and supports a later comparison.",
                "caution": "Restrict configuration copies because they may contain internal addresses, tokens or other sensitive values."
          },
          {
                "id": "api-record-scope",
                "label": "Record the route owner, permission, test boundary and source of each statement.",
                "rationale": "Separating direct observations from owner reports and analyst hypotheses keeps the evidence chain clear.",
                "caution": "An owner's statement about intended use is not a substitute for the deployed access-control record."
          },
          {
                "id": "api-integrity",
                "label": "Document collection time, collector, storage location and integrity metadata for exported copies.",
                "rationale": "Consistent collection notes make the evidence easier to review and hand over.",
                "caution": "A checksum can detect changes to a copy but does not establish that the copy represents the full environment."
          }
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
    responseOptions: [
      { id: "export-trace", label: "Trace the export and preserve audit evidence", action: "Preserve the job history, identify data categories and destination, check the service identity, and pause only the affected job if evidence shows ongoing exposure.", posture: "proportionate", rationale: "This establishes what moved and where before making a wider operational change. It also leaves room for targeted containment if the evidence warrants it.", reassessWhen: "Confirmed external disclosure, sensitive data movement or an ongoing unauthorised export would justify immediate targeted containment and escalation.", simulatedOutcome: "The audit trail shows the export went to an approved internal archive. A recently added field explains most of the volume increase, and the owner verifies the job before it resumes.", newEvidence: "The destination is internal and approved. The new field explains the volume change; no external sharing is confirmed in this branch.", nextQuestion: "What baseline and owner approval would you record before closing the review?" },
      { id: "export-stop-all", label: "Disable every synchronisation job", action: "Stop all organisation-wide synchronisation before checking which job or data set is affected.", posture: "premature", rationale: "The available evidence points to one unusual job. A broad shutdown may disrupt unrelated business processes without improving the understanding of this event.", reassessWhen: "Evidence of a shared compromised service identity or widespread uncontrolled transfers could justify a broader shutdown.", simulatedOutcome: "Unrelated teams lose access to routine synchronisation. The affected job is still under investigation, so the broad shutdown has created disruption without resolving the original uncertainty.", newEvidence: "The available audit records still point to one scheduled job. There is no new evidence that all synchronisation processes are affected.", nextQuestion: "How would you restore unaffected jobs while keeping the investigation scoped to the unusual export?" },
      { id: "export-close", label: "Close it as routine because it was scheduled", action: "Treat the event as normal automation without checking the changed volume or destination.", posture: "insufficient", rationale: "A scheduled job can still behave unexpectedly. The unusual volume and the owner's lack of recognition need to be reconciled with the audit trail.", reassessWhen: "The owner, expected data volume, destination and job history all match an approved routine run.", simulatedOutcome: "The next scheduled run produces another unusually large export. The team now has a repeated pattern to investigate, but it still cannot conclude that data left the organisation.", newEvidence: "A second run repeats the volume anomaly. Destination and data categories remain the key unresolved facts.", nextQuestion: "Which audit fields would you check first to establish where the export went?" },
    ],
    timelineEvents: [
          {
                "id": "export-event-1",
                "sequence": 1,
                "timeLabel": "02:00",
                "event": "The scheduled synchronisation job starts.",
                "source": "Job history",
                "confidence": "observed"
          },
          {
                "id": "export-event-2",
                "sequence": 2,
                "timeLabel": "02:05",
                "event": "The export volume exceeds the recent baseline.",
                "source": "Job metrics",
                "confidence": "observed"
          },
          {
                "id": "export-event-3",
                "sequence": 3,
                "timeLabel": "02:10",
                "event": "The monitoring system generates an unusual-volume alert.",
                "source": "Alert record",
                "confidence": "observed"
          },
          {
                "id": "export-event-4",
                "sequence": 4,
                "timeLabel": "08:00",
                "event": "An initial review suggests a synchronisation-rule change may explain the volume increase.",
                "source": "Initial analyst hypothesis",
                "confidence": "inferred"
          },
          {
                "id": "export-event-5",
                "sequence": 5,
                "timeLabel": "08:30",
                "event": "The workspace owner says they did not request a manual export.",
                "source": "Workspace owner statement",
                "confidence": "reported"
          }
    ],
    timelineGaps: [
          "Which data categories were included in the export?",
          "Where was the output delivered, and was the destination approved?",
          "Did a source, schedule or synchronisation-rule change precede the run?"
    ],
    evidenceSources: [
          {
                "id": "export-source-job",
                "sourceName": "Scheduled job history",
                "provenance": "system-record",
                "whatItSupports": "The scheduled synchronisation job ran and recorded the job identity and execution window.",
                "whatItDoesNotProve": "It does not prove who authorised the content, which data categories were included or where the output was delivered.",
                "corroborationCheck": "Compare the schedule, service identity, approved job configuration and run manifest."
          },
          {
                "id": "export-source-metrics",
                "sourceName": "Export volume metrics",
                "provenance": "system-record",
                "whatItSupports": "The recorded export volume exceeded the recent baseline for the monitored job.",
                "whatItDoesNotProve": "Volume alone does not establish the sensitivity of the data or prove external disclosure.",
                "corroborationCheck": "Compare the output manifest, schema, recent baseline and any source-field changes."
          },
          {
                "id": "export-source-destination",
                "sourceName": "Destination and access audit records",
                "provenance": "system-record",
                "whatItSupports": "The records can show the destination recorded by the job and subsequent access events visible to the audit system.",
                "whatItDoesNotProve": "A destination record alone does not prove who viewed or obtained the information outside that system's logging scope.",
                "corroborationCheck": "Confirm destination ownership and correlate delivery records with access logs and retention coverage."
          },
          {
                "id": "export-source-owner",
                "sourceName": "Workspace owner statement",
                "provenance": "reported-statement",
                "whatItSupports": "The owner reports that they did not request a manual export.",
                "whatItDoesNotProve": "It does not rule out an approved scheduled job, another authorised requester or an automation change.",
                "corroborationCheck": "Compare the statement with change tickets, job ownership and the scheduled run configuration."
          }
    ],
    preservationPlan: [
          {
                "id": "export-preserve-job",
                "label": "Preserve the job history, run manifest, volume metrics and alert metadata.",
                "rationale": "Together these records show which job ran, when it ran and why the volume was unusual.",
                "caution": "Keep the original records unchanged and note any retention or logging gaps."
          },
          {
                "id": "export-preserve-destination",
                "label": "Retain destination and access audit records within the approved evidence store.",
                "rationale": "Destination and access records help establish where the output was delivered and what subsequent access is visible.",
                "caution": "Do not assume an internal destination is safe without confirming its ownership and access boundary."
          },
          {
                "id": "export-record-identity",
                "label": "Record the service identity, schedule, timezone, data categories and collection scope.",
                "rationale": "These details help reconcile the scheduled job with the export volume and intended workflow.",
                "caution": "Avoid copying the full exported dataset when a manifest or metadata record is sufficient for the review."
          },
          {
                "id": "export-integrity",
                "label": "Document collector, chain-of-custody handoff and integrity metadata for any retained copy.",
                "rationale": "A clear handoff record and hash of an exported copy support later integrity checks.",
                "caution": "A hash does not prove that the export was authorised, complete or disclosed externally."
          }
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
