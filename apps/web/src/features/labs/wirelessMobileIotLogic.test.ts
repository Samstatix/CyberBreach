import { describe, expect, it } from "vitest";
import { assessBlePairing, assessFirmware, assessMobileApp, assessWifiProfile } from "./wirelessMobileIotLogic";

describe("fictional wireless, mobile and IoT security exercises", () => {
  it("flags weak wireless encryption and unsafe router settings", () => {
    expect(assessWifiProfile({ encryption: "Open", wpsEnabled: true, adminPasswordChanged: false, firmwareCurrent: false, guestIsolated: false }).status).toBe("HIGH RISK");
    expect(assessWifiProfile({ encryption: "WPA3", wpsEnabled: false, adminPasswordChanged: true, firmwareCurrent: true, guestIsolated: true })).toMatchObject({ score: 5, status: "HARDENED" });
  });
  it("reviews mobile permissions and release configuration", () => {
    const result = assessMobileApp({ permissions: ["CAMERA", "READ_SMS"], exportedComponents: 2, cleartextTraffic: true, backupsEnabled: true, debuggable: true });
    expect(result.status).toBe("HIGH RISK");
    expect(result.findings.some(item => item.includes("READ_SMS"))).toBe(true);
    expect(assessMobileApp({ permissions: [], exportedComponents: 0, cleartextTraffic: false, backupsEnabled: false, debuggable: false }).score).toBe(5);
  });
  it("requires authenticated BLE pairing for sensitive data", () => {
    expect(assessBlePairing({ pairing: "Just Works", bonding: false, legacyPairing: true, sensitiveData: true }).findings.length).toBeGreaterThan(0);
    expect(assessBlePairing({ pairing: "Numeric comparison", bonding: true, legacyPairing: false, sensitiveData: true }).status).toBe("LOWER RISK CONFIGURATION");
  });
  it("checks firmware provenance and device hardening", () => {
    expect(assessFirmware({ versionCurrent: false, signatureVerified: false, secureBoot: false, debugInterfaceLocked: false, secretsInImage: true }).status).toBe("HIGH RISK");
    expect(assessFirmware({ versionCurrent: true, signatureVerified: true, secureBoot: true, debugInterfaceLocked: true, secretsInImage: false })).toMatchObject({ score: 5, status: "HARDENED" });
  });
});
