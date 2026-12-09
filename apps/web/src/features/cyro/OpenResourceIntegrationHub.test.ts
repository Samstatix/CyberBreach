import { describe, expect, it } from "vitest";
import { filterCyberResources, openCyberResources } from "./OpenResourceIntegrationHub";
describe("open cybersecurity resource hub",()=>{
 it("catalogues more than twenty original resources",()=>{expect(openCyberResources.length).toBeGreaterThan(20);});
 it("filters by resource area",()=>{expect(filterCyberResources(openCyberResources,"","Detection Engineering").every(x=>x.area==="Detection Engineering")).toBe(true);});
 it("searches resource names and integration descriptions",()=>{expect(filterCyberResources(openCyberResources,"YARA","All").some(x=>x.id==="yara")).toBe(true);expect(filterCyberResources(openCyberResources,"KQL","All").some(x=>x.id==="kc7")).toBe(true);});
 it("returns no results for an unmatched query",()=>{expect(filterCyberResources(openCyberResources,"no-such-lab-xyz","All")).toHaveLength(0);});
});