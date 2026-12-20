import type { EvidenceEvent } from "./investigationEngine";
import type { DetectionFinding } from "./investigationDetection";
import type { MitreCandidate } from "./investigationMitre";

export type ReconstructedEvent = {
  event: EvidenceEvent;
  sequence: number;
  detectionRuleIds: string[];
  mitreCandidateIds: string[];
};
export type EntitySequence = {
  entityType: "actor" | "asset";
  entity: string;
  eventIds: string[];
  firstSeen: string;
  lastSeen: string;
};
export type IncidentReconstruction = {
  schemaVersion: 1;
  title: string;
  generatedAt: string;
  scope: {
    eventCount: number;
    sourceCount: number;
    firstSeen: string | null;
    lastSeen: string | null;
  };
  timeline: ReconstructedEvent[];
  entitySequences: EntitySequence[];
  detectionReferences: Array<{ ruleId: string; eventIds: string[] }>;
  mitreReferences: Array<{ techniqueId: string; eventIds: string[] }>;
  interpretation: string[];
};

const MAX_EVENTS = 1000;

/**
 * Produces a deterministic, evidence-linked reconstruction from supplied events.
 * It orders records and overlays rule/candidate references. It does not infer
 * causality, attacker identity, intent, or a single incident from proximity.
 */
export function buildIncidentReconstruction(
  events: EvidenceEvent[],
  findings: DetectionFinding[],
  candidates: MitreCandidate[],
  title = "Evidence reconstruction"
): IncidentReconstruction {
  if (events.length > MAX_EVENTS) throw new Error("Incident reconstruction is limited to 1000 events");
  if (!title.trim() || title.length > 160) throw new Error("Reconstruction title must be 1 to 160 characters");
  const ids = new Set<string>();
  for (const event of events) {
    if (!event.id || ids.has(event.id) || !event.source || !event.actor || !event.asset ||
      !Number.isFinite(Date.parse(event.time)) || !Number.isFinite(Date.parse(event.time)) ||
      !["id", "time", "actor", "asset", "action", "outcome", "source"].every(key => typeof event[key as keyof EvidenceEvent] === "string")) {
      throw new Error("Incident reconstruction contains invalid or duplicate events");
    }
    ids.add(event.id);
  }
  const validRefs = (eventIds: string[]) => eventIds.every(id => ids.has(id));
  for (const finding of findings) {
    if (!validRefs(finding.matchedEventIds)) throw new Error("Detection finding references an unknown event");
  }
  for (const candidate of candidates) {
    if (!validRefs(candidate.evidenceIds)) throw new Error("ATT&CK candidate references an unknown event");
  }
  const ordered = [...events].sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
  const timeline = ordered.map((event, index) => ({
    event,
    sequence: index + 1,
    detectionRuleIds: findings.filter(finding => finding.matchedEventIds.includes(event.id)).map(finding => finding.ruleId).sort(),
    mitreCandidateIds: candidates.filter(candidate => candidate.evidenceIds.includes(event.id)).map(candidate => candidate.techniqueId).sort()
  }));
  const sequences: EntitySequence[] = [];
  const addSequences = (entityType: "actor" | "asset") => {
    const groups = new Map<string, EvidenceEvent[]>();
    for (const event of ordered) {
      const entity = event[entityType];
      const rows = groups.get(entity) ?? [];
      rows.push(event);
      groups.set(entity, rows);
    }
    for (const [entity, rows] of groups) sequences.push({
      entityType, entity, eventIds: rows.map(row => row.id),
      firstSeen: rows[0].time, lastSeen: rows[rows.length - 1].time
    });
  };
  addSequences("actor");
  addSequences("asset");
  sequences.sort((a, b) => a.entityType.localeCompare(b.entityType) || a.entity.localeCompare(b.entity));
  return {
    schemaVersion: 1,
    title: title.trim(),
    generatedAt: new Date().toISOString(),
    scope: {
      eventCount: ordered.length,
      sourceCount: new Set(ordered.map(event => event.source)).size,
      firstSeen: ordered[0]?.time ?? null,
      lastSeen: ordered[ordered.length - 1]?.time ?? null
    },
    timeline,
    entitySequences: sequences,
    detectionReferences: findings.map(finding => ({ ruleId: finding.ruleId, eventIds: [...finding.matchedEventIds] })),
    mitreReferences: candidates.map(candidate => ({ techniqueId: candidate.techniqueId, eventIds: [...candidate.evidenceIds] })),
    interpretation: [
      "This reconstruction is a chronological arrangement of supplied records, not proof that all records belong to one incident.",
      "Detection references identify rule matches; they do not establish malicious activity.",
      "ATT&CK references are candidates for analyst review, not confirmed techniques.",
      "Shared actors, assets or nearby timestamps indicate recorded relationships only; they do not prove causation or common control.",
      "The output is limited by the completeness, accuracy and provenance of the supplied evidence."
    ]
  };
}
