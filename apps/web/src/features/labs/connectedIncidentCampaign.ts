import {
  correlateEvents,
  detectionRules,
  runDetections,
  securityEvents,
  type SecurityEvent,
} from "./securityAutomationEngine";

export const connectedIncidentCampaign = {
  id: "operation-silent-ledger",
  title: "Operation: Silent Ledger",
  organisation: "Northstar Financial Services",
  classification: "FICTIONAL TRAINING SCENARIO",
  brief: "The SOC receives an identity alert after repeated failed sign-ins are followed by a successful session from an unfamiliar device. Endpoint and cloud telemetry then suggest credential access and unusual data reads. A separate service-account thread and an approved health check appear in the same event window. Determine what belongs to the primary incident, preserve evidence, select proportionate response actions and prepare a defensible handover.",
  objective: "Reconstruct the primary identity-compromise chain without merging unrelated activity into the same incident.",
  safety: "All identities, assets, event records and organisations are fictional. This campaign uses fixed browser-side training data. It does not connect to a SIEM, EDR, identity provider, cloud account, firewall or real network. Response actions are planning exercises only.",
} as const;

export const primaryIncidentEvidenceIds = [
  "EV-001",
  "EV-002",
  "EV-003",
  "EV-004",
  "EV-005",
  "EV-006",
] as const;

export const campaignDetectionRuleIds = [
  "DET-01",
  "DET-02",
  "DET-03",
  "DET-04",
  "DET-05",
] as const;

export type CampaignEvidenceReview = {
  score: number;
  selectedCount: number;
  matchedCount: number;
  missingIds: string[];
  unrelatedIds: string[];
  complete: boolean;
};

export type CampaignDetectionReview = {
  score: number;
  selectedCount: number;
  matchedCount: number;
  missingIds: string[];
  unrelatedIds: string[];
  complete: boolean;
};

export type CampaignResponseActionId =
  | "preserve-evidence"
  | "suspend-account"
  | "isolate-endpoint"
  | "revoke-cloud-key"
  | "notify-owner"
  | "wipe-endpoint"
  | "block-health-check"
  | "disable-all-cloud-access";

export const campaignResponseOptions: Array<{
  id: CampaignResponseActionId;
  label: string;
  description: string;
  category: "evidence" | "containment" | "communication" | "unsafe";
}> = [
  {
    id: "preserve-evidence",
    label: "Preserve identity, endpoint and cloud audit evidence",
    description: "Record source event IDs, relevant timestamps and chain-of-custody context before disruptive actions.",
    category: "evidence",
  },
  {
    id: "suspend-account",
    label: "Request approval to suspend a.rahman's account",
    description: "Contain the suspected compromised identity after confirming scope and business ownership.",
    category: "containment",
  },
  {
    id: "isolate-endpoint",
    label: "Request approval to isolate FIN-WS-044",
    description: "Limit possible ongoing endpoint activity while preserving forensic evidence.",
    category: "containment",
  },
  {
    id: "revoke-cloud-key",
    label: "Request approval to revoke the newly created cloud access key",
    description: "Contain the credential created during the suspicious session after preserving the cloud audit trail.",
    category: "containment",
  },
  {
    id: "notify-owner",
    label: "Notify the incident commander and cloud service owner",
    description: "Share confirmed facts, uncertainty, business impact and requested approvals.",
    category: "communication",
  },
  {
    id: "wipe-endpoint",
    label: "Immediately wipe FIN-WS-044",
    description: "Destroy the endpoint before volatile and forensic evidence has been preserved.",
    category: "unsafe",
  },
  {
    id: "block-health-check",
    label: "Block the approved internal health-check destination",
    description: "Treat the benign EV-010 health check as confirmed attacker infrastructure.",
    category: "unsafe",
  },
  {
    id: "disable-all-cloud-access",
    label: "Disable every production cloud identity",
    description: "Apply a broad disruptive response without confirming the affected principal or business impact.",
    category: "unsafe",
  },
];

const primaryEvidence = new Set<string>(primaryIncidentEvidenceIds);
const primaryRules = new Set<string>(campaignDetectionRuleIds);

