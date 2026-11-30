import { describe, expect, it } from "vitest";
import { accessRequests, attackPaths, buildZeroTrustReport, entitlements, evaluateAccessRequest, reviewEntitlement } from "./identityZeroTrustEngine";
describe("identity security and Zero Trust engine",()=>{
 it("provides distinct synthetic access requests",()=>{expect(accessRequests).toHaveLength(5);expect(new Set(accessRequests.map(x=>x.id)).size).toBe(5);});
 it("denies unverified identities and unapproved roles",()=>{expect(evaluateAccessRequest(accessRequests.find(x=>x.id==="ZT-004")!).decision).toBe("deny");expect(evaluateAccessRequest(accessRequests.find(x=>x.id==="ZT-002")!).decision).toBe("deny");});
 it("requires step-up when a verified request lacks MFA",()=>{const result=evaluateAccessRequest(accessRequests.find(x=>x.id==="ZT-001")!);expect(result.decision).toBe("step-up");expect(result.requiredControls.some(x=>x.includes("MFA"))).toBe(true);});
 it("allows a low-risk approved request from a compliant managed device",()=>{expect(evaluateAccessRequest(accessRequests.find(x=>x.id==="ZT-003")!).decision).toBe("allow");});
 it("does not treat a corporate network as sufficient trust",()=>{const request={...accessRequests[0],networkZone:"corporate" as const,identityVerified:false};expect(evaluateAccessRequest(request).decision).toBe("deny");});
 it("identifies dormant and ownerless privileged entitlements",()=>{const review=reviewEntitlement(entitlements.find(x=>x.id==="ENT-001")!);expect(review.risk).toBe("high");expect(review.findings.length).toBeGreaterThan(1);});
 it("flags stale administrator access without MFA",()=>{expect(reviewEntitlement(entitlements.find(x=>x.id==="ENT-005")!).risk).toBe("high");});
 it("includes identity and safety limitations in the generated report",()=>{const request=accessRequests[0];const report=buildZeroTrustReport(request,evaluateAccessRequest(request),entitlements.map(reviewEntitlement),"Review owner approval");expect(report).toContain("Review owner approval");expect(report).toContain("SYNTHETIC DATA ONLY");expect(report).toContain("does not enforce access");});
 it("includes graph nodes and defensive controls for each attack path",()=>{expect(attackPaths).toHaveLength(2);expect(attackPaths.every(x=>x.nodes.length>=4&&x.controls.length>=3)).toBe(true);});
});
