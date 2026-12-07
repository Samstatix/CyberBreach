import { describe, expect, it } from "vitest";
import { guardianMentorLenses, getGuardianMentorLens, isGuardianMentorPath } from "./guardianMentorLenses";

describe("CYRO Guardian mentor lenses", () => {
  it("provides one distinct learning approach for every canonical Guardian", () => {
    expect(Object.keys(guardianMentorLenses).sort()).toEqual(["phantom", "rogue", "sentinel"]);
    expect(getGuardianMentorLens("sentinel").name).toBe("AEGIS");
    expect(getGuardianMentorLens("phantom").name).toBe("VEX");
    expect(getGuardianMentorLens("rogue").name).toBe("NULL");
  });

  it("provides three reflection questions and a safe practice prompt for every lens", () => {
    for (const lens of Object.values(guardianMentorLenses)) {
      expect(lens.reflectionQuestions).toHaveLength(3);
      expect(lens.practicePrompt.length).toBeGreaterThan(20);
      expect(lens.boundary.length).toBeGreaterThan(20);
    }
  });

  it("keeps authorised testing and curriculum access explicit", () => {
    expect(guardianMentorLenses.phantom.boundary).toContain("permission");
    expect(guardianMentorLenses.sentinel.boundary).toContain("privacy");
    expect(guardianMentorLenses.rogue.boundary).toContain("controlled environment");
  });

  it("accepts only the three canonical Guardian path identifiers", () => {
    expect(isGuardianMentorPath("sentinel")).toBe(true);
    expect(isGuardianMentorPath("phantom")).toBe(true);
    expect(isGuardianMentorPath("rogue")).toBe(true);
    expect(isGuardianMentorPath("admin")).toBe(false);
    expect(isGuardianMentorPath(null)).toBe(false);
  });
});
