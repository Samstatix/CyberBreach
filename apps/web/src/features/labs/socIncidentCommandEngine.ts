export type AlertSeverity = "low" | "medium" | "high" | "critical";
export type AlertConfidence = "low" | "medium" | "high";
export type IncidentStatus = "triage" | "investigating" | "contained" | "monitoring" | "resolved";
export type ResponseAction = "preserve_evidence" | "monitor" | "restrict_access" | "isolate_asset" | "disable_identity" | "close_as_benign";

export type AlertSnapshot = {
  id: string;
  title: string;
  severity: AlertSeverity;
  confidence: AlertConfidence;
  assetId: string;
  assetCriticality: "low" | "medium" | "high" | "critical";
  observedAt: string;
};

export type EvidenceReference = {
  id: string;
  source: string;
  observedAt: string;
};

export type ResponseDecision = {
  id: string;
  action: ResponseAction;
  rationale: string;
  evidenceIds: string[];
  recordedAt: string;
};

export type IncidentEvent = {
  id: string;
  type: "created" | "assigned" | "evidence_attached" | "decision_recorded" | "status_changed";
  at: string;
  summary: string;
};

export type SocIncident = {
  schemaVersion: 1;
  id: string;
  title: string;
  severity: AlertSeverity;
  confidence: AlertConfidence;
  assetId: string;
  assetCriticality: AlertSnapshot["assetCriticality"];
  status: IncidentStatus;
  assignedTo: string | null;
  sourceAlertIds: string[];
  evidence: EvidenceReference[];
  decisions: ResponseDecision[];
  events: IncidentEvent[];
  createdAt: string;
  updatedAt: string;
};

const transitions: Record<IncidentStatus, IncidentStatus[]> = {
  triage: ["investigating"],
  investigating: ["contained", "monitoring"],
  contained: ["monitoring", "investigating"],
  monitoring: ["investigating", "resolved"],
  resolved: [],
};

function requireText(value: string, label: string, max = 240): string {
  const clean = value.trim();
  if (!clean || clean.length > max) throw new Error(label + " must contain 1–" + max + " characters");
  return clean;
}

function requireIso(value: string, label: string): string {
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new Error(label + " must be a UTC ISO timestamp");
  }
  return value;
}

function event(id: string, type: IncidentEvent["type"], at: string, summary: string): IncidentEvent {
  return { id, type, at: requireIso(at, "Event time"), summary: requireText(summary, "Event summary") };
}

export function createIncidentFromAlert(alert: AlertSnapshot, incidentId: string, at: string): SocIncident {
  const id = requireText(incidentId, "Incident ID", 80);
  const alertId = requireText(alert.id, "Alert ID", 80);
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(alert.observedAt) || !Number.isFinite(Date.parse(alert.observedAt))) {
    throw new Error("Alert observedAt must be a UTC ISO timestamp");
  }
  const createdAt = requireIso(at, "Creation time");
  return {
    schemaVersion: 1,
    id,
    title: requireText(alert.title, "Alert title"),
    severity: alert.severity,
    confidence: alert.confidence,
    assetId: requireText(alert.assetId, "Asset ID", 120),
    assetCriticality: alert.assetCriticality,
    status: "triage",
    assignedTo: null,
    sourceAlertIds: [alertId],
    evidence: [],
    decisions: [],
    events: [event(id + ":created", "created", createdAt, "Incident created from alert " + alertId)],
    createdAt,
    updatedAt: createdAt,
  };
}

export function assignIncident(incident: SocIncident, analystId: string, at: string): SocIncident {
  const assignee = requireText(analystId, "Analyst ID", 120);
  const timestamp = requireIso(at, "Assignment time");
  if (incident.status === "resolved") throw new Error("Resolved incidents cannot be reassigned");
  return {
    ...incident,
    assignedTo: assignee,
    updatedAt: timestamp,
    events: [...incident.events, event(incident.id + ":assigned:" + incident.events.length, "assigned", timestamp, "Assigned to " + assignee)],
  };
}

export function transitionIncident(incident: SocIncident, next: IncidentStatus, at: string, reason: string): SocIncident {
  const timestamp = requireIso(at, "Transition time");
  const note = requireText(reason, "Transition reason", 500);
  if (!transitions[incident.status].includes(next)) throw new Error("Invalid incident transition: " + incident.status + " → " + next);
  if (next === "resolved" && incident.evidence.length === 0) throw new Error("At least one evidence reference is required before resolution");
  return {
    ...incident,
    status: next,
    updatedAt: timestamp,
    events: [...incident.events, event(incident.id + ":status:" + incident.events.length, "status_changed", timestamp, incident.status + " → " + next + ": " + note)],
  };
}

