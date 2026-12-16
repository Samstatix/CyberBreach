import { describe, expect, it } from "vitest";
import { originalEvidenceLabs } from "./originalEvidenceLabData";

describe("original evidence lab library", () => {
  it("contains twenty uniquely identified, multi-step labs", () => {
    expect(originalEvidenceLabs).toHaveLength(20);
    expect(new Set(originalEvidenceLabs.map(lab => lab.id)).size).toBe(20);
    for (const lab of originalEvidenceLabs) {
      expect(lab.tasks).toHaveLength(4);
      expect(lab.evidence.length).toBeGreaterThan(0);
      expect(lab.objectives.length).toBeGreaterThanOrEqual(2);
      expect(lab.rubric.criteria.length).toBeGreaterThanOrEqual(3);
      expect(lab.evidence.every(file => file.content.length >= 20)).toBe(true);
    }
  });

  it("covers a broad range of security disciplines", () => {
    const disciplines = new Set(originalEvidenceLabs.map(lab => lab.discipline));
    for (const expected of ["forensics","network","blue_team","web","api","cloud","devsecops","ai_security","iot","grc"]) {
      expect(disciplines.has(expected)).toBe(true);
    }
  });

  it("does not embed private answers in public browser data", () => {
    for (const lab of originalEvidenceLabs) {
      expect(JSON.stringify(lab).toLowerCase()).not.toContain("answer_key");
      expect(JSON.stringify(lab).toLowerCase()).not.toContain("correct_answer");
    }
  });
});
