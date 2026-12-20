import type { DatasetInvestigation } from "./datasetInvestigationData.ts";

export type EvidenceEvent = {
  id: string; time: string; actor: string; asset: string; action: string; outcome: string; source: string;
};
export type Hypothesis = { id: string; title: string; prompt: string };
type Decision = { id: string; title: string; feedback: string };
export type CasePlan = { hypotheses: Hypothesis[]; decisions: Decision[]; review: string };
export type Assessment = "supported" | "contradicted" | "inconclusive";
export type Confidence = "low" | "medium" | "high";
export type Claim = { assessment: Assessment; confidence: Confidence; evidence: string[]; rationale: string };
export type InvestigationDraft = {
  pinned: string[];
  claims: Record<string, Claim>;
  decision: string;
  decisionEvidence: string[];
  decisionRationale: string;
  limitations: string;
  nextSteps: string;
};

export const plans: Record<string, CasePlan> = {
  "factory-auth-01": {
    hypotheses: [
      { id: "auth-normal", title: "Legitimate account activity", prompt: "Could the denied sign-ins and later permitted activity be explained by an authorised user?" },
      { id: "auth-misuse", title: "Possible account misuse", prompt: "Does the evidence establish misuse, or merely justify further investigation?" },
    ],
    decisions: [
      { id: "validate", title: "Validate the session with identity and device records", feedback: "Proportionate while compromise is unconfirmed. Seek independent session, device and user verification." },
      { id: "escalate", title: "Escalate for urgent identity review", feedback: "Potentially reasonable if risk is elevated. Explain the evidence and why urgent review is warranted instead of assuming compromise." },
      { id: "close", title: "Close as confirmed benign", feedback: "Premature: a successful sign-in or sign-out alone cannot establish legitimate ownership of the session." },
    ],
    review: "Separate observed access from account ownership. The logs alone do not prove compromise or benign intent."
  },
  "factory-cloud-01": {
    hypotheses: [
      { id: "cloud-approved", title: "Approved maintenance change", prompt: "Could the change and reversal be part of authorised maintenance?" },
      { id: "cloud-drift", title: "Unapproved permission drift", prompt: "What evidence indicates a change and access, and what would establish authorisation?" },
    ],
    decisions: [
      { id: "review", title: "Review change approval and verify effective access", feedback: "Compare the change ticket, policy history and current effective permissions. The sequence does not independently establish intent or causality." },
      { id: "escalate", title: "Escalate to the cloud security owner", feedback: "Reasonable for a high-impact asset; cite the observed permission and access records and specify what remains unknown." },
      { id: "close", title: "Close because a revoke event exists", feedback: "A revoke record does not prove all paths to the resource have been removed." },
    ],
    review: "Distinguish recorded permission operations from effective policy, authorisation and causation."
  },
  "factory-backup-01": {
    hypotheses: [
      { id: "backup-ready", title: "Observed recovery readiness improved", prompt: "Do the observed restore outcomes show improvement for the recorded replicas?" },
      { id: "backup-complete", title: "Full recovery coverage established", prompt: "Do the records establish complete coverage, recovery time and recovery point objectives?" },
    ],
    decisions: [
      { id: "test", title: "Schedule a scoped recovery exercise with measurable objectives", feedback: "Use an approved isolated restore exercise to measure coverage, recovery time and recovery point against requirements." },
      { id: "review", title: "Escalate the failed restore and review later verification", feedback: "Useful if you distinguish the earlier failure from subsequent evidence and avoid assuming the same backup version was tested." },
      { id: "certify", title: "Declare full recovery readiness", feedback: "Premature: isolated successful tests do not establish full coverage or recovery objectives." },
    ],
    review: "Job completion, integrity checks and restore verification answer different questions. The fixture lacks scope and recovery objectives."
  }
};

export function parseEvents(lab: DatasetInvestigation): EvidenceEvent[] {
  const ids = new Set<string>();
  const rows = lab.evidence.flatMap(file => file.content.trim().split("\n").filter(Boolean).map(line => {
    const event = JSON.parse(line) as Omit<EvidenceEvent, "source">;
    if (!event || ["id", "time", "actor", "asset", "action", "outcome"].some(key =>
      typeof event[key as keyof typeof event] !== "string" || !event[key as keyof typeof event]) ||
      !Number.isFinite(Date.parse(event.time)) || ids.has(event.id)) {
      throw new Error("Invalid bundled event");
    }
    ids.add(event.id);
    return { ...event, source: file.name };
  }));
  return rows.sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
}

export function newDraft(): InvestigationDraft {
  return { pinned: [], claims: {}, decision: "", decisionEvidence: [], decisionRationale: "", limitations: "", nextSteps: "" };
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
}

export function assessDraft(draft: InvestigationDraft, plan: CasePlan, events: EvidenceEvent[]) {
  const byId = new Map(events.map(event => [event.id, event]));
  const valid = (ids: string[]) => ids.length > 0 && new Set(ids).size === ids.length && ids.every(id => byId.has(id));
  const timeline = events.filter(event => draft.pinned.includes(event.id));
  const sources = new Set(timeline.map(event => event.source)).size;
  const missing: string[] = [];
  if (!valid(draft.pinned) || timeline.length < 3 || sources < 2) missing.push("Pin at least three events from two sources.");
  for (const hypothesis of plan.hypotheses) {
    const claim = draft.claims[hypothesis.id];
    if (!claim || !["supported", "contradicted", "inconclusive"].includes(claim.assessment) ||
      !["low", "medium", "high"].includes(claim.confidence) ||
      !valid(claim.evidence) || claim.rationale.trim().length < 20)
      missing.push("Assess " + hypothesis.title + " with citations and a substantive rationale.");
  }
  if (!plan.decisions.some(decision => decision.id === draft.decision) ||
    !valid(draft.decisionEvidence) || draft.decisionRationale.trim().length < 20)
    missing.push("Select a response and justify it with evidence.");
  if (draft.limitations.trim().length < 20) missing.push("Document evidence limitations.");
  if (draft.nextSteps.trim().length < 20) missing.push("Document a concrete follow-up plan.");
  return { ready: missing.length === 0, missing, timeline, sources };
}

export function buildHandover(lab: DatasetInvestigation, plan: CasePlan, draft: InvestigationDraft, events: EvidenceEvent[]) {
  const review = assessDraft(draft, plan, events);
  if (!review.ready) throw new Error("Incomplete investigation draft");
  const cite = (ids: string[]) => events.filter(event => ids.includes(event.id));
  return {
    schemaVersion: 1, caseId: lab.id, title: lab.title, sourceDigest: lab.sourceDigest,
    practiceOnly: true, independentlyVerified: false,
    artifacts: lab.evidence.map(({ name, sha256 }) => ({ name, sha256 })),
    timeline: review.timeline,
    hypotheses: plan.hypotheses.map(hypothesis => {
      const claim = draft.claims[hypothesis.id];
      return { title: hypothesis.title, assessment: claim.assessment, confidence: claim.confidence,
        rationale: claim.rationale.trim(), citations: cite(claim.evidence) };
    }),
    response: { action: plan.decisions.find(decision => decision.id === draft.decision)!.title,
      rationale: draft.decisionRationale.trim(), citations: cite(draft.decisionEvidence) },
    limitations: draft.limitations.trim(), nextSteps: draft.nextSteps.trim(),
    reviewStatus: "Structurally complete; analyst conclusions require human review"
  };
}
