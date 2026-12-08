import{describe,it,expect}from"vitest";
import{getImpactAreas,impactBands}from"./incidentImpactAssessment";
describe("incident impact assessment",()=>{
 const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
 it("provides scenario-specific impact dimensions with evidence and uncertainty",()=>{for(const id of ids){const areas=getImpactAreas(id);expect(areas.length).toBeGreaterThanOrEqual(4);expect(new Set(areas.map(a=>a.id)).size).toBe(areas.length);for(const a of areas){expect(a.evidence.length).toBeGreaterThan(12);expect(a.unknowns.length).toBeGreaterThan(12);expect(a.assessmentPrompt).toContain("?");}}});
 it("keeps provisional bands qualitative and includes unknown",()=>{expect(impactBands).toEqual(["not-observed","limited","material","significant","unknown"]);});
 it("returns no areas for an unknown scenario",()=>{expect(getImpactAreas("unknown")).toEqual([]);});
 it("does not define numeric severity or automatic notification decisions",()=>{const data=JSON.stringify(ids.flatMap(getImpactAreas));expect(data).not.toMatch(/severityScore|numericRisk|autoNotify|notifyRegulator/i);});
});
