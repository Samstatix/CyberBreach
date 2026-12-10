import { describe, expect, it } from "vitest";
import {
  challengeCatalog, findChallenge, getChallengeCounts, getChallengesForCategory,
  getPublishedChallenges,
} from "./challengeCatalog";

const categories = ["web-exploitation", "cryptography", "reverse-engineering", "binary-exploitation", "forensics", "osint-misc"] as const;

describe("CyberBreach CTF catalogue", () => {
  it("keeps thirty published challenges across the six agreed disciplines", () => {
    for (const category of categories) expect(getChallengesForCategory(category)).toHaveLength(5);
    expect(getPublishedChallenges()).toHaveLength(30);
    expect(getChallengeCounts()).toEqual({ total: 30, medium: 12, hard: 12, expert: 6 });
  });

  it("covers medium, hard and expert reasoning in every published category", () => {
    for (const category of categories) {
      expect(new Set(getChallengesForCategory(category).map((challenge) => challenge.difficulty))).toEqual(new Set(["medium", "hard", "expert"]));
    }
  });

  it("has unique ids and slugs, progressive hints and explicit safety scope", () => {
    expect(new Set(challengeCatalog.map((challenge) => challenge.id)).size).toBe(challengeCatalog.length);
    expect(new Set(challengeCatalog.map((challenge) => challenge.slug)).size).toBe(challengeCatalog.length);
    for (const challenge of challengeCatalog) {
      expect(challenge.hints).toHaveLength(3);
      expect(challenge.safety.length).toBeGreaterThan(20);
      expect(challenge.points).toBeGreaterThan(0);
      expect(challenge.artifact).not.toContain("CB{");
      expect(challenge).not.toHaveProperty("flag");
      expect(challenge).not.toHaveProperty("walkthrough");
      expect(challenge).not.toHaveProperty("flagHash");
    }
  });

  it("keeps twelve expert challenges in draft until private answers are provisioned", () => {
    const drafts = challengeCatalog.filter((challenge) => challenge.status === "draft");
    expect(drafts).toHaveLength(12);
    expect(new Set(drafts.map((challenge) => challenge.category))).toEqual(new Set(categories));
    for (const draft of drafts) {
      expect(draft.difficulty).toBe("expert");
      expect([500, 600]).toContain(draft.points);
      expect(draft.hints).toHaveLength(3);
      expect(draft.status).toBe("draft");
      expect(getChallengesForCategory(draft.category)).not.toContain(draft);
      expect(findChallenge(draft.slug)).toBeUndefined();
    }
  });
});
