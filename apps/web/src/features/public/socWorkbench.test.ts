import { describe, expect, it } from "vitest";
import { MAX_EVENTS, MAX_INPUT_CHARS, parseSecurityEvents } from "./socWorkbench";

describe("SOC investigation event parser", () => {
  it("normalises JSON events and maps common severity values", () => {
    const result = parseSecurityEvents(JSON.stringify([
      { "@timestamp": "2026-12-12T09:00:00Z", level: "critical", src_ip: "198.51.100.8", message: "Alert" },
      { time: "2026-12-12T09:01:00Z", severity: "warning", host: "lab-01" },
      { date: "invalid", severity: "info" }
    ]));
    expect(result.events).toHaveLength(3);
    expect(result.events.map((event) => event.severity)).toEqual(["critical", "medium", "info"]);
    expect(result.events[0].timestampMs).not.toBeNull();
    expect(result.events[2].timestampMs).toBeNull();
    expect(parseSecurityEvents(JSON.stringify([{ severity: 3 }])).events[0].severity).toBe("unknown");
  });

  it("normalises nested Elastic Common Schema fields without assuming numeric severity semantics", () => {
    const result = parseSecurityEvents(JSON.stringify([{
      "@timestamp": "2026-12-12T09:00:00Z",
      event: { action: "process-start", severity: "high", original: "Connection to 198.51.100.44" },
      source: { ip: "198.51.100.44" },
      destination: { ip: "203.0.113.9" },
      user: { name: "training-user" },
      host: { name: "workstation-07" },
      log: { level: "error" }
    }]));
    expect(result.events[0]).toMatchObject({ eventType: "process-start", source: "198.51.100.44", destination: "203.0.113.9", user: "training-user", host: "workstation-07", severity: "high" });
    expect(result.indicators.some((item) => item.value === "203.0.113.9")).toBe(true);
  });

  it("supports newline-delimited JSON and an events envelope", () => {
    expect(parseSecurityEvents('{"severity":"high"}\n{"severity":"low"}').events).toHaveLength(2);
    expect(parseSecurityEvents(JSON.stringify({ events: [{ severity: "high" }] })).events).toHaveLength(1);
  });

  it("parses CSV headers and escaped quoted fields", () => {
    const result = parseSecurityEvents('timestamp,severity,source_ip,message\n2026-12-12T09:00:00Z,high,198.51.100.9,"Multiple attempts, then success"');
    expect(result.events[0].message).toBe("Multiple attempts, then success");
    expect(result.events[0].source).toBe("198.51.100.9");
    const mixedCase = parseSecurityEvents('Timestamp,Severity,Source IP,Message\\n2026-12-12T09:00:00Z,high,198.51.100.20,"Case-insensitive header mapping"');
    expect(mixedCase.events[0]).toMatchObject({ source: "198.51.100.20", severity: "high", message: "Case-insensitive header mapping" });
  });

  it("extracts IPs, domains and hashes without counting normalised fields twice", () => {
    const result = parseSecurityEvents(JSON.stringify([
      { source_ip: "198.51.100.10", message: "Contact cdn-update.test hash 44d88612fea8a8f36de82e1278abb02f" },
      { source_ip: "198.51.100.10", message: "Repeated contact cdn-update.test" }
    ]));
    expect(result.indicators.find((item) => item.value === "198.51.100.10")?.count).toBe(2);
    expect(result.indicators.find((item) => item.value === "cdn-update.test")?.count).toBe(2);
    expect(result.indicators.some((item) => item.type === "MD5")).toBe(true);
  });

  it("rejects empty, oversized, malformed and excessive input", () => {
    expect(() => parseSecurityEvents(" ")).toThrow(/Paste or load/);
    expect(() => parseSecurityEvents("x".repeat(MAX_INPUT_CHARS + 1))).toThrow(/1 MB/);
    expect(() => parseSecurityEvents('{"broken":\n')).toThrow();
    expect(() => parseSecurityEvents("timestamp,severity\n" + Array.from({ length: MAX_EVENTS + 1 }, () => `2026-01-01T00:00:00Z,info`).join("\n"))).toThrow(/5,000/);
  });

  it("rejects malformed quoted CSV and caps the number of columns", () => {
    expect(() => parseSecurityEvents('timestamp,message\n2026-01-01T00:00:00Z,"unfinished')).toThrow(/quoted field/);
    expect(() => parseSecurityEvents(Array.from({ length: 101 }, (_, i) => "field" + i).join(","))).toThrow(/maximum 100/);
  });
});
