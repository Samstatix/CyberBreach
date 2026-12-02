import {describe,expect,it} from "vitest";
import {adEvents,adFindings,adGroups,adUsers,getAdEventIds,getOpenAdFindings,getPrivilegedAdUsers,isValidAdFindingSet,summarizeAdRisk} from "./activeDirectoryLogic";
describe("Active Directory security foundations",()=>{
 it("provides six findings, six event records and four groups",()=>{expect(adFindings).toHaveLength(6);expect(adEvents).toHaveLength(6);expect(adGroups).toHaveLength(4);});
 it("summarises the starting directory risk correctly",()=>{expect(summarizeAdRisk(adFindings)).toEqual({critical:1,high:3,medium:2,total:6});});
 it("filters reviewed findings without mutating the source list",()=>{expect(getOpenAdFindings(["domain-admin-sprawl","laps-coverage"])).toHaveLength(4);expect(adFindings).toHaveLength(6);});
 it("returns unique numeric event IDs",()=>{expect(getAdEventIds(adEvents)).toEqual([4728,4732,4740,4768,4769,5136]);});
 it("identifies enabled privileged users only",()=>{expect(getPrivilegedAdUsers().map(u=>u.name)).toEqual(["adm.jwilliams","it.admin"]);});
 it("validates unique known finding IDs",()=>{expect(isValidAdFindingSet(["domain-admin-sprawl","service-spn"])).toBe(true);expect(isValidAdFindingSet(["domain-admin-sprawl","domain-admin-sprawl"])).toBe(false);expect(isValidAdFindingSet(["unknown"])).toBe(false);});
});
