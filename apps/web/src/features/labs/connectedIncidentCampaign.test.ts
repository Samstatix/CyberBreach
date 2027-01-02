import { describe, expect, it } from "vitest";
import {
  assessCampaignDetections,
  assessCampaignEvidence,
  assessCampaignResponse,
  buildConnectedIncidentReport,
  connectedIncidentCampaign,
  getConnectedIncidentAlerts,
  getConnectedIncidentCorrelations,
  getConnectedIncidentEvents,
  getConnectedIncidentProgress,
  getPrimaryIncidentEvents,
  primaryIncidentEvidenceIds,
  campaignDetectionRuleIds,
} from "./connectedIncidentCampaign";

describe("CyberBreach connected incident campaign", () => {
  it("uses one shared, chronologically ordered cross-source evidence stream", () => {
    const events = getConnectedIncidentEvents();
    expect(events.length).toBeGreaterThanOrEqual(10);
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length);
    expect(new Set(events.map((event) => event.source))).toEqual(new Set(["identity", "endpoint", "cloud", "network"]));
    expect(events.map((event) => event.timestamp)).toEqual(
      [...events].map((event) => event.timestamp).sort(),
    );
  });

  it("reconstructs the primary identity incident without absorbing separate event threads", () => {
    const events = getPrimaryIncidentEvents();
    expect(events.map((event) => event.id)).toEqual([...primaryIncidentEvidenceIds]);
    expect(events.every((event) => event.user === "a.rahman")).toBe(true);
    expect(getConnectedIncidentEvents().find((event) => event.id === "EV-010")?.event).toBe("approved_health_check");
  });

  it("correlates the primary identity across identity, endpoint and cloud sources", () => {
    const row = getConnectedIncidentCorrelations().find((item) => item.user === "a.rahman");
    expect(row?.events).toHaveLength(6);
    expect(row?.sources).toEqual(["identity", "endpoint", "cloud"]);
    expect(row?.risk).toBe("critical");
  });

  it("uses the existing detection engine and isolates alerts for the primary identity", () => {
    const alerts = getConnectedIncidentAlerts();
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts.every((alert) => alert.users.includes("a.rahman"))).toBe(true);
    expect(campaignDetectionRuleIds).toEqual(["DET-01", "DET-02", "DET-03", "DET-04", "DET-05"]);
  });

  it("scores complete primary evidence accurately and penalises unrelated evidence", () => {
    const complete = assessCampaignEvidence(primaryIncidentEvidenceIds);
    expect(complete.complete).toBe(true);
    expect(complete.score).toBe(100);
    const noisy = assessCampaignEvidence([...primaryIncidentEvidenceIds, "EV-010"]);
    expect(noisy.complete).toBe(false);
    expect(noisy.unrelatedIds).toContain("EV-010");
    expect(noisy.score).toBeLessThan(100);
  });

  it("requires the relevant identity, endpoint and cloud detections", () => {
    const complete = assessCampaignDetections(campaignDetectionRuleIds);
    expect(complete.complete).toBe(true);
    expect(complete.score).toBe(100);
    const incomplete = assessCampaignDetections(["DET-01", "DET-02", "DET-03"]);
    expect(incomplete.missingIds).toEqual(["DET-04", "DET-05"]);
  });

  it("rewards evidence preservation and proportionate containment while penalising unsafe actions", () => {
    const correct = assessCampaignResponse([
      "preserve-evidence",
      "suspend-account",
      "isolate-endpoint",
      "revoke-cloud-key",
      "notify-owner",
    ]);
    expect(correct.complete).toBe(true);
    expect(correct.containmentOrderValid).toBe(true);
    expect(correct.score).toBe(100);

    const unsafe = assessCampaignResponse([
      "wipe-endpoint",
      "block-health-check",
      "disable-all-cloud-access",
    ]);
    expect(unsafe.complete).toBe(false);
    expect(unsafe.unsafeSelected).toHaveLength(3);
    expect(unsafe.score).toBe(0);
  });

  it("requires evidence preservation to be selected before containment actions", () => {
    const outOfOrder = assessCampaignResponse([
      "suspend-account",
      "preserve-evidence",
      "isolate-endpoint",
      "revoke-cloud-key",
      "notify-owner",
    ]);
    expect(outOfOrder.evidencePreserved).toBe(true);
    expect(outOfOrder.containmentOrderValid).toBe(false);
    expect(outOfOrder.complete).toBe(false);
  });

  it("requires analyst notes before declaring the campaign complete", () => {
    const input = {
      evidenceIds: [...primaryIncidentEvidenceIds],
      detectionRuleIds: [...campaignDetectionRuleIds],
      responseActionIds: [
        "preserve-evidence",
        "suspend-account",
        "isolate-endpoint",
        "revoke-cloud-key",
        "notify-owner",
      ] as const,
    };
    expect(getConnectedIncidentProgress({ ...input, analystNotes: "Too short" }).complete).toBe(false);
    expect(getConnectedIncidentProgress({
      ...input,
      analystNotes: "The evidence supports a suspected identity compromise; preserve logs and validate scope before containment.",
    }).complete).toBe(true);
  });

  it("generates a report with evidence, detection, response and honest simulation limits", () => {
    const report = buildConnectedIncidentReport({
      evidenceIds: [...primaryIncidentEvidenceIds],
      detectionRuleIds: [...campaignDetectionRuleIds],
      responseActionIds: [
        "preserve-evidence",
        "suspend-account",
        "isolate-endpoint",
        "revoke-cloud-key",
        "notify-owner",
      ],
      analystNotes: "The evidence supports a suspected identity compromise. Confirm data access scope with the cloud owner.",
      confidence: "medium",
    });
    expect(report).toContain(connectedIncidentCampaign.title);
    expect(report).toContain("EV-006");
    expect(report).toContain("DET-05");
    expect(report).toContain("FIN-WS-044");
    expect(report).toContain("TRAINING SIMULATION");
    expect(report).toContain("does not establish real-world attribution");
  });
});
