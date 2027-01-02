import {describe,expect,it} from "vitest";
import {cloudResources,filterCloudResources,getOpenPostureFindings,getPostureProgress,isKnownCloudResource,postureCategories,summarizeCloudPosture} from "./cloudPostureLogic";
describe("Cloud security posture and misconfiguration review",()=>{
 it("provides ten resources across eight configuration findings and two compliant controls",()=>{expect(cloudResources).toHaveLength(10);expect(summarizeCloudPosture()).toEqual({total:10,findings:8,compliant:2,critical:2,high:4,medium:2});});
 it("filters inventory by category, severity, status and text",()=>{expect(filterCloudResources(cloudResources,"","Storage").length).toBe(3);expect(filterCloudResources(cloudResources,"","All categories","critical").length).toBe(2);expect(filterCloudResources(cloudResources,"","All categories","all","compliant").length).toBe(2);expect(filterCloudResources(cloudResources,"bastion").map(r=>r.id)).toEqual(["r3"]);});
 it("returns findings that have not been reviewed",()=>{expect(getOpenPostureFindings(["r1","r2"]).length).toBe(6);});
 it("calculates remediation progress",()=>{expect(getPostureProgress(["r1","r2"])).toEqual({total:8,reviewed:2,pending:6,percent:25});});
 it("validates known cloud resource IDs",()=>{expect(isKnownCloudResource("r10")).toBe(true);expect(isKnownCloudResource("unknown")).toBe(false);});
 it("exposes the supported inventory categories",()=>{expect(postureCategories).toContain("Key Management");expect(postureCategories[0]).toBe("All categories");});
});
