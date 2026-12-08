import { describe, expect, it } from "vitest";
import { getAttackSurfaceAssets } from "./attackSurfaceInvestigation";

describe("Guardian attack surface investigation simulator", () => {
  const scenarioIds = ["authentication-anomaly", "public-test-endpoint", "unexpected-data-export"];

  it("provides four distinct fictional assets per scenario", () => {
    for (const scenarioId of scenarioIds) {
      const assets = getAttackSurfaceAssets(scenarioId);
      expect(assets).toHaveLength(4);
      expect(new Set(assets.map((asset) => asset.id)).size).toBe(4);
      for (const asset of assets) {
        expect(asset.name.length).toBeGreaterThan(3);
        expect(asset.owner.length).toBeGreaterThan(3);
        expect(asset.scope.length).toBeGreaterThan(5);
        expect(asset.observedExposure.length).toBeGreaterThan(20);
        expect(asset.evidence.length).toBeGreaterThan(15);
        expect(asset.unknown.length).toBeGreaterThan(15);
        expect(asset.options).toHaveLength(3);
        expect(new Set(asset.options.map((option) => option.id)).size).toBe(3);
        for (const option of asset.options) {
          expect(option.rationale.length).toBeGreaterThan(30);
          expect(option.nextStep.length).toBeGreaterThan(25);
        }
      }
    }
  });

  it("keeps asset inventories scenario-specific", () => {
    const inventories = scenarioIds.map((id) => getAttackSurfaceAssets(id));
    expect(new Set(inventories.map((items) => items[0].name)).size).toBe(3);
  });

  it("returns no assets for an unknown scenario", () => {
    expect(getAttackSurfaceAssets("unknown")).toEqual([]);
  });

  it("does not attach scanning instructions or scoring fields to the inventory", () => {
    const serialized = JSON.stringify(scenarioIds.flatMap(getAttackSurfaceAssets));
    expect(serialized).not.toMatch(/nmap|masscan|port scan|exploit payload/i);
    expect(serialized).not.toMatch(/"score"|"xp"|"probability"|"isCorrect"/i);
  });
});
