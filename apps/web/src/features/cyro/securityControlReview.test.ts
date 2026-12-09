import{describe,it,expect}from"vitest";
import{getSecurityControls,controlStatuses}from"./securityControlReview";
describe("security control effectiveness review",()=>{const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
it("maps four relevant controls to each scenario",()=>{for(const id of ids){const cs=getSecurityControls(id);expect(cs).toHaveLength(4);expect(new Set(cs.map(c=>c.id)).size).toBe(4);for(const c of cs){expect(c.objective.length).toBeGreaterThan(20);expect(c.evidence.length).toBeGreaterThan(15);expect(c.test.length).toBeGreaterThan(20);expect(c.limitation.length).toBeGreaterThan(15);expect(c.owner.length).toBeGreaterThan(2);}}});
it("offers cautious qualitative outcomes",()=>{expect(controlStatuses).toEqual(["effective","partially-effective","not-demonstrated","not-applicable"]);});
it("does not claim certification or automated compliance scoring",()=>{const s=JSON.stringify(ids.flatMap(getSecurityControls));expect(s).not.toMatch(/certified compliant|compliance score|automatic pass/i);});
it("returns empty controls for unknown scenarios",()=>{expect(getSecurityControls("unknown")).toEqual([]);});
});