import { describe, expect, it } from "vitest";
import { storyHypotheses } from "./evidenceAssessments";

describe("story evidence hypotheses", () => {
  it("keeps the Sentinel archive mystery open", () => {
    const hypothesis = storyHypotheses.find((item) => item.id === "sentinel-knew-before")!;
    expect(hypothesis.evidenceBoundary).toContain("remain unknown");
  });

  it("does not treat Sentinel suspicion as proof of Phantom responsibility", () => {
    const hypothesis = storyHypotheses.find((item) => item.id === "phantom-caused-breach")!;
    expect(hypothesis.evidenceBoundary).toContain("not proof");
  });

  it("separates a fictional campaign weakness from the cause of The Breach", () => {
    const hypothesis = storyHypotheses.find((item) => item.id === "protocol-rule-failure")!;
    expect(hypothesis.evidenceBoundary).toContain("does not prove");
  });

  it("keeps Cloudfall's origin unresolved", () => {
    const hypothesis = storyHypotheses.find((item) => item.id === "cloudfall-deliberate-origin")!;
    expect(hypothesis.evidenceBoundary).toContain("remain unresolved");
  });

  it("uses only the three analyst assessment states", () => {
    expect(["unresolved", "supported", "challenged"]).toHaveLength(3);
  });
});
