import type { EvidenceEvent } from "./investigationEngine";

export type CorrelationNode = {
  id: string;
  kind: "actor" | "asset" | "event";
  label: string;
  eventCount: number;
};
export type CorrelationEdge = {
  id: string;
  from: string;
  to: string;
  kind: "performed" | "same_actor_sequence" | "same_asset_sequence";
  evidenceIds: string[];
  intervalMinutes: number | null;
  interpretation: "directly_observed" | "temporal_association";
};
export type CorrelationGraph = {
  nodes: CorrelationNode[];
  edges: CorrelationEdge[];
  summary: { actors: number; assets: number; events: number; temporalAssociations: number };
};

const DEFAULT_WINDOW_MINUTES = 15;
const MAX_EVENTS = 1000;

/**
 * Builds an explainable graph from already parsed evidence.
 * Direct edges encode fields present in a record. Sequence edges only encode
 * shared actor/asset and time proximity; they never assert causation.
 */
export function buildCorrelationGraph(
  events: EvidenceEvent[],
  windowMinutes = DEFAULT_WINDOW_MINUTES
): CorrelationGraph {
  if (!Number.isFinite(windowMinutes) || windowMinutes < 0 || windowMinutes > 1440) {
    throw new Error("Correlation window must be between 0 and 1440 minutes");
  }
  if (events.length > MAX_EVENTS) throw new Error("Correlation graph is limited to 1000 events");
  const ids = new Set<string>();
  const nodes = new Map<string, CorrelationNode>();
  const edges: CorrelationEdge[] = [];
  const actorEvents = new Map<string, EvidenceEvent[]>();
  const assetEvents = new Map<string, EvidenceEvent[]>();

  for (const event of events) {
    if (!event.id || !event.actor || !event.asset || !Number.isFinite(Date.parse(event.time)) || ids.has(event.id)) {
      throw new Error("Correlation input contains invalid or duplicate events");
    }
    ids.add(event.id);
    const actorId = "actor:" + event.actor;
    const assetId = "asset:" + event.asset;
    nodes.set(actorId, { id: actorId, kind: "actor", label: event.actor, eventCount: (nodes.get(actorId)?.eventCount ?? 0) + 1 });
    nodes.set(assetId, { id: assetId, kind: "asset", label: event.asset, eventCount: (nodes.get(assetId)?.eventCount ?? 0) + 1 });
    nodes.set("event:" + event.id, { id: "event:" + event.id, kind: "event", label: event.id, eventCount: 1 });
    edges.push({
      id: "performed:" + event.id, from: "actor:" + event.actor, to: "asset:" + event.asset,
      kind: "performed", evidenceIds: [event.id], intervalMinutes: null, interpretation: "directly_observed"
    });
    const actorList = actorEvents.get(event.actor) ?? [];
    actorList.push(event); actorEvents.set(event.actor, actorList);
    const assetList = assetEvents.get(event.asset) ?? [];
    assetList.push(event); assetEvents.set(event.asset, assetList);
  }

  const addSequences = (groups: Map<string, EvidenceEvent[]>, kind: "same_actor_sequence" | "same_asset_sequence") => {
    for (const [entity, rows] of groups) {
      rows.sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
      for (let index = 1; index < rows.length; index += 1) {
        const previous = rows[index - 1], current = rows[index];
        const intervalMinutes = (Date.parse(current.time) - Date.parse(previous.time)) / 60000;
        if (intervalMinutes < 0 || intervalMinutes > windowMinutes) continue;
        edges.push({
          id: kind + ":" + entity + ":" + previous.id + ":" + current.id,
          from: "event:" + previous.id, to: "event:" + current.id, kind,
          evidenceIds: [previous.id, current.id], intervalMinutes,
          interpretation: "temporal_association"
        });
      }
    }
  };
  addSequences(actorEvents, "same_actor_sequence");
  addSequences(assetEvents, "same_asset_sequence");

  const sortedNodes = [...nodes.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.label.localeCompare(b.label));
  const sortedEdges = edges.sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
  return {
    nodes: sortedNodes,
    edges: sortedEdges,
    summary: {
      actors: sortedNodes.filter(node => node.kind === "actor").length,
      assets: sortedNodes.filter(node => node.kind === "asset").length,
      events: events.length,
      temporalAssociations: sortedEdges.filter(edge => edge.interpretation === "temporal_association").length
    }
  };
}
