import{describe,it,expect}from"vitest";
import{assessSocMaturity,buildMaturityReport,maturityDomains,maturityLevels}from"./socMaturity";
describe("SOC performance and maturity assessment",()=>{
it("defines five capability domains and a five-level scale",()=>{expect(maturityDomains).toHaveLength(5);expect(maturityLevels).toHaveLength(5);});
it("calculates the initial indicative maturity level",()=>{const r=assessSocMaturity({governance:0,visibility:0,detection:0,response:0,learning:0});expect(r.score).toBe(0);expect(r.level).toBe("Initial");expect(r.completed).toBe(5);});
it("identifies low-rated domains as improvement priorities",()=>{const r=assessSocMaturity({governance:1,visibility:3,detection:0,response:2,learning:4});expect(r.priorities.map(p=>p.id)).toEqual(["governance","detection"]);});
it("recognises high indicative maturity without claiming certification",()=>{const r=assessSocMaturity(Object.fromEntries(maturityDomains.map(d=>[d.id,4])));expect(r.score).toBe(100);expect(r.level).toBe("Optimised");});
it("builds a report with evidence and reassessment caveats",()=>{const r=buildMaturityReport({governance:1});expect(r).toContain("Not an audited certification or benchmark");expect(r).toContain("Validate each rating against documented evidence");});
});