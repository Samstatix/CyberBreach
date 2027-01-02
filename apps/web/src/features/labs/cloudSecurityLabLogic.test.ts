import { describe, expect, it } from "vitest";
import { assessBucketExposure, assessContainerBaseline, evaluateCloudIam, evaluateSecurityGroup } from "./cloudSecurityLabLogic";

describe("fictional cloud and container security exercises", () => {
  it("enforces explicit least-privilege IAM grants", () => {
    expect(evaluateCloudIam("analyst", "storage:read", "reports-bucket", true).allowed).toBe(true);
    expect(evaluateCloudIam("analyst", "storage:write", "reports-bucket", true).allowed).toBe(false);
    expect(evaluateCloudIam("developer", "compute:admin", "production-account", true).allowed).toBe(false);
    expect(evaluateCloudIam("analyst", "compute:admin", "production-account", false).allowed).toBe(true);
  });
  it("detects public storage grants and incomplete public-access controls", () => {
    const safe = { blockPublicAcls: true, ignorePublicAcls: true, blockPublicPolicy: true, restrictPublicBuckets: true, publicAcl: false, publicPolicy: false };
    expect(assessBucketExposure(safe).exposed).toBe(false);
    expect(assessBucketExposure({ ...safe, publicPolicy: true }).findings).toContain("The bucket policy grants anonymous public access.");
    expect(assessBucketExposure({ ...safe, blockPublicAcls: false }).exposed).toBe(true);
  });
  it("flags broad ingress unless the deliberately weak rule is selected", () => {
    expect(evaluateSecurityGroup("0.0.0.0/0", 22, false).allowed).toBe(false);
    expect(evaluateSecurityGroup("0.0.0.0/0", 22, true)).toMatchObject({ allowed: true, broad: true });
    expect(evaluateSecurityGroup("198.51.100.0/24", 443, false).allowed).toBe(true);
    expect(evaluateSecurityGroup("not-a-cidr", 443, false).allowed).toBe(false);
  });
  it("scores container hardening and identifies unsafe settings", () => {
    expect(assessContainerBaseline({ runsAsRoot: false, usesLatestTag: false, privileged: false, writableRootFs: false, containsSecrets: false })).toMatchObject({ score: 5, status: "HARDENED" });
    expect(assessContainerBaseline({ runsAsRoot: true, usesLatestTag: true, privileged: true, writableRootFs: false, containsSecrets: true })).toMatchObject({ score: 1, status: "HIGH RISK" });
  });
});