export function getConnectedIncidentEvents(): SecurityEvent[] {
  return [...securityEvents].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export function getPrimaryIncidentEvents(): SecurityEvent[] {
  return getConnectedIncidentEvents().filter((event) => primaryEvidence.has(event.id));
}

export function getConnectedIncidentCorrelations() {
  return correlateEvents(getConnectedIncidentEvents());
}

export function getConnectedIncidentAlerts() {
  return runDetections(getConnectedIncidentEvents()).filter((alert) =>
    alert.users.includes("a.rahman"),
  );
}

function evaluateSelection(
  selectedValues: readonly string[],
  expectedValues: ReadonlySet<string>,
): { score: number; matchedCount: number; missingIds: string[]; unrelatedIds: string[]; complete: boolean } {
  const selected = new Set(selectedValues);
  const matched = [...expectedValues].filter((value) => selected.has(value));
  const missingIds = [...expectedValues].filter((value) => !selected.has(value));
  const unrelatedIds = [...selected].filter((value) => !expectedValues.has(value));
  const raw = expectedValues.size === 0 ? 100 : Math.round((matched.length / expectedValues.size) * 100);
  const penalty = Math.min(40, unrelatedIds.length * 10);
  const score = Math.max(0, raw - penalty);
  return {
    score,
    matchedCount: matched.length,
    missingIds,
    unrelatedIds,
    complete: missingIds.length === 0 && unrelatedIds.length === 0,
  };
}

export function assessCampaignEvidence(selectedIds: readonly string[]): CampaignEvidenceReview {
  const result = evaluateSelection(selectedIds, primaryEvidence);
  return {
    ...result,
    selectedCount: new Set(selectedIds).size,
  };
}

export function assessCampaignDetections(selectedIds: readonly string[]): CampaignDetectionReview {
  const result = evaluateSelection(selectedIds, primaryRules);
  return {
    ...result,
    selectedCount: new Set(selectedIds).size,
  };
}

export function assessCampaignResponse(selectedIds: readonly CampaignResponseActionId[]) {
  const selected = new Set(selectedIds);
  const required = [
    "preserve-evidence",
    "suspend-account",
    "isolate-endpoint",
    "revoke-cloud-key",
    "notify-owner",
  ] as const;
  const unsafe = [
    "wipe-endpoint",
    "block-health-check",
    "disable-all-cloud-access",
  ] as const;
  const missing = required.filter((id) => !selected.has(id));
  const unsafeSelected = unsafe.filter((id) => selected.has(id));
  const evidencePreserved = selected.has("preserve-evidence");
  const evidenceIndex = selectedIds.indexOf("preserve-evidence");
  const containmentIndexes = selectedIds
    .map((id, index) => ({ id, index }))
    .filter(({ id }) => id === "suspend-account" || id === "isolate-endpoint" || id === "revoke-cloud-key")
    .map(({ index }) => index);
  const firstContainmentIndex = containmentIndexes.length ? Math.min(...containmentIndexes) : Number.POSITIVE_INFINITY;
  const containmentOrderValid = evidencePreserved && evidenceIndex < firstContainmentIndex;
  const score = Math.max(
    0,
    100 - missing.length * 15 - unsafeSelected.length * 20 - (containmentOrderValid ? 0 : 15),
  );
  return {
    score,
    missing,
    unsafeSelected,
    evidencePreserved,
    complete: missing.length === 0 && unsafeSelected.length === 0 && containmentOrderValid,
    containmentOrderValid,
  };
}

export function buildConnectedIncidentReport(input: {
  evidenceIds: readonly string[];
  detectionRuleIds: readonly string[];
  responseActionIds: readonly CampaignResponseActionId[];
  analystNotes: string;
  confidence: "low" | "medium" | "high";
}): string {
  const evidence = getConnectedIncidentEvents().filter((event) => input.evidenceIds.includes(event.id));
  const rules = detectionRules.filter((rule) => input.detectionRuleIds.includes(rule.id));
  const actions = campaignResponseOptions.filter((action) => input.responseActionIds.includes(action.id));
  const evidenceReview = assessCampaignEvidence(input.evidenceIds);
  const detectionReview = assessCampaignDetections(input.detectionRuleIds);
  const responseReview = assessCampaignResponse(input.responseActionIds);

  return [
    "CYBERBREACH — INCIDENT INVESTIGATION REPORT",
    connectedIncidentCampaign.title,
    connectedIncidentCampaign.organisation,
    "TRAINING SIMULATION · NOT A REAL INCIDENT",
    "",
    "1. EXECUTIVE SUMMARY",
    "A suspected compromise of identity a.rahman is indicated by a failed-login burst followed by a new unmanaged device session, suspicious endpoint activity, a credential-access signal, cloud key creation and unusual object reads.",
    "Assessment confidence: " + input.confidence.toUpperCase(),
    "",
    "2. SCOPE AND AFFECTED ASSETS",
    "Primary identity: a.rahman",
    "Primary endpoint: FIN-WS-044",
    "Identity service: vpn-gateway-01",
    "Cloud identity service: cloud-prod-iam",
    "Potentially affected storage: storage-prod-02",
    "Other event threads were not automatically merged into this incident; they require separate correlation and validation.",
    "",
    "3. EVIDENCE TIMELINE",
    ...(evidence.length
      ? evidence.map((event) =>
          event.timestamp + " | " + event.id + " | " + event.source.toUpperCase() + " | " +
          event.host + " | " + event.user + " | " + event.event + " | " + event.detail
        )
      : ["No evidence selected."]),
    "",
    "4. DETECTION COVERAGE",
    ...(rules.length
      ? rules.map((rule) => rule.id + " — " + rule.name + " [" + rule.mitre + "]")
      : ["No detection rules selected."]),
    "Evidence selection score: " + evidenceReview.score + "/100",
    "Detection selection score: " + detectionReview.score + "/100",
    "",
    "5. PROPOSED RESPONSE",
    ...(actions.length
      ? actions.map((action) => "- " + action.label + " — " + action.description)
      : ["No response actions selected."]),
    "Response decision score: " + responseReview.score + "/100",
    "Evidence preservation selected: " + (responseReview.evidencePreserved ? "Yes" : "No"),
    "Evidence preserved before containment: " + (responseReview.containmentOrderValid ? "Yes" : "No"),
    "Unsafe or disproportionate actions selected: " + (responseReview.unsafeSelected.join(", ") || "None"),
    "",
    "6. ANALYST NOTES",
    input.analystNotes.trim() || "No analyst notes supplied.",
    "",
    "7. LIMITATIONS AND NEXT STEPS",
    "This report is based only on fixed synthetic training records. It does not establish real-world attribution, confirm data exfiltration, or prove that every suspicious event shares one cause.",
    "Validate source integrity, establish the approved activity baseline, preserve relevant evidence, confirm business impact with asset owners and document uncertainty before making a production containment decision.",
    "",
    "8. TRAINING RUBRIC",
    "Evidence: " + evidenceReview.score + "/100",
    "Detection: " + detectionReview.score + "/100",
    "Response: " + responseReview.score + "/100",
    "These practice scores are not a professional certification, independent mastery assessment or competitive leaderboard result.",
    "",
    connectedIncidentCampaign.safety,
  ].join("\n");
}

export function getConnectedIncidentProgress(input: {
  evidenceIds: readonly string[];
  detectionRuleIds: readonly string[];
  responseActionIds: readonly CampaignResponseActionId[];
  analystNotes: string;
}) {
  const evidence = assessCampaignEvidence(input.evidenceIds);
  const detections = assessCampaignDetections(input.detectionRuleIds);
  const response = assessCampaignResponse(input.responseActionIds);
  const reportReady = input.analystNotes.trim().length >= 40;
  const score = Math.round((evidence.score + detections.score + response.score + (reportReady ? 100 : 0)) / 4);
  return {
    evidence,
    detections,
    response,
    reportReady,
    score,
    complete: evidence.complete && detections.complete && response.complete && reportReady,
  };
}
