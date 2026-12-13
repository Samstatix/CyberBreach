import { describe, expect, it } from "vitest";
import { challengeCatalog, getPublishedChallenges } from "../ctf/challengeCatalog";
import { practicalMissions } from "../labs/interactiveMissions";
import { skillTrees } from "./skillTrees";

describe("CyberBreach operator skill trees", () => {
  it("provides nineteen non-empty specialization and practice paths", () => {
    expect(skillTrees).toHaveLength(19);
    expect(skillTrees.every((tree) => tree.nodes.length > 0)).toBe(true);
    expect(new Set(skillTrees.map((tree) => tree.id)).size).toBe(skillTrees.length);
  });

  it("connects the three incident-response missions to one dedicated path", () => {
    const incidentResponse = skillTrees.find((tree) => tree.id === "incident-response");
    expect(incidentResponse).toBeDefined();
    expect(incidentResponse?.nodes.map((node) => node.reference)).toEqual([
      "auth-burst",
      "dns-burst",
      "priv-change",
    ]);
    expect(incidentResponse?.nodes.every((node) => node.kind === "mission")).toBe(true);
  });

  it("connects the Linux path to the simulated authentication-log lab", () => {
    const linux = skillTrees.find((tree) => tree.id === "linux-systems");
    expect(linux?.nodes.filter((node) => node.kind === "lab").map((node) => node.reference)).toEqual([
      "linux-auth-source",
      "linux-listening-ports",
      "linux-default-gateway",
      "linux-current-user",
    ]);
  });

  it("connects all sixteen guided rooms to a dedicated practice progression path", () => {
    const practice = skillTrees.find((tree) => tree.id === "guided-practice");
    const nodes = practice?.nodes ?? [];
    expect(nodes).toHaveLength(16);
    expect(nodes.every((node) => node.kind === "practice")).toBe(true);
    expect(nodes.map((node) => node.reference)).toEqual(practicalMissions.map((mission) => mission.id));
  });

  it("never exposes unpublished challenge drafts through skill trees", () => {
    const challengeReferences = skillTrees.flatMap((tree) =>
      tree.nodes.filter((node) => node.kind === "challenge").map((node) => node.reference)
    );
    const publishedSlugs = new Set(getPublishedChallenges().map((challenge) => challenge.slug));
    const draftSlugs = challengeCatalog.filter((challenge) => challenge.status === "draft").map((challenge) => challenge.slug);
    expect(challengeReferences.every((slug) => publishedSlugs.has(slug))).toBe(true);
    expect(challengeReferences.some((slug) => draftSlugs.includes(slug))).toBe(false);
  });

  it("keeps every skill node identifier unique", () => {
    const ids = skillTrees.flatMap((tree) => tree.nodes.map((node) => node.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
