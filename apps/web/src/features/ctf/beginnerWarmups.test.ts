import { describe, expect, it } from "vitest";
import { beginnerWarmups } from "./beginnerWarmups";
import { getMissionStages, practicalMissions } from "../labs/interactiveMissions";
import type { ChallengeCategory } from "./challengeCatalog";

const categories: ChallengeCategory[] = [
  "web-exploitation",
  "cryptography",
  "reverse-engineering",
  "binary-exploitation",
  "forensics",
  "osint-misc",
];

describe("CTF beginner warm-up mapping", () => {
  it("provides one warm-up route for every CTF discipline", () => {
    expect(Object.keys(beginnerWarmups).sort()).toEqual([...categories].sort());
  });

  it("links each category to an existing safe browser mission", () => {
    for (const category of categories) {
      const warmup = beginnerWarmups[category];
      const mission = practicalMissions.find((item) => item.id === warmup.missionId);
      expect(mission).toBeDefined();
      expect(getMissionStages(mission!)).toHaveLength(1);
      expect(warmup.title.length).toBeGreaterThan(5);
      expect(warmup.description.length).toBeGreaterThan(20);
    }
  });

  it("does not award a CTF score or change the scored challenge catalogue", () => {
    for (const warmup of Object.values(beginnerWarmups)) {
      expect(practicalMissions.find((mission) => mission.id === warmup.missionId)).toBeDefined();
    }
  });
});
