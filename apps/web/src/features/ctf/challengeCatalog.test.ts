import { describe, expect, it } from "vitest";
import {
  challengeCatalog, findChallenge, getChallengeCounts, getChallengesForCategory,
  getPublishedChallenges,
} from "./challengeCatalog";

const legacyCategories = ["web-exploitation", "cryptography", "reverse-engineering", "binary-exploitation", "forensics", "osint-misc"] as const;
const categories = [
  ...legacyCategories,
  "network-protocol-analysis",
  "cloud-container-devsecops",
  "ics-iot-security",
  "ai-llm-security",
] as const;

describe("CyberBreach CTF catalogue", () => {
  it("defines ten disciplines for the scaled CTF catalogue", () => {
    expect(categories).toHaveLength(10);
    expect(new Set(categories).size).toBe(10);
  });

  it("counts the published catalogue correctly before and after the beginner release gate", () => {
    const published = getPublishedChallenges();
    const easyPublished = published.filter((challenge) => challenge.difficulty === "easy");
    for (const category of legacyCategories) {
      const categoryEasy = easyPublished.filter((challenge) => challenge.category === category).length;
      expect(getChallengesForCategory(category)).toHaveLength(5 + categoryEasy);
    }
    expect(published).toHaveLength(30 + easyPublished.length);
    expect(getChallengeCounts()).toEqual({
      total: 30 + easyPublished.length,
      easy: easyPublished.length,
      medium: 12,
      hard: 12,
      expert: 6,
    });
  });

  it("covers all three existing tiers in every category and easy when that batch is released", () => {
    for (const category of categories) {
      const difficulties = new Set(getChallengesForCategory(category).map((challenge) => challenge.difficulty));
      expect(difficulties.has("medium")).toBe(true);
      expect(difficulties.has("hard")).toBe(true);
      expect(difficulties.has("expert")).toBe(true);
      const hasPublishedEasy = challengeCatalog.some(
        (challenge) => challenge.category === category && challenge.difficulty === "easy" && challenge.status !== "draft",
      );
      expect(difficulties.has("easy")).toBe(hasPublishedEasy);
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

  it("authors twelve easy challenges, two per discipline, and hides only unreleased entries", () => {
    const beginnerEntries = challengeCatalog.filter((challenge) => challenge.difficulty === "easy");
    expect(beginnerEntries).toHaveLength(12);
    for (const category of categories) {
      expect(beginnerEntries.filter((challenge) => challenge.category === category)).toHaveLength(2);
    }
    for (const challenge of beginnerEntries) {
      expect(challenge.points).toBe(75);
      expect(challenge.estimatedMinutes).toBeGreaterThanOrEqual(10);
      expect(challenge.estimatedMinutes).toBeLessThanOrEqual(20);
      expect(challenge.hints).toHaveLength(3);
      expect(challenge.artifact.length).toBeGreaterThan(100);
      expect(challenge.objective.length).toBeGreaterThan(20);
      expect(challenge.safety.length).toBeGreaterThan(30);
      expect(challenge.artifact).not.toContain("CB{");
      expect(challenge).not.toHaveProperty("flag");
      expect(challenge).not.toHaveProperty("walkthrough");
      const proofTokens = [...challenge.artifact.matchAll(/proof_b64=([A-Za-z0-9+/=]+)/g)].map((match) => match[1]);
      if (challenge.difficulty === "easy") {
        const decodedFlags = proofTokens
          .map((token) => Buffer.from(token, "base64").toString("utf8"))
          .filter((value) => /^CB\{[a-f0-9]{32}\}$/.test(value));
        expect(proofTokens.length).toBeGreaterThanOrEqual(3);
        expect(decodedFlags).toHaveLength(1);
      }
      if (challenge.status === "draft") {
        expect(getChallengesForCategory(challenge.category)).not.toContain(challenge);
        expect(findChallenge(challenge.slug)).toBeUndefined();
      } else {
        expect(findChallenge(challenge.slug)).toBeDefined();
      }
    }
  });

  it("keeps six new expert challenges in draft until private answers are provisioned", () => {
    const drafts = challengeCatalog.filter((challenge) => challenge.status === "draft" && challenge.difficulty === "expert");
    expect(drafts).toHaveLength(6);
    expect(new Set(drafts.map((challenge) => challenge.category))).toEqual(new Set(legacyCategories));
    for (const draft of drafts) {
      expect(draft.difficulty).toBe("expert");
      expect(draft.points).toBe(500);
      expect(draft.hints).toHaveLength(3);
      expect(draft.status).toBe("draft");
      expect(getChallengesForCategory(draft.category)).not.toContain(draft);
      expect(findChallenge(draft.slug)).toBeUndefined();
    }
  });
});
