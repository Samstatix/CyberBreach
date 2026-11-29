import { describe, expect, it } from "vitest";
import { skillTrees } from "./skillTrees";

describe("CyberBreach operator skill trees", () => {
  it("provides thirteen non-empty specialization paths", () => {
    expect(skillTrees).toHaveLength(18);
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

  it("keeps every skill node identifier unique", () => {
    const ids = skillTrees.flatMap((tree) => tree.nodes.map((node) => node.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
