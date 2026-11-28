import { describe, expect, it } from "vitest";
import { assessPasswordPolicy, detectIdentityAnomalies, directoryBaseline, directoryResources, directoryUsers, evaluateDirectoryAccess, identityEvents, summarizeDirectoryBaseline } from "./identityLabLogic";

describe("fictional identity and directory-security training", () => {
  it("enforces account state and group-based resource access", () => {
    expect(evaluateDirectoryAccess("u-001", "r-soc").allowed).toBe(true);
    expect(evaluateDirectoryAccess("u-003", "r-hr").allowed).toBe(false);
    expect(evaluateDirectoryAccess("u-005", "r-hr").allowed).toBe(false);
    expect(evaluateDirectoryAccess("unknown", "r-hr").allowed).toBe(false);
    expect(directoryUsers.length).toBeGreaterThan(0);
    expect(directoryResources.length).toBeGreaterThan(0);
  });

  it("evaluates a local password policy without storing or transmitting input", () => {
    const policy = { minLength: 14, requireUpper: true, requireLower: true, requireNumber: true, requireSymbol: true, blockCommon: true };
    expect(assessPasswordPolicy("Welcome123", policy).compliant).toBe(false);
    expect(assessPasswordPolicy("Violet-River-74!Cloud", policy).compliant).toBe(true);
    expect(assessPasswordPolicy("password123", policy).checks.find(item => item.id === "common")?.passed).toBe(false);
  });

  it("detects synthetic service-account and privilege-change anomalies", () => {
    const findings = detectIdentityAnomalies(identityEvents);
    expect(findings).toHaveLength(2);
    expect(findings.every(item => item.severity === "high")).toBe(true);
    expect(findings[0].action).toContain("interactive logon");
  });

  it("summarizes directory hardening gaps", () => {
    const result = summarizeDirectoryBaseline(directoryBaseline);
    expect(result.passed).toBe(2);
    expect(result.gaps).toBe(3);
    expect(result.recommendations).toHaveLength(3);
  });
});
