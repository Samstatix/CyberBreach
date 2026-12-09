import{describe,it,expect}from"vitest";
import{huntHypotheses,summariseHuntEvidence}from"./threatHunting";
describe("threat hunting hypothesis engine",()=>{
it("provides distinct hypotheses with alternatives and four evidence prompts",()=>{expect(huntHypotheses).toHaveLength(3);for(const h of huntHypotheses){expect(h.alternative.length).toBeGreaterThan(20);expect(h.evidence).toHaveLength(4);expect(new Set(h.evidence.map(e=>e.id)).size).toBe(4);}});
it("keeps unreviewed evidence unknown",()=>{const s=summariseHuntEvidence(huntHypotheses[0],{});expect(s.unknown).toBe(4);expect(s.posture).toBe("Insufficient evidence");});
it("reports mixed evidence without resolving the hypothesis",()=>{const h=huntHypotheses[1],s=summariseHuntEvidence(h,{[h.evidence[0].id]:"supports",[h.evidence[1].id]:"weakens"});expect(s.supports).toBe(1);expect(s.weakens).toBe(1);expect(s.unknown).toBe(2);expect(s.posture).toBe("Mixed evidence");});
it("does not call a hypothesis confirmed",()=>{const h=huntHypotheses[2],s=summariseHuntEvidence(h,Object.fromEntries(h.evidence.map(e=>[e.id,"supports"])));expect(s.posture).toBe("Evidence supports further investigation");});
});