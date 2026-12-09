import{describe,it,expect}from"vitest";
import{custodyStages,getForensicArtifacts}from"./digitalForensics";
describe("digital forensics learning workspace",()=>{const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
it("provides scenario-specific fictional artifacts with preservation context",()=>{for(const id of ids){const a=getForensicArtifacts(id);expect(a.length).toBeGreaterThanOrEqual(3);for(const item of a){expect(item.source.length).toBeGreaterThan(4);expect(item.scenarioRelevance.length).toBeGreaterThan(15);expect(item.preservationConcern.length).toBeGreaterThan(15);expect(item.expectedMetadata.length).toBeGreaterThan(15);}}});
it("provides six ordered chain-of-custody stages",()=>{expect(custodyStages.map(s=>s.id)).toEqual(["authority","acquisition","integrity","transfer","analysis","retention"]);for(const s of custodyStages){expect(s.requiredRecord.length).toBeGreaterThan(20);expect(s.warning.length).toBeGreaterThan(20);}});
it("distinguishes integrity hashes from proof of authenticity",()=>{expect(custodyStages.find(s=>s.id==="integrity")?.warning).toContain("does not prove authenticity");});
it("returns no artifacts for unknown scenarios",()=>{expect(getForensicArtifacts("unknown")).toEqual([]);});
});