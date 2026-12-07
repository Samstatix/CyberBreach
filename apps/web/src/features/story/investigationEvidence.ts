export type EvidenceType = "AUTHENTICATION" | "NETWORK" | "ENDPOINT" | "CHANGE RECORD" | "WITNESS" | "CONFIGURATION";
export type EvidenceRelation = "supports" | "challenges" | "context";

export type InvestigationEvidence = {
  id: string;
  type: EvidenceType;
  title: string;
  observedAt: string;
  source: string;
  observation: string;
  limitation: string;
};

export type InvestigationHypothesis = {
  id: string;
  title: string;
  statement: string;
  confidenceNote: string;
  evidence: Array<{ evidenceId: string; relation: EvidenceRelation; explanation: string }>;
};

export const investigationEvidence: InvestigationEvidence[] = [
  { id: "ev-auth-01", type: "AUTHENTICATION", title: "Unusual sign-in sequence", observedAt: "08:12–08:17", source: "Synthetic identity monitor", observation: "Repeated failed sign-ins are followed by a successful session and a new recovery method.", limitation: "The event sequence alone does not identify the person or prove malicious intent." },
  { id: "ev-net-02", type: "NETWORK", title: "Unfamiliar DNS pattern", observedAt: "08:19–08:23", source: "Synthetic DNS telemetry", observation: "One workstation produces an unusually large set of long subdomain queries to a newly observed domain.", limitation: "New or high-volume DNS activity can have benign causes; payload and ownership are not established." },
  { id: "ev-endpoint-03", type: "ENDPOINT", title: "Endpoint process alert", observedAt: "08:24", source: "Synthetic endpoint sensor", observation: "A process launches from a user-writable temporary directory shortly after the sign-in sequence.", limitation: "A path and timestamp are indicators for review, not proof that a process is malicious." },
  { id: "ev-change-04", type: "CHANGE RECORD", title: "Unmatched maintenance entry", observedAt: "07:55", source: "Synthetic change register", observation: "A planned maintenance window exists, but its ticket does not list the affected workstation.", limitation: "A missing reference may reflect incomplete records rather than unauthorised activity." },
  { id: "ev-witness-05", type: "WITNESS", title: "User account statement", observedAt: "08:31", source: "Synthetic service-desk note", observation: "The account owner reports being away from the workstation during the sign-in sequence.", limitation: "A statement should be corroborated with independent records and the account owner's context." },
  { id: "ev-config-06", type: "CONFIGURATION", title: "Resolver configuration snapshot", observedAt: "08:40", source: "Synthetic configuration inventory", observation: "The workstation uses the organisation's approved resolver, but the resolver policy was last reviewed 90 days ago.", limitation: "The snapshot describes expected configuration at capture time, not necessarily every prior event." },
];

export const investigationHypotheses: InvestigationHypothesis[] = [
  {
    id: "identity-misuse",
    title: "Possible identity misuse",
    statement: "The authentication sequence may involve use of an account without the owner's knowledge.",
    confidenceNote: "Plausible lead; verify identity, session and recovery-method history before concluding.",
    evidence: [
      { evidenceId: "ev-auth-01", relation: "supports", explanation: "The unusual sign-in and recovery-method change warrant identity review." },
      { evidenceId: "ev-witness-05", relation: "supports", explanation: "The account owner's statement is consistent with an unrecognised session but needs corroboration." },
      { evidenceId: "ev-change-04", relation: "context", explanation: "The maintenance record does not currently explain the identity event." },
    ],
  },
  {
    id: "benign-maintenance",
    title: "Possible benign maintenance activity",
    statement: "A planned change or support action may explain some of the unusual activity.",
    confidenceNote: "Unconfirmed alternative; the current change record does not identify the affected workstation.",
    evidence: [
      { evidenceId: "ev-change-04", relation: "supports", explanation: "A maintenance window exists, although its scope does not match the workstation." },
      { evidenceId: "ev-config-06", relation: "context", explanation: "The approved resolver configuration provides a baseline for checking expected changes." },
      { evidenceId: "ev-endpoint-03", relation: "challenges", explanation: "The process alert needs an explanation that is not yet present in the change record." },
    ],
  },
  {
    id: "telemetry-artifact",
    title: "Possible telemetry or configuration artifact",
    statement: "Some observations may be caused by collection, resolver or configuration behaviour rather than a security incident.",
    confidenceNote: "Alternative worth testing; it does not explain every observation by itself.",
    evidence: [
      { evidenceId: "ev-net-02", relation: "supports", explanation: "The DNS pattern should be checked against resolver and application baselines." },
      { evidenceId: "ev-config-06", relation: "supports", explanation: "A configuration snapshot provides context, but the review is not current." },
      { evidenceId: "ev-auth-01", relation: "challenges", explanation: "The identity sequence is a separate signal that a DNS-only explanation does not resolve." },
    ],
  },
];

export type InvestigationReviewRecord = {
  evidenceId: string;
  reviewed: boolean;
  updatedAt: string;
};

export const INVESTIGATION_REVIEW_STORAGE_KEY = "cyberbreach.investigation.reviewed.v1";

export function getInvestigationReviewStorageKey(userId?: string | null): string {
  const accountId = typeof userId === "string" ? userId.trim() : "";
  return accountId
    ? `${INVESTIGATION_REVIEW_STORAGE_KEY}:account:${accountId}`
    : `${INVESTIGATION_REVIEW_STORAGE_KEY}:guest`;
}

const evidenceIds = new Set(investigationEvidence.map((item) => item.id));

export function validateReviewedEvidence(value: unknown): InvestigationReviewRecord[] {
  if (!Array.isArray(value)) return [];
  const latest = new Map<string, InvestigationReviewRecord>();

  for (const item of value) {
    let evidenceId: string;
    let reviewed: boolean;
    let updatedAt: string;

    if (typeof item === "string") {
      // Migrate the Phase 120–121 string-array format without losing review marks.
      evidenceId = item;
      reviewed = true;
      updatedAt = new Date(0).toISOString();
    } else if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      evidenceId = typeof record.evidenceId === "string" ? record.evidenceId : "";
      reviewed = typeof record.reviewed === "boolean" ? record.reviewed : false;
      updatedAt = typeof record.updatedAt === "string" && Number.isFinite(Date.parse(record.updatedAt))
        ? record.updatedAt
        : new Date(0).toISOString();
    } else {
      continue;
    }

    if (!evidenceIds.has(evidenceId)) continue;
    const next = { evidenceId, reviewed, updatedAt };
    const existing = latest.get(evidenceId);
    if (!existing || Date.parse(next.updatedAt) >= Date.parse(existing.updatedAt)) {
      latest.set(evidenceId, next);
    }
  }

  return investigationEvidence.flatMap((item) => latest.has(item.id) ? [latest.get(item.id)!] : []);
}

export function getHypothesisEvidence(hypothesisId: string) {
  const hypothesis = investigationHypotheses.find((item) => item.id === hypothesisId);
  if (!hypothesis) return [];
  return hypothesis.evidence.flatMap((link) => {
    const evidence = investigationEvidence.find((item) => item.id === link.evidenceId);
    return evidence ? [{ ...link, evidence }] : [];
  });
}
