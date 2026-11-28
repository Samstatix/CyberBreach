import { describe, expect, it } from "vitest";
import { buildInfrastructureReport, evaluateFirewall, inspectTrainingHost, linuxPermissionSamples, summarizeWindowsBaseline, trainingHosts, windowsBaseline } from "./infrastructureLabLogic";

describe("fixed-data infrastructure security labs", () => {
  it("enumerates only known training hosts and their synthetic services", () => {
    expect(trainingHosts).toHaveLength(3);
    expect(inspectTrainingHost("10.20.0.20")?.services.map((service) => service.port)).toContain(5432);
    expect(inspectTrainingHost("192.0.2.1")).toBeNull();
  });

  it("applies firewall rules in order and defaults to deny", () => {
    const rules = [
      { id: "deny-db", action: "deny" as const, protocol: "tcp" as const, port: 5432, source: "any" },
      { id: "allow-web", action: "allow" as const, protocol: "tcp" as const, port: 443, source: "any" },
    ];
    expect(evaluateFirewall(rules, "tcp", 5432, "10.20.0.10").matchedRule).toBe("deny-db");
    expect(evaluateFirewall(rules, "tcp", 443, "10.20.0.10").action).toBe("allow");
    expect(evaluateFirewall(rules, "udp", 53, "10.20.0.10").matchedRule).toBe("implicit-deny");
  });

  it("identifies risky Linux file permissions with actionable remediation", () => {
    expect(linuxPermissionSamples.filter((item) => item.risk === "high")).toHaveLength(2);
    expect(linuxPermissionSamples.find((item) => item.mode === "777")?.recommendation).toContain("write access");
  });

  it("summarizes missing Windows baseline controls", () => {
    const summary = summarizeWindowsBaseline(windowsBaseline);
    expect(summary.passed).toBe(2);
    expect(summary.failed).toBe(4);
    expect(summary.high).toBe(3);
  });

  it("creates a remediation-first report from the fixed evidence", () => {
    const report = buildInfrastructureReport();
    expect(report.critical).toBe(2);
    expect(report.high).toBe(3);
    expect(report.recommendations.length).toBeGreaterThanOrEqual(5);
  });
});
