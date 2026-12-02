import {describe,expect,it} from "vitest";
import {cloudAuditEvents,cloudFindings,cloudIdentities,evaluateCloudAccess,getCloudIdentityRisk,getPrivilegedCloudIdentities,isKnownCloudIdentity,summarizeCloudFindings} from "./cloudIdentityLogic";
const request=(overrides:Partial<Parameters<typeof evaluateCloudAccess>[0]>={})=>({principalId:"u1",action:"admin" as const,resource:"training portal",mfa:true,deviceCompliant:true,authMethod:"modern" as const,signInRisk:"low" as const,...overrides});
describe("Cloud identity and IAM security foundations",()=>{
 it("provides six identities, six audit events and five findings",()=>{expect(cloudIdentities).toHaveLength(6);expect(cloudAuditEvents).toHaveLength(6);expect(cloudFindings).toHaveLength(5);});
 it("summarises identity governance risks",()=>{expect(getCloudIdentityRisk()).toEqual({enabled:5,privileged:1,withoutMfa:2,guests:1});expect(getPrivilegedCloudIdentities().map(i=>i.name)).toEqual(["claire.ng"]);});
 it("allows a compliant privileged request when MFA is satisfied",()=>{expect(evaluateCloudAccess(request()).decision).toBe("ALLOW");});
 it("denies privileged access without MFA and blocks legacy authentication",()=>{expect(evaluateCloudAccess(request({mfa:false})).reasons.join(" ")).toContain("multi-factor");expect(evaluateCloudAccess(request({authMethod:"legacy"})).decision).toBe("DENY");});
 it("denies high-risk sign-ins and non-compliant administrative devices",()=>{expect(evaluateCloudAccess(request({signInRisk:"high"})).decision).toBe("DENY");expect(evaluateCloudAccess(request({deviceCompliant:false})).reasons.join(" ")).toContain("compliant managed device");});
 it("enforces guest read-only and role permissions",()=>{expect(evaluateCloudAccess(request({principalId:"u4",action:"write"})).decision).toBe("DENY");expect(evaluateCloudAccess(request({principalId:"u2",action:"admin"})).decision).toBe("DENY");});
 it("blocks disabled identities and unknown principals",()=>{expect(evaluateCloudAccess(request({principalId:"u6"})).decision).toBe("DENY");expect(evaluateCloudAccess(request({principalId:"missing"})).decision).toBe("DENY");});
 it("summarises findings and validates identity IDs",()=>{expect(summarizeCloudFindings()).toEqual({critical:1,high:2,medium:2,total:5});expect(isKnownCloudIdentity("u5")).toBe(true);expect(isKnownCloudIdentity("u9")).toBe(false);});
});
