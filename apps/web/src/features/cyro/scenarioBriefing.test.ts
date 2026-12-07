import { describe, expect, it } from "vitest";
import { buildScenarioBriefing } from "./scenarioBriefing";
import { guardianPerspectiveScenarios } from "./guardianPerspectiveLab";

describe("scenario stakeholder briefing composer", () => {
  it("creates a concise leadership update without claiming an unconfirmed incident", () => {
    const scenario = guardianPerspectiveScenarios[0];
    const briefing = buildScenarioBriefing(scenario, "leadership");
    expect(briefing).toContain("Leadership Situation Update");
    expect(briefing).toContain(scenario.title);
    expect(briefing).toContain("does not confirm a successful compromise");
    for (const fact of scenario.knownFacts) expect(briefing).toContain(fact);
    for (const unknown of scenario.notEstablished) expect(briefing).toContain(unknown);
    expect(briefing).toContain("Escalation trigger");
    expect(briefing).toContain("Next update");
  });

  it("creates a technical update with timeline, gaps and evidence-led actions", () => {
    const scenario = guardianPerspectiveScenarios[1];
    const briefing = buildScenarioBriefing(scenario, "technical");
    expect(briefing).toContain("Technical Investigation Update");
    for (const event of scenario.timelineEvents) expect(briefing).toContain(event.event);
    for (const gap of scenario.timelineGaps) expect(briefing).toContain(gap);
    for (const step of scenario.synthesis) expect(briefing).toContain(step);
    expect(briefing).toContain("Reassessment threshold");
  });

  it("clearly labels every briefing as a fictional training scenario", () => {
    for (const scenario of guardianPerspectiveScenarios) {
      expect(buildScenarioBriefing(scenario, "technical")).toContain("not a report of a real incident");
      expect(buildScenarioBriefing(scenario, "leadership")).toContain("not a report of a real incident");
    }
  });

  it("produces different levels of detail for the two audiences", () => {
    const scenario = guardianPerspectiveScenarios[2];
    expect(buildScenarioBriefing(scenario, "technical")).not.toBe(buildScenarioBriefing(scenario, "leadership"));
    expect(buildScenarioBriefing(scenario, "technical").length).toBeGreaterThan(buildScenarioBriefing(scenario, "leadership").length);
  });
});
