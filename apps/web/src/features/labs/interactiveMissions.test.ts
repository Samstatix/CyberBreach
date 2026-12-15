import { describe, expect, it } from "vitest";
import {
  checkMissionAnswer, getMissionHint, getMissionStages, getPracticalLabContext,
  normalizeMissionAnswer, practicalMissions,
} from "./interactiveMissions";

const expectedIds = [
  "linux", "network", "web", "soc", "forensics", "python",
  "cloud", "identity", "supply-chain", "wireless-iot", "malware", "incident-response",
  "crypto", "reverse", "pwn", "osint",
];

describe("interactive practical mission rooms", () => {
  it("provides sixteen distinct browser-safe investigation rooms", () => {
    expect(practicalMissions.map((mission) => mission.id)).toEqual(expectedIds);
    expect(new Set(practicalMissions.map((mission) => mission.id)).size).toBe(16);
  });

  it("gives every room evidence, progressive hints and a useful debrief", () => {
    for (const mission of practicalMissions) {
      const stages = getMissionStages(mission);
      expect(stages.length).toBeGreaterThanOrEqual(1);
      expect(new Set(stages.map((stage) => stage.id)).size).toBe(stages.length);
      for (const stage of stages) {
        expect(stage.evidence.length).toBeGreaterThanOrEqual(3);
        expect(stage.hints).toHaveLength(3);
        expect(stage.acceptedAnswers.length).toBeGreaterThan(0);
        expect(stage.explanation.length).toBeGreaterThan(40);
        expect(stage.takeaway.length).toBeGreaterThan(20);
      }
    }
  });

  it("provides a foundation warm-up for each CTF discipline that lacked one", () => {
    const warmups = practicalMissions.filter((mission) =>
      ["crypto", "reverse", "pwn", "osint"].includes(mission.id),
    );
    expect(warmups).toHaveLength(4);
    expect(warmups.every((mission) => mission.level === "FOUNDATION")).toBe(true);
    expect(warmups.every((mission) => getMissionStages(mission).length === 1)).toBe(true);
  });

  it("adds six advanced rooms with three sequential checkpoints each", () => {
    const advanced = practicalMissions.filter((mission) => "stages" in mission && mission.stages);
    expect(advanced.map((mission) => mission.id)).toEqual([
      "cloud", "identity", "supply-chain", "wireless-iot", "malware", "incident-response",
    ]);
    for (const mission of advanced) {
      expect(mission.level).toBe("ADVANCED");
      expect(getMissionStages(mission)).toHaveLength(3);
    }
  });

  it("accepts normalized valid answers and rejects incorrect answers at every checkpoint", () => {
    for (const mission of practicalMissions) {
      for (const stage of getMissionStages(mission)) {
        expect(checkMissionAnswer(stage, stage.acceptedAnswers[0])).toBe(true);
        expect(checkMissionAnswer(stage, "not the answer")).toBe(false);
      }
    }
    expect(normalizeMissionAnswer("  Object-Level   Authorization! ")).toBe("object-level authorization");
  });

  it("returns progressive hints and clamps levels", () => {
    const stage = getMissionStages(practicalMissions[0])[0];
    expect(getMissionHint(stage, 0)).toBe(stage.hints[0]);
    expect(getMissionHint(stage, 2)).toBe(stage.hints[2]);
    expect(getMissionHint(stage, 99)).toBe(stage.hints[2]);
  });

  it("provides CYRO only the selected room's first checkpoint context, never answers or hints", () => {
    const existing = getPracticalLabContext("soc");
    expect(existing?.title).toBe("SOC Alert Correlation");
    expect(existing?.task).toContain("Which account");
    expect(existing).not.toHaveProperty("acceptedAnswers");
    expect(existing).not.toHaveProperty("hints");

    const advanced = getPracticalLabContext("cloud");
    expect(advanced?.title).toBe("Cloud Access Review");
    expect(advanced?.task).toContain("Which principal");
    expect(advanced).not.toHaveProperty("stages");
    expect(advanced).not.toHaveProperty("acceptedAnswers");
    expect(advanced).not.toHaveProperty("hints");
    expect(getPracticalLabContext("unknown")).toBeUndefined();
  });
});
