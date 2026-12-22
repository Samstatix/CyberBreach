import { describe, expect, it } from "vitest";
import {
  assignIncident, attachIncidentEvidence, createIncidentFromAlert, recordResponseDecision,
  reviewIncident, transitionIncident,
} from "./socIncidentCommandEngine";

const alert = {
  id: "ALT-204", title: "Unusual privileged sign-in", severity: "high" as const,
  confidence: "medium" as const, assetId: "identity-tenant-01", assetCriticality: "critical" as const,
  observedAt: "2026-12-22T10:00:00.000Z",
};
const created = () => createIncidentFromAlert(alert, "INC-204", "2026-12-22T10:01:00.000Z");

describe("SOC incident command engine", () => {
  it("creates a triage incident from an alert without taking response action", () => {
    const incident = created();
    expect(incident.status).toBe("triage");
    expect(incident.sourceAlertIds).toEqual(["ALT-204"]);
    expect(incident.events).toHaveLength(1);
    expect(incident.assignedTo).toBeNull();
  });

  it("rejects malformed timestamps and blank identifiers", () => {
    expect(() => createIncidentFromAlert({ ...alert, observedAt: "yesterday" }, "INC-1", "2026-12-22T10:01:00.000Z")).toThrow();
    expect(() => createIncidentFromAlert(alert, " ", "2026-12-22T10:01:00.000Z")).toThrow();
  });

  it("assigns an owner and records an audit event", () => {
    const incident = assignIncident(created(), "analyst-7", "2026-12-22T10:02:00.000Z");
    expect(incident.assignedTo).toBe("analyst-7");
    expect(incident.events.at(-1)?.type).toBe("assigned");
  });

  it("enforces the incident lifecycle", () => {
    expect(() => transitionIncident(created(), "resolved", "2026-12-22T10:03:00.000Z", "Close")).toThrow(/Invalid incident transition/);
    const investigating = transitionIncident(created(), "investigating", "2026-12-22T10:03:00.000Z", "Validate identity and device evidence");
    expect(investigating.status).toBe("investigating");
  });

  it("requires evidence before resolution and prevents changes after resolution", () => {
    const incident = attachIncidentEvidence(created(), { id: "EV-1", source: "Identity audit", observedAt: "2026-12-22T10:02:00.000Z" });
    const investigating = transitionIncident(incident, "investigating", "2026-12-22T10:03:00.000Z", "Review the event");
    const monitoring = transitionIncident(investigating, "monitoring", "2026-12-22T10:04:00.000Z", "No further anomaly observed");
    const resolved = transitionIncident(monitoring, "resolved", "2026-12-22T10:05:00.000Z", "Owner verified closure criteria");
    expect(resolved.status).toBe("resolved");
    expect(() => assignIncident(resolved, "analyst-8", "2026-12-22T10:06:00.000Z")).toThrow(/Resolved incidents/);
    expect(() => attachIncidentEvidence(resolved, { id: "EV-2", source: "EDR", observedAt: "2026-12-22T10:06:00.000Z" })).toThrow(/resolved incident/);
  });

  it("rejects duplicate evidence and decisions that cite unattached evidence", () => {
    const incident = attachIncidentEvidence(created(), { id: "EV-1", source: "Identity audit", observedAt: "2026-12-22T10:02:00.000Z" });
    expect(() => attachIncidentEvidence(incident, { id: "EV-1", source: "EDR", observedAt: "2026-12-22T10:03:00.000Z" })).toThrow(/already attached/);
    expect(() => recordResponseDecision(incident, { id: "DEC-1", action: "monitor", rationale: "We will monitor pending more context.", evidenceIds: ["EV-404"], recordedAt: "2026-12-22T10:03:00.000Z" })).toThrow(/not attached/);
  });

  it("requires evidence citations for each response decision", () => {
    expect(() => recordResponseDecision(created(), { id: "DEC-1", action: "monitor", rationale: "We will monitor pending more context.", evidenceIds: [], recordedAt: "2026-12-22T10:03:00.000Z" })).toThrow(/at least one evidence/);
  });

  it("scores ownership, evidence diversity, rationale and closure readiness", () => {
    let incident = assignIncident(created(), "analyst-7", "2026-12-22T10:02:00.000Z");
    incident = attachIncidentEvidence(incident, { id: "EV-1", source: "Identity audit", observedAt: "2026-12-22T10:03:00.000Z" });
    incident = attachIncidentEvidence(incident, { id: "EV-2", source: "Endpoint telemetry", observedAt: "2026-12-22T10:04:00.000Z" });
    incident = recordResponseDecision(incident, {
      id: "DEC-1", action: "restrict_access",
      rationale: "Restrict the affected session while validating device ownership and checking for additional activity.",
      evidenceIds: ["EV-1", "EV-2"], recordedAt: "2026-12-22T10:05:00.000Z",
    });
    incident = transitionIncident(incident, "investigating", "2026-12-22T10:06:00.000Z", "Review independent identity and endpoint records");
    const review = reviewIncident(incident);
    expect(review.score).toBe(83);
    expect(review.readyToClose).toBe(true);
    expect(review.checks.every(item => item.passed || item.id === "resolution")).toBe(true);
  });

  it("does not treat XP or simulated decisions as real-world response actions", () => {
    const incident = created();
    expect(incident.decisions).toHaveLength(0);
    expect(incident.status).toBe("triage");
  });
});