export function attachIncidentEvidence(incident: SocIncident, evidence: EvidenceReference): SocIncident {
  const id = requireText(evidence.id, "Evidence ID", 120);
  const source = requireText(evidence.source, "Evidence source", 120);
  const observedAt = requireIso(evidence.observedAt, "Evidence time");
  if (incident.status === "resolved") throw new Error("Cannot attach evidence to a resolved incident");
  if (incident.evidence.some(item => item.id === id)) throw new Error("Evidence reference already attached");
  return {
    ...incident,
    evidence: [...incident.evidence, { id, source, observedAt }],
    updatedAt: observedAt,
    events: [...incident.events, event(incident.id + ":evidence:" + incident.events.length, "evidence_attached", observedAt, "Attached evidence " + id + " from " + source)],
  };
}

export function recordResponseDecision(incident: SocIncident, decision: ResponseDecision): SocIncident {
  const id = requireText(decision.id, "Decision ID", 120);
  const rationale = requireText(decision.rationale, "Decision rationale", 1000);
  const recordedAt = requireIso(decision.recordedAt, "Decision time");
  if (incident.status === "resolved") throw new Error("Cannot add a response decision to a resolved incident");
  if (incident.decisions.some(item => item.id === id)) throw new Error("Decision ID already exists");
  const evidenceIds = [...new Set(decision.evidenceIds.map(value => requireText(value, "Evidence ID", 120)))];
  if (evidenceIds.length === 0) throw new Error("A response decision must cite at least one evidence reference");
  const known = new Set(incident.evidence.map(item => item.id));
  if (evidenceIds.some(value => !known.has(value))) throw new Error("Decision cites evidence that is not attached to this incident");
  return {
    ...incident,
    decisions: [...incident.decisions, { id, action: decision.action, rationale, evidenceIds, recordedAt }],
    updatedAt: recordedAt,
    events: [...incident.events, event(incident.id + ":decision:" + incident.events.length, "decision_recorded", recordedAt, "Recorded " + decision.action + " decision")],
  };
}

export type IncidentReview = {
  score: number;
  maximum: 100;
  checks: Array<{ id: string; label: string; passed: boolean; feedback: string }>;
  readyToClose: boolean;
};

export function reviewIncident(incident: SocIncident): IncidentReview {
  const independentSources = new Set(incident.evidence.map(item => item.source)).size;
  const latestDecision = incident.decisions[incident.decisions.length - 1];
  const checks = [
    { id: "owner", label: "Named incident owner", passed: Boolean(incident.assignedTo), feedback: incident.assignedTo ? "An accountable analyst is assigned." : "Assign an analyst to establish ownership." },
    { id: "evidence", label: "Evidence references", passed: incident.evidence.length >= 2, feedback: incident.evidence.length >= 2 ? "The case cites multiple evidence records." : "Attach at least two evidence records before drawing a strong conclusion." },
    { id: "sources", label: "Independent evidence sources", passed: independentSources >= 2, feedback: independentSources >= 2 ? "Evidence comes from at least two source types." : "Seek corroboration from a second independent source." },
    { id: "decision", label: "Evidence-backed response decision", passed: Boolean(latestDecision), feedback: latestDecision ? "A response decision is recorded." : "Record a proportionate decision with evidence citations." },
    { id: "rationale", label: "Decision rationale", passed: Boolean(latestDecision && latestDecision.rationale.trim().length >= 40), feedback: latestDecision && latestDecision.rationale.trim().length >= 40 ? "The rationale provides enough context for peer review." : "Explain why the action is proportionate, what evidence supports it and what remains uncertain." },
    { id: "resolution", label: "Resolution state", passed: incident.status === "resolved", feedback: incident.status === "resolved" ? "The incident is marked resolved." : "Complete investigation and monitoring before resolving the case." },
  ];
  const score = Math.round(checks.filter(item => item.passed).length / checks.length * 100);
  return { score, maximum: 100, checks, readyToClose: checks.slice(0, 5).every(item => item.passed) && incident.evidence.length > 0 };
}
