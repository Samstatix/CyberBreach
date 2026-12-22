export type AlertSeverity = "low" | "medium" | "high" | "critical";
export type AlertConfidence = "low" | "medium" | "high";
export type CorrelationAlert = {
  id: string;
  ruleId: string;
  title: string;
  severity: AlertSeverity;
  confidence: AlertConfidence;
  assetId: string;
  actorId: string | null;
  source: string;
  observedAt: string;
};
export type CorrelationLink = {
  leftAlertId: string;
  rightAlertId: string;
  relation: "same_asset" | "same_actor" | "same_asset_and_actor";
  intervalMinutes: number;
  explanation: string;
};
export type AlertCluster = {
  id: string;
  alertIds: string[];
  assetIds: string[];
  actorIds: string[];
  sourceCount: number;
  ruleCount: number;
  highestSeverity: AlertSeverity;
  confidenceSummary: AlertConfidence;
  priorityScore: number;
  priorityBand: "routine" | "elevated" | "high" | "urgent";
  links: CorrelationLink[];
  caveats: string[];
};
export type CorrelationResult = {
  windowMinutes: number;
  clusters: AlertCluster[];
  uncorrelatedAlertIds: string[];
  summary: { alertsReviewed: number; clustersFound: number; correlatedAlerts: number; independentSources: number };
};

const severityWeight: Record<AlertSeverity, number> = { low: 10, medium: 25, high: 45, critical: 60 };
const confidenceWeight: Record<AlertConfidence, number> = { low: 0, medium: 5, high: 10 };
const severityOrder: AlertSeverity[] = ["low", "medium", "high", "critical"];
const confidenceOrder: AlertConfidence[] = ["low", "medium", "high"];

function validTime(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

function validate(alerts: CorrelationAlert[]): void {
  if (alerts.length > 500) throw new Error("Alert correlation is limited to 500 records");
  const ids = new Set<string>();
  for (const alert of alerts) {
    if (!alert.id?.trim() || !alert.ruleId?.trim() || !alert.title?.trim() ||
      !alert.assetId?.trim() || !alert.source?.trim() || !validTime(alert.observedAt) ||
      (alert.actorId !== null && typeof alert.actorId !== "string") || ids.has(alert.id)) {
      throw new Error("Correlation input contains invalid or duplicate alert records");
    }
    ids.add(alert.id);
  }
}

function priority(alerts: CorrelationAlert[]): { score: number; severity: AlertSeverity; confidence: AlertConfidence; band: AlertCluster["priorityBand"] } {
  const severity = alerts.reduce((best, item) => severityOrder.indexOf(item.severity) > severityOrder.indexOf(best) ? item.severity : best, "low" as AlertSeverity);
  const confidence = alerts.reduce((best, item) => confidenceOrder.indexOf(item.confidence) > confidenceOrder.indexOf(best) ? item.confidence : best, "low" as AlertConfidence);
  const sources = new Set(alerts.map(item => item.source)).size;
  const rules = new Set(alerts.map(item => item.ruleId)).size;
  const score = Math.min(100, severityWeight[severity] + confidenceWeight[confidence] + Math.min(15, Math.max(0, sources - 1) * 5) + Math.min(10, Math.max(0, rules - 1) * 3));
  const band = score >= 75 ? "urgent" : score >= 55 ? "high" : score >= 30 ? "elevated" : "routine";
  return { score, severity, confidence, band };
}

/**
 * Correlates only alerts sharing an asset or non-null actor within the supplied
 * time window. Connected components can be transitively linked; the output
 * explicitly preserves pairwise links and caveats rather than asserting one
 * confirmed incident or common cause.
 */
export function correlateAlerts(alerts: CorrelationAlert[], windowMinutes = 30): CorrelationResult {
  if (!Number.isFinite(windowMinutes) || windowMinutes < 1 || windowMinutes > 1440) {
    throw new Error("Correlation window must be between 1 and 1440 minutes");
  }
  validate(alerts);
  const ordered = [...alerts].sort((a, b) => a.observedAt.localeCompare(b.observedAt) || a.id.localeCompare(b.id));
  const parent = ordered.map((_, index) => index);
  const find = (index: number): number => {
    while (parent[index] !== index) {
      parent[index] = parent[parent[index]];
      index = parent[index];
    }
    return index;
  };
  const unite = (left: number, right: number) => {
    const a = find(left), b = find(right);
    if (a !== b) parent[Math.max(a, b)] = Math.min(a, b);
  };
  const links: CorrelationLink[] = [];
  for (let i = 0; i < ordered.length; i += 1) {
    for (let j = i + 1; j < ordered.length; j += 1) {
      const intervalMinutes = (Date.parse(ordered[j].observedAt) - Date.parse(ordered[i].observedAt)) / 60000;
      if (intervalMinutes > windowMinutes) break;
      const sameAsset = ordered[i].assetId === ordered[j].assetId;
      const sameActor = Boolean(ordered[i].actorId && ordered[j].actorId && ordered[i].actorId === ordered[j].actorId);
      if (!sameAsset && !sameActor) continue;
      const relation = sameAsset && sameActor ? "same_asset_and_actor" : sameAsset ? "same_asset" : "same_actor";
      links.push({
        leftAlertId: ordered[i].id,
        rightAlertId: ordered[j].id,
        relation,
        intervalMinutes,
        explanation: relation === "same_asset_and_actor" ? "Both alerts share the same asset and actor within the selected time window." :
          relation === "same_asset" ? "Both alerts refer to the same asset within the selected time window." :
          "Both alerts refer to the same non-null actor within the selected time window."
      });
      unite(i, j);
    }
  }
  const groups = new Map<number, CorrelationAlert[]>();
  ordered.forEach((alert, index) => {
    const root = find(index);
    const rows = groups.get(root) ?? [];
    rows.push(alert);
    groups.set(root, rows);
  });
  const clusters = [...groups.values()].filter(rows => rows.length > 1).map(rows => {
    const ids = new Set(rows.map(item => item.id));
    const metrics = priority(rows);
    const clusterLinks = links.filter(link => ids.has(link.leftAlertId) && ids.has(link.rightAlertId));
    return {
      id: "COR-" + rows.map(item => item.id).sort().join("-"),
      alertIds: rows.map(item => item.id).sort(),
      assetIds: [...new Set(rows.map(item => item.assetId))].sort(),
      actorIds: [...new Set(rows.map(item => item.actorId).filter((item): item is string => Boolean(item)))].sort(),
      sourceCount: new Set(rows.map(item => item.source)).size,
      ruleCount: new Set(rows.map(item => item.ruleId)).size,
      highestSeverity: metrics.severity,
      confidenceSummary: metrics.confidence,
      priorityScore: metrics.score,
      priorityBand: metrics.band,
      links: clusterLinks,
      caveats: [
        "A correlation cluster is an analyst lead, not proof that alerts share a cause or belong to one incident.",
        "Connected components may include transitive links; inspect each pairwise relationship and timestamp.",
        "Severity and confidence are inherited from supplied alert metadata and are not independently validated.",
        "The priority score is a transparent practice heuristic, not a calibrated risk probability."
      ]
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore || a.id.localeCompare(b.id));
  const correlated = new Set(clusters.flatMap(item => item.alertIds));
  return {
    windowMinutes,
    clusters,
    uncorrelatedAlertIds: ordered.filter(item => !correlated.has(item.id)).map(item => item.id),
    summary: {
      alertsReviewed: ordered.length,
      clustersFound: clusters.length,
      correlatedAlerts: correlated.size,
      independentSources: new Set(ordered.map(item => item.source)).size
    }
  };
}
