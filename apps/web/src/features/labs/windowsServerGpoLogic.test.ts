import {describe,expect,it} from "vitest";
import {getApplicableGpos,getOpenServerFindings,getPolicyConflicts,isKnownServerFinding,policyTargets,groupPolicies,resolveEffectivePolicy,serverFindings,summarizeServerRisk} from "./windowsServerGpoLogic";
describe("Windows Server and Group Policy hardening",()=>{
 it("provides seven GPOs, five targets and six findings",()=>{expect(groupPolicies).toHaveLength(7);expect(policyTargets).toHaveLength(5);expect(serverFindings).toHaveLength(6);});
 it("resolves later OU settings over inherited site settings",()=>{const firewall=resolveEffectivePolicy("Legacy Workstations").find(s=>s.key==="firewall");expect(firewall?.value).toBe("Disabled on public profile");expect(firewall?.history).toHaveLength(2);});
 it("keeps the corporate workstation baseline protected",()=>{const firewall=resolveEffectivePolicy("Workstations").find(s=>s.key==="firewall");expect(firewall?.value).toBe("Enabled on all profiles");expect(firewall?.history).toHaveLength(1);});
 it("applies finance-specific restrictions only to finance endpoints",()=>{expect(resolveEffectivePolicy("Finance Workstations").find(s=>s.key==="usbStorage")?.value).toBe("Blocked");expect(resolveEffectivePolicy("Workstations").some(s=>s.key==="usbStorage")).toBe(false);});
 it("returns applicable policies in link order",()=>{expect(getApplicableGpos("Legacy Workstations").map(g=>g.linkOrder)).toEqual([1,2,5]);});
 it("identifies policy conflicts and reviewed findings",()=>{expect(getPolicyConflicts("Legacy Workstations").map(s=>s.key)).toEqual(["defender","rdpNla","firewall"]);expect(getOpenServerFindings(["legacy-firewall"]).length).toBe(5);});
 it("summarises findings and validates finding IDs",()=>{expect(summarizeServerRisk(serverFindings)).toEqual({critical:2,high:2,medium:2,total:6});expect(isKnownServerFinding("gpo-drift")).toBe(true);expect(isKnownServerFinding("unknown")).toBe(false);});
});
