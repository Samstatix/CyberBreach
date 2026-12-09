import{describe,it,expect}from"vitest";
import{assessArchitecture,telemetrySources,architectureStages}from"./siemArchitecture";
describe("enterprise SIEM architecture simulator",()=>{
it("defines six source categories and six pipeline stages",()=>{expect(telemetrySources).toHaveLength(6);expect(architectureStages).toHaveLength(6);});
it("calculates source and feed coverage",()=>{const r=assessArchitecture(["identity","cloud","data"]);expect(r.coverage).toBe(50);expect(r.feedCount).toBe(6);expect(r.gaps).toContain("Network monitoring");});
it("recognises broad coverage without claiming deployment",()=>{expect(assessArchitecture(telemetrySources.map(s=>s.id)).maturity).toBe("Broad source coverage");});
it("handles an empty architecture",()=>{const r=assessArchitecture([]);expect(r.coverage).toBe(0);expect(r.feedCount).toBe(0);expect(r.enabled).toHaveLength(0);});
});