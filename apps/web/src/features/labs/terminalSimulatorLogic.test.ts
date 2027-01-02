import { describe, expect, it } from "vitest";
import { findSimulatedMatches, getSimulatedDnsAnswer } from "./terminalSimulatorLogic";

describe("safe Linux network simulator commands", () => {
  it("matches literal evidence text without interpreting user input as a regular expression", () => {
    const lines = ["reply host.training.invalid is NXDOMAIN", "reply portal.training.test is OK", "another NXDOMAIN event"];
    expect(findSimulatedMatches(lines, "NXDOMAIN")).toHaveLength(2);
    expect(findSimulatedMatches(lines, "portal.training.test")).toEqual([lines[1]]);
    expect(findSimulatedMatches(lines, ".*")).toEqual([]);
    expect(findSimulatedMatches(lines, "-E")).toEqual([]);
  });

  it("returns only fixed training DNS records", () => {
    expect(getSimulatedDnsAnswer("api.training.test")).toContain("api.training.test. 300 IN CNAME edge.training.test.");
    expect(getSimulatedDnsAnswer("API.TRAINING.TEST")).toContain("edge.training.test. 300 IN A 192.0.2.81");
    expect(getSimulatedDnsAnswer("unknown.example")).toEqual([";; status: NXDOMAIN", ";; no answer for unknown.example"]);
  });

  it("does not resolve arbitrary external hostnames", () => {
    expect(getSimulatedDnsAnswer("example.com")).toEqual([";; status: NXDOMAIN", ";; no answer for example.com"]);
  });
});
