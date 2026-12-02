import { describe, expect, it } from "vitest";
import { assessLinuxPrivilege, assessSshConfiguration, assessWindowsHardening, filterOsEvents, reviewLinuxServices } from "./advancedOsSecurityLogic";

describe("advanced Linux and Windows security simulations", () => {
  it("flags dangerous privilege delegation and stale accounts", () => {
    expect(assessLinuxPrivilege({ unrestrictedSudo: true, nopasswdAdmin: true, writablePathInSudoCommand: true, staleAccounts: true }).status).toBe("HIGH RISK");
    expect(assessLinuxPrivilege({ unrestrictedSudo: false, nopasswdAdmin: false, writablePathInSudoCommand: false, staleAccounts: false }).score).toBe(4);
  });
  it("identifies enabled and exposed non-required Linux services", () => {
    const result = reviewLinuxServices([{ name: "cups", enabled: true, exposed: true, required: false }, { name: "sshd", enabled: true, exposed: true, required: true }]);
    expect(result.unnecessaryEnabled).toBe(1);
    expect(result.unnecessaryExposed).toBe(1);
  });
  it("reviews SSH hardening configuration", () => {
    expect(assessSshConfiguration({ passwordAuthentication: true, rootLogin: true, permitEmptyPasswords: true, allowUsersRestricted: false, protocol: 1 }).findings).toHaveLength(5);
    expect(assessSshConfiguration({ passwordAuthentication: false, rootLogin: false, permitEmptyPasswords: false, allowUsersRestricted: true, protocol: 2 }).status).toBe("HARDENED");
  });
  it("filters synthetic OS events by platform and severity", () => {
    expect(filterOsEvents("linux")).toHaveLength(2);
    expect(filterOsEvents("windows", "high").map(event => event.id)).toEqual(["WIN-4728", "WIN-7045"]);
  });
  it("scores a Windows hardening baseline", () => {
    expect(assessWindowsHardening({ defenderRealtime: true, firewallAllProfiles: true, secureBoot: true, bitlocker: true, powershellLogging: true, localAdminUnique: true, smb1Disabled: true })).toMatchObject({ score: 100, status: "HARDENED" });
    expect(assessWindowsHardening({ defenderRealtime: false, firewallAllProfiles: false, secureBoot: false, bitlocker: false, powershellLogging: false, localAdminUnique: false, smb1Disabled: false }).status).toBe("HIGH RISK");
  });
});
