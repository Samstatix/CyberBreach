import{describe,it,expect}from"vitest";
import{filterSiemEvents,getSiemSources,siemEvents}from"./siemInvestigation";
describe("interactive SIEM investigation lab",()=>{
it("provides a synthetic event stream with unique identifiers",()=>{expect(siemEvents.length).toBeGreaterThanOrEqual(10);expect(new Set(siemEvents.map(e=>e.id)).size).toBe(siemEvents.length);});
it("filters by severity and source",()=>{expect(filterSiemEvents(siemEvents,"critical","all","")).toHaveLength(1);expect(filterSiemEvents(siemEvents,"all","Data Platform","")).toHaveLength(2);});
it("searches across event identifiers, assets and summaries",()=>{expect(filterSiemEvents(siemEvents,"all","all","manifest")[0].id).toBe("EVT-4107");expect(filterSiemEvents(siemEvents,"all","all","unknown asset")).toHaveLength(0);});
it("includes all source names and the all-sources option",()=>{expect(getSiemSources(siemEvents)[0]).toBe("all");expect(getSiemSources(siemEvents)).toContain("Cloud Audit");});
it("does not treat an alert as proof of compromise",()=>{expect(siemEvents.find(e=>e.id==="EVT-4111")?.disposition).toContain("not a verdict");});
});